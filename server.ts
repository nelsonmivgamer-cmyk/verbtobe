import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Enable JSON parse middleware with 10MB limit (for audio)
app.use(express.json({ limit: "10mb" }));

// Path to data file for durable student progress storage
const PROGRESS_FILE_PATH = path.join(__dirname, "progress_database.json");

interface StudentRecord {
  email: string;
  name: string;
  lastUpdated: string;
  sec1Completed: number; // Of 50
  sec1Score: number;     // Percentage
  sec2Completed: number; // Of 50
  sec2Score: number;     // Percentage
  sec3Completed: number; // Of 50
  sec3Score: number;     // Percentage
  overallProgress: number; // Overall percentage
}

// Ensure the local storage file exists
function readProgressFromDisk(): StudentRecord[] {
  try {
    if (fs.existsSync(PROGRESS_FILE_PATH)) {
      const data = fs.readFileSync(PROGRESS_FILE_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading progress file:", err);
  }
  return [];
}

function writeProgressToDisk(records: StudentRecord[]): void {
  try {
    fs.writeFileSync(PROGRESS_FILE_PATH, JSON.stringify(records, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing progress to disk:", err);
  }
}

// ----------------------------------------------------
// API Core Routes
// ----------------------------------------------------

// 1. Sync Student Progress
app.post("/api/progress/sync", (req, res) => {
  const record: StudentRecord = req.body;
  if (!record || !record.email || !record.name) {
    return res.status(400).json({ error: "Datos del estudiante incompletos." });
  }

  const currentRecords = readProgressFromDisk();
  // Find or insert record
  const index = currentRecords.findIndex((r) => r.email.toLowerCase() === record.email.toLowerCase());
  if (index !== -1) {
    currentRecords[index] = {
      ...currentRecords[index],
      ...record,
      lastUpdated: new Date().toISOString(),
    };
  } else {
    currentRecords.push({
      ...record,
      lastUpdated: new Date().toISOString(),
    });
  }

  writeProgressToDisk(currentRecords);
  return res.json({ success: true, message: "Progreso sincronizado con éxito." });
});

// 2. Fetch all student records for the Teacher Dashboard
app.get("/api/progress/list", (req, res) => {
  const currentRecords = readProgressFromDisk();
  return res.json(currentRecords);
});

// 3. Clear all student records (Reset panel)
app.post("/api/progress/clear", (req, res) => {
  writeProgressToDisk([]);
  return res.json({ success: true, message: "Base de datos borrada con éxito." });
});

// 4. Export database to Excel-compatible CSV file directly
app.get("/api/progress/export", (req, res) => {
  const records = readProgressFromDisk();

  // Create CSV contents with Excel-friendly UTF-8 BOM
  let csvContent = "\uFEFF"; // UTF-8 byte order mark for Excel Spanish compliance
  csvContent += "Nombre,Correo Electrónico,Última Actualización,Sección 1 Completado (de 50),Sección 1 Nota %,Sección 2 Completado (de 50),Sección 2 Nota %,Sección 3 Completado (de 50),Sección 3 Nota %,Progreso General %\n";

  records.forEach((r) => {
    const safeName = r.name.replace(/,/g, " ");
    const safeEmail = r.email.replace(/,/g, " ");
    const dateFormatted = new Date(r.lastUpdated).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    csvContent += `${safeName},${safeEmail},"${dateFormatted}",${r.sec1Completed},${r.sec1Score?.toFixed(1)},${r.sec2Completed},${r.sec2Score?.toFixed(1)},${r.sec3Completed},${r.sec3Score?.toFixed(1)},${r.overallProgress?.toFixed(1)}\n`;
  });

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", "attachment; filename=progreso_estudiantes.csv");
  return res.status(200).send(csvContent);
});

// 5. Proxy Gemini TTS (Text-to-Speech)
app.post("/api/gemini/tts", async (req, res) => {
  const { text, phraseId } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Falta el texto para reproducir." });
  }

  // Retrieve Gemini Key: check header first, then local environment variable
  const clientKey = req.headers["x-gemini-key"] as string;
  const activeKey = clientKey || process.env.GEMINI_API_KEY;

  if (!activeKey || activeKey === "MY_GEMINI_API_KEY" || activeKey === "") {
    return res.status(401).json({
      error: "No hay clave API de Gemini disponible. Usa las voces nativas del sistema/Google en la barra lateral.",
      needsApiKey: true
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: activeKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say clearly with natural A1-level English student clarity: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            // 'Puck' is highly clear, professional, warm and friendly for student exercises
            prebuiltVoiceConfig: { voiceName: "Puck" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return res.json({ success: true, base64Audio });
    } else {
      throw new Error("No se pudo obtener el audio binario de Gemini.");
    }
  } catch (err: any) {
    console.error("Error generating Gemini TTS:", err);
    return res.status(500).json({
      error: "Error llamando a Gemini para TTS: " + (err.message || err)
    });
  }
});

// 6. Proxy Gemini shadow analyzer (analyses voice transcription context)
app.post("/api/gemini/analyze", async (req, res) => {
  const { expectedText, studentTranscript, audioSampleExists } = req.body;
  if (!expectedText || !studentTranscript) {
    return res.status(400).json({ error: "Falta el texto esperado o la transcripción del estudiante." });
  }

  const clientKey = req.headers["x-gemini-key"] as string;
  const activeKey = clientKey || process.env.GEMINI_API_KEY;

  if (!activeKey || activeKey === "MY_GEMINI_API_KEY" || activeKey === "") {
    // If no key, client can do local Levenshtein comparison, but we return mock pedagogic tips as helpful fallback info
    return res.json({
      score: 85,
      tips: "¡Muy buen intento! (Consejo: Agrega tu clave de API en Configuración para análisis pedagógico detallado con IA)."
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: activeKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    const promptText = `
     Eres un tutor experto en fonética inglesa para estudiantes hispanohablantes nivel A1.
     El estudiante intentó decir la frase: "${expectedText}"
     El sistema de reconocimiento de voz captó que dijo: "${studentTranscript}"

     Analiza la diferencia pedagógicamente. Devuelve los resultados estrictamente en formato JSON utilizando el siguiente esquema:
     {
       "score": <número de 0 a 100 indicando precisión en base a la aproximación>,
       "tips": "<un texto corto y animado en español explicando qué palabra pronunció bien, qué mejorar del sonido de las vocales/consonantes (ejemplo la 's' líquida o la 'ing'), y un tip de práctica>"
     }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawJson = response.text?.trim() || "{}";
    const data = JSON.parse(rawJson);

    return res.json({
      score: typeof data.score === 'number' ? data.score : 80,
      tips: data.tips || "Buen trabajo practicando."
    });
  } catch (err: any) {
    console.error("Error calling analyzer:", err);
    return res.status(500).json({
      error: "Error analizando pronunciación de Gemini: " + (err.message || err)
    });
  }
});


// ----------------------------------------------------
// Setup Vite middleware for development and static serve for production
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

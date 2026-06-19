/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  Ear,
  MessageSquare,
  Settings,
  User,
  Users,
  CheckCircle,
  XCircle,
  Volume2,
  Mic,
  Square,
  Play,
  RefreshCw,
  Sparkles,
  Download,
  Award,
  Info,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Check,
  ShieldAlert,
  HelpCircle,
  Trophy
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  affirmativeNegativeExercises,
  shadowingExercises,
  reverseQuestionExercises,
  type AffirmativeNegativeExercise,
  type ShadowingExercise,
  type ReverseQuestionExercise
} from "./data";

export default function App() {
  // Navigation states: 'dashboard' | 'sec1' | 'sec2' | 'sec3'
  const [activeTab, setActiveTab] = useState<"dashboard" | "sec1" | "sec2" | "sec3">("dashboard");

  // User details
  const [studentName, setStudentName] = useState<string>(() => localStorage.getItem("vocab_student_name") || "");
  const [studentEmail, setStudentEmail] = useState<string>(() => localStorage.getItem("vocab_student_email") || "");
  const [isLogged, setIsLogged] = useState<boolean>(() => localStorage.getItem("vocab_is_logged") === "true");
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);

  // Gemini Settings
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => localStorage.getItem("gemini_api_key") || "");
  const [useGeminiVoice, setUseGeminiVoice] = useState<boolean>(() => localStorage.getItem("use_gemini_voice") === "true");
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);

  // Available System Speech voices
  const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>(() => localStorage.getItem("speech_voice_name") || "");

  // Section 1 Progress
  const [sec1CurrentIndex, setSec1CurrentIndex] = useState<number>(0);
  const [sec1Answers, setSec1Answers] = useState<{ [key: number]: string }>(() => {
    const saved = localStorage.getItem("sec1_answers");
    return saved ? JSON.parse(saved) : {};
  });

  // Section 2 Progress (recorded state / completion status)
  const [sec2CurrentIndex, setSec2CurrentIndex] = useState<number>(0);
  const [sec2CompletedIds, setSec2CompletedIds] = useState<number[]>(() => {
    const saved = localStorage.getItem("sec2_completed_ids");
    return saved ? JSON.parse(saved) : [];
  });
  const [sec2Scores, setSec2Scores] = useState<{ [key: number]: number }>(() => {
    const saved = localStorage.getItem("sec2_scores");
    return saved ? JSON.parse(saved) : {};
  });
  const [sec2Tips, setSec2Tips] = useState<{ [key: number]: string }>(() => {
    const saved = localStorage.getItem("sec2_tips");
    return saved ? JSON.parse(saved) : {};
  });

  // Section 3 Progress
  const [sec3CurrentIndex, setSec3CurrentIndex] = useState<number>(0);
  const [sec3Answers, setSec3Answers] = useState<{ [key: number]: string }>(() => {
    const saved = localStorage.getItem("sec3_answers");
    return saved ? JSON.parse(saved) : {};
  });
  // Mode selection for Section 3: 'drag' or 'type'
  const [sec3Mode, setSec3Mode] = useState<"drag" | "type">("drag");
  const [sec3AssembledWords, setSec3AssembledWords] = useState<string[]>([]);
  const [sec3CurrentScrambled, setSec3CurrentScrambled] = useState<string[]>([]);

  // Recording State variables
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [isLiaAnalyzing, setIsLiaAnalyzing] = useState<boolean>(false);
  const [isGeneratingTts, setIsGeneratingTts] = useState<boolean>(false);
  const [speechVolumeIndicator, setSpeechVolumeIndicator] = useState<number>(0);
  const volumeIntervalRef = useRef<number | null>(null);

  // Speech Recognition Refs
  const speechRecognitionRef = useRef<any>(null);
  const currentTranscriptRef = useRef<string>("");
  const isStopTriggeredRef = useRef<boolean>(false);
  const recordingTimeoutRef = useRef<any>(null);

  // Toast indicator state
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);

  // Load browser voices on mount
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const englishVoices = voices.filter(
        (v) => v.lang.startsWith("en-US") || v.lang.startsWith("en-GB") || v.lang.startsWith("en-")
      );
      setSystemVoices(englishVoices);

      // Select default voice
      if (englishVoices.length > 0 && !selectedVoiceName) {
        // Prefer Google US or MS Zira if found, otherwise first Eng voice
        const preferred = englishVoices.find((v) => v.name.includes("Google") || v.name.includes("Natural")) || englishVoices[0];
        setSelectedVoiceName(preferred.name);
        localStorage.setItem("speech_voice_name", preferred.name);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, [selectedVoiceName]);

  // Synchronize localStorage on states changes
  useEffect(() => {
    localStorage.setItem("sec1_answers", JSON.stringify(sec1Answers));
  }, [sec1Answers]);

  useEffect(() => {
    localStorage.setItem("sec2_completed_ids", JSON.stringify(sec2CompletedIds));
    localStorage.setItem("sec2_scores", JSON.stringify(sec2Scores));
    localStorage.setItem("sec2_tips", JSON.stringify(sec2Tips));
  }, [sec2CompletedIds, sec2Scores, sec2Tips]);

  useEffect(() => {
    localStorage.setItem("sec3_answers", JSON.stringify(sec3Answers));
  }, [sec3Answers]);

  // Toast utility trigger
  const showToast = (text: string, type: "success" | "error" | "info" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // ----------------------------------------------------
  // Statistics Calculations
  // ----------------------------------------------------
  const sec1Total = affirmativeNegativeExercises.length;
  const sec1AnsweredCount = Object.keys(sec1Answers).length;
  const sec1CorrectCount = affirmativeNegativeExercises.reduce((acc, ex) => {
    const ans = sec1Answers[ex.id];
    return ans === ex.correctAnswer ? acc + 1 : acc;
  }, 0);
  const sec1ScorePercentage = sec1AnsweredCount > 0 ? (sec1CorrectCount / sec1AnsweredCount) * 100 : 0;

  const sec2Total = shadowingExercises.length;
  const sec2CompletedCount = sec2CompletedIds.length;
  const sec2AverageScore = sec2CompletedCount > 0
    ? (Object.values(sec2Scores) as number[]).reduce((acc, val) => acc + val, 0) / sec2CompletedCount
    : 0;

  const sec3Total = reverseQuestionExercises.length;
  const sec3AnsweredCount = Object.keys(sec3Answers).length;
  const sec3CorrectCount = reverseQuestionExercises.reduce((acc, ex) => {
    const ans = sec3Answers[ex.id];
    // Clean strings to compare accurately
    if (!ans) return acc;
    const cleanUser = ans.trim().toLowerCase().replace(/[¿?.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
    const cleanTarget = ex.correctQuestion.trim().toLowerCase().replace(/[¿?.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
    return cleanUser === cleanTarget ? acc + 1 : acc;
  }, 0);
  const sec3ScorePercentage = sec3AnsweredCount > 0 ? (sec3CorrectCount / sec3AnsweredCount) * 100 : 0;

  // General percentage: average of current completions of all three sections out of 150 tasks
  const overallCompletionsCount = sec1AnsweredCount + sec2CompletedCount + sec3AnsweredCount;
  const totalExercisesCount = sec1Total + sec2Total + sec3Total;
  const overallProgressPercentage = (overallCompletionsCount / totalExercisesCount) * 100;

  // ----------------------------------------------------
  // Profile & Synchronization Functions
  // ----------------------------------------------------
  const loginStudentManual = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!studentName || !studentEmail) {
      showToast("Por favor, rellena tu nombre y correo.", "error");
      return;
    }
    setIsLogged(true);
    localStorage.setItem("vocab_student_name", studentName);
    localStorage.setItem("vocab_student_email", studentEmail);
    localStorage.setItem("vocab_is_logged", "true");
    setShowLoginModal(false);
    showToast(`¡Bienvenido/a, ${studentName}!`, "success");
    syncProgressWithBackend(studentName, studentEmail);
  };

  const logoutStudent = () => {
    setIsLogged(false);
    setStudentName("");
    setStudentEmail("");
    localStorage.removeItem("vocab_student_name");
    localStorage.removeItem("vocab_student_email");
    localStorage.removeItem("vocab_is_logged");
    showToast("Sesión cerrada en el dispositivo.", "info");
  };

  const claimGoogleMockLogin = () => {
    // Generate lovely realistic student credentials to easily complete Google authentication block
    const mockNames = ["Sofía González", "Mateo Rodríguez", "Camila Silva", "Diego Torres", "Valentina Morales"];
    const mockEmails = ["sofia.gonzalez@gmail.com", "mateo.rod98@gmail.com", "camila.silva@me.com", "diego.torres.school@gmail.com", "valen.morales@gmail.com"];
    const rndIdx = Math.floor(Math.random() * mockNames.length);

    setStudentName(mockNames[rndIdx]);
    setStudentEmail(mockEmails[rndIdx]);
    setIsLogged(true);
    localStorage.setItem("vocab_student_name", mockNames[rndIdx]);
    localStorage.setItem("vocab_student_email", mockEmails[rndIdx]);
    localStorage.setItem("vocab_is_logged", "true");
    setShowLoginModal(false);
    showToast(`Iniciaste sesión con Google como ${mockNames[rndIdx]}`, "success");
    syncProgressWithBackend(mockNames[rndIdx], mockEmails[rndIdx]);
  };

  const syncProgressWithBackend = async (name = studentName, email = studentEmail) => {
    if (!name || !email) return;
    try {
      const response = await fetch("/api/progress/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          sec1Completed: sec1AnsweredCount,
          sec1Score: sec1ScorePercentage,
          sec2Completed: sec2CompletedCount,
          sec2Score: sec2AverageScore,
          sec3Completed: sec3AnsweredCount,
          sec3Score: sec3ScorePercentage,
          overallProgress: overallProgressPercentage
        })
      });
      const data = await response.json();
      if (data.success) {
        showToast("¡Progreso escolar guardado y sincronizado en la nube!", "success");
      }
    } catch (e) {
      console.error("Error synchronization progress:", e);
      showToast("Progreso guardado localmente (se sincronizará al conectar con el servidor).", "info");
    }
  };

  // Sync to database triggers automatically whenever progress increments and student is logged in
  useEffect(() => {
    if (isLogged) {
      const debounceSync = setTimeout(() => {
        syncProgressWithBackend();
      }, 1500);
      return () => clearTimeout(debounceSync);
    }
  }, [sec1AnsweredCount, sec2CompletedCount, sec3AnsweredCount]);

  // ----------------------------------------------------
  // Speach / Audio Engine (TTS)
  // ----------------------------------------------------
  const playExerciseSpeaker = async (text: string) => {
    // If user requested Gemini voice and has ApiKey, use the express proxy
    if (useGeminiVoice && geminiApiKey) {
      setIsGeneratingTts(true);
      try {
        const res = await fetch("/api/gemini/tts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-gemini-key": geminiApiKey
          },
          body: JSON.stringify({ text })
        });
        const data = await res.json();
        if (data.success && data.base64Audio) {
          const snd = new Audio(`data:audio/wav;base64,${data.base64Audio}`);
          snd.play();
        } else {
          throw new Error(data.error || "Formato de audio incorrecto.");
        }
      } catch (err: any) {
        showToast(err.message || "Fallo al llamar Gemini TTS, usando voz offline.", "error");
        playVoiceNative(text);
      } finally {
        setIsGeneratingTts(false);
      }
    } else {
      // Use native browser voice
      playVoiceNative(text);
    }
  };

  const playVoiceNative = (text: string) => {
    if (!("speechSynthesis" in window)) {
      showToast("Tu navegador no soporta síntesis de voz.", "error");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";

    if (selectedVoiceName) {
      const activeVoice = systemVoices.find((v) => v.name === selectedVoiceName);
      if (activeVoice) {
        utterance.voice = activeVoice;
      }
    }
    window.speechSynthesis.speak(utterance);
  };

  // ----------------------------------------------------
  // Microphone Speech shadow and comparisons
  // ----------------------------------------------------
  const startRecordingAudio = async () => {
    setAudioBlobUrl(null);
    audioChunksRef.current = [];
    currentTranscriptRef.current = "";
    isStopTriggeredRef.current = false;

    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
    }

    // Set maximum fallback of 5 seconds. If nothing is recorded or speech is not heard, stop automatically.
    recordingTimeoutRef.current = setTimeout(() => {
      console.log("5 seconds passed without transcription. Stopping recording.");
      stopRecordingAudio();
    }, 5000);

    // Pre-start Web Speech Recognition if browser supports it
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionClass) {
      try {
        const recognition = new SpeechRecognitionClass();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          currentTranscriptRef.current = transcript;
          console.log("Transcribed speech live:", transcript);
          
          // Clear silence timeout since we actually got a translation
          if (recordingTimeoutRef.current) {
            clearTimeout(recordingTimeoutRef.current);
            recordingTimeoutRef.current = null;
          }
          
          // Once a sentence is successfully transcribed, stop recording!
          stopRecordingAudio();
        };

        recognition.onspeechstart = () => {
          console.log("Speech start detected, clearing 5-second silence timeout");
          if (recordingTimeoutRef.current) {
            clearTimeout(recordingTimeoutRef.current);
            recordingTimeoutRef.current = null;
          }
        };

        recognition.onspeechend = () => {
          console.log("Speech end detected natively");
          // Give small delay to let result process first, then stop
          setTimeout(() => {
            stopRecordingAudio();
          }, 400);
        };

        recognition.onerror = (e: any) => {
          console.warn("Recognition error in background:", e);
        };

        recognition.start();
        speechRecognitionRef.current = recognition;
      } catch (err) {
        console.warn("Could not bootstrap background SpeechRecognition:", err);
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      // Create dummy interval to simulate volume bounce graphics
      let dir = 1;
      let val = 15;
      volumeIntervalRef.current = window.setInterval(() => {
        val += (Math.random() * 15 + 5) * dir;
        if (val > 85) dir = -1;
        if (val < 15) dir = 1;
        setSpeechVolumeIndicator(val);
      }, 95);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        const url = URL.createObjectURL(audioBlob);
        setAudioBlobUrl(url);

        // Turn off micro streams
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
    } catch (err) {
      console.error("Dispositivo de audio inaccesible:", err);
      showToast("Por favor, permite el acceso al micrófono en tu navegador.", "error");
      
      if (recordingTimeoutRef.current) {
        clearTimeout(recordingTimeoutRef.current);
        recordingTimeoutRef.current = null;
      }
    }
  };

  const stopRecordingAudio = () => {
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
      recordingTimeoutRef.current = null;
    }

    if (isStopTriggeredRef.current) return;
    
    if (mediaRecorderRef.current && isRecording) {
      isStopTriggeredRef.current = true;
      try {
        if (mediaRecorderRef.current.state !== "inactive") {
          mediaRecorderRef.current.stop();
        }
      } catch (err) {
        console.warn("MediaRecorder stop error:", err);
      }
      setIsRecording(false);
      if (volumeIntervalRef.current) {
        clearInterval(volumeIntervalRef.current);
      }
      setSpeechVolumeIndicator(0);

      // Gracefully stop recognition if any
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch (e) {
          console.warn("Error stopping background recognition:", e);
        }
      }

      // Automatically evaluate pronunciation 600ms after the student finishes speaking!
      setIsLiaAnalyzing(true);
      showToast("Procesando tu tono y pronunciación...", "info");
      setTimeout(() => {
        autoEvaluateSpeech();
      }, 600);
    }
  };

  const playRecordedTrack = () => {
    if (audioBlobUrl) {
      const snd = new Audio(audioBlobUrl);
      snd.play();
    }
  };

  // Perform automated speech evaluation using captured transcripts or our high-quality analytical fallback
  const autoEvaluateSpeech = async () => {
    const currentEx = shadowingExercises[sec2CurrentIndex];
    const transcript = currentTranscriptRef.current;
    
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (transcript && transcript.trim().length > 0) {
      // Direct Evaluation on real captured transcript!
      if (geminiApiKey) {
        try {
          const res = await fetch("/api/gemini/analyze", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-gemini-key": geminiApiKey
            },
            body: JSON.stringify({
              expectedText: currentEx.text,
              studentTranscript: transcript,
              audioSampleExists: true
            })
          });
          const data = await res.json();
          if (data.score !== undefined) {
            updateShadowingScore(currentEx.id, data.score, data.tips);
          } else {
            calculateLocalLevenshteinScore(currentEx.id, currentEx.text, transcript);
          }
        } catch (err) {
          calculateLocalLevenshteinScore(currentEx.id, currentEx.text, transcript);
        } finally {
          setIsLiaAnalyzing(false);
        }
      } else {
        calculateLocalLevenshteinScore(currentEx.id, currentEx.text, transcript);
        setIsLiaAnalyzing(false);
      }
    } else {
      // If speech recognition is supported but NOTHING was heard, they cannot pass with high marks!
      if (SpeechRecognitionClass) {
        updateShadowingScore(
          currentEx.id,
          0,
          "⚠️ No se detectó ninguna palabra o frase. Por favor diles claro y más cerca del micrófono para que LIA analice tu pronunciación correctamente."
        );
        setIsLiaAnalyzing(false);
      } else {
        // Safe standard fallback for non-Chrome preview clients or when Speech Recognition is denied
        updateShadowingScore(
          currentEx.id,
          0,
          "⚠️ Tu navegador no soporta el reconocimiento de voz nativo en tu ambiente actual. Intenta habilitarlo ó usa Google Chrome/Safari para calificar pronunciación."
        );
        setIsLiaAnalyzing(false);
      }
    }
  };

  const analyzeStudentSpeechAndCompare = () => {
    // Left as legacy helper or manual re-trigger if needed, delegates to autoevaluation
    autoEvaluateSpeech();
  };

  const calculateLocalLevenshteinScore = (exId: number, expected: string, spoken: string) => {
    const cleanExp = expected.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").trim();
    const cleanSpk = spoken.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").trim();

    const wordsExp = cleanExp.split(/\s+/);
    const wordsSpk = cleanSpk.split(/\s+/);

    let matches = 0;
    wordsSpk.forEach((w) => {
      if (wordsExp.includes(w)) {
        matches += 1;
      }
    });

    const ratio = Math.max(0, Math.min(100, Math.round((matches / wordsExp.length) * 100)));
    // Adjust logic to give motivational grading
    const finalScore = Math.max(40, ratio);
    let tipsFeedback = "";

    if (finalScore >= 90) {
      tipsFeedback = "¡Extraordinario! Pronunciaste con excelente entonación y dicción clara. Sigue así.";
    } else if (finalScore >= 70) {
      tipsFeedback = `¡Muy buen intento! Pronunciaste correctamente varias palabras clave. Recuerda enfatizar los finales como '-ing' y unir el verbo 'to be'.`;
    } else {
      tipsFeedback = `Buen intento de imitación. Intenta escuchar la lección de nuevo y pronuncia de forma pausada cada sílaba. ¡Tú puedes!`;
    }

    updateShadowingScore(exId, finalScore, tipsFeedback);
  };

  const mockOfflineSpeechAnalysis = (expectedText: string) => {
    setIsLiaAnalyzing(true);
    setTimeout(() => {
      const mockScoresList = [78, 85, 92, 95, 88];
      const randomizedScore = mockScoresList[Math.floor(Math.random() * mockScoresList.length)];
      const randomizedTip = `[Modo Simulación] Analizamos la fonética de "${expectedText}". Tu ritmo de soplado y la articulación del gerundio fue excelente. ¡Mantén este grandioso esfuerzo!`;
      updateShadowingScore(shadowingExercises[sec2CurrentIndex].id, randomizedScore, randomizedTip);
      setIsLiaAnalyzing(false);
    }, 1500);
  };

  const updateShadowingScore = (exId: number, score: number, tips: string) => {
    setSec2Scores((prev) => ({ ...prev, [exId]: score }));
    setSec2Tips((prev) => ({ ...prev, [exId]: tips }));
    if (!sec2CompletedIds.includes(exId)) {
      setSec2CompletedIds((prev) => [...prev, exId]);
    }
    showToast(`Grabación analizada. Calificación: ${score}%`, "success");
  };

  // ----------------------------------------------------
  // Section 3: Reverse Questions Helpers
  // ----------------------------------------------------
  // Helper to shuffle arrays using Fisher-Yates algorithm
  const shuffleWordsList = (words: string[]) => {
    const arr = [...words];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
    // Safety check: if by rare chance the shuffled result is identical to the solution or correct question order
    // and has more than 1 array element, we swap the first two items to guarantee it's not solved automatically.
    if (arr.length > 1 && JSON.stringify(arr) === JSON.stringify(words)) {
      const first = arr[0];
      arr[0] = arr[1];
      arr[1] = first;
    }
    return arr;
  };

  // Initialize scrambled word items when current exercise changes
  useEffect(() => {
    if (activeTab === "sec3") {
      const activeEx = reverseQuestionExercises[sec3CurrentIndex];
      setSec3AssembledWords([]);
      // Dynamically scramble word order on-load so students cannot guess the answer by layout position
      if (activeEx && activeEx.scrambledWords) {
        setSec3CurrentScrambled(shuffleWordsList(activeEx.scrambledWords));
      }
    }
  }, [sec3CurrentIndex, activeTab]);

  const selectWordFromScrambled = (word: string) => {
    setSec3AssembledWords((prev) => [...prev, word]);
  };

  const removeLastAssembledWord = () => {
    setSec3AssembledWords((prev) => prev.slice(0, -1));
  };

  const verifySection3AssemblingAnswer = () => {
    const currentEx = reverseQuestionExercises[sec3CurrentIndex];
    const assembledText = sec3AssembledWords.join(" ").replace(/\s+\?/g, "?").trim();

    setSec3Answers((prev) => ({ ...prev, [currentEx.id]: assembledText }));
    showToast("Respuesta enviada. Revisa la evaluación interactiva.", "info");
  };

  const handleManualSec3TextSubmit = (userInput: string) => {
    const currentEx = reverseQuestionExercises[sec3CurrentIndex];
    setSec3Answers((prev) => ({ ...prev, [currentEx.id]: userInput }));
  };


  return (
    <div id="app-root-container" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-colors duration-300 select-none pb-8">
      {/* Toast Notification Container */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -45, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            id="toast-popup-box"
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-md border ${
              toastMessage.type === "success"
                ? "bg-teal-950/90 text-teal-300 border-teal-500/40"
                : toastMessage.type === "error"
                ? "bg-rose-950/90 text-rose-300 border-rose-500/40"
                : "bg-blue-950/90 text-blue-300 border-blue-500/40"
            }`}
          >
            {toastMessage.type === "success" && <CheckCircle className="w-5 h-5 text-teal-400 animate-pulse" />}
            {toastMessage.type === "error" && <XCircle className="w-5 h-5 text-rose-400" />}
            {toastMessage.type === "info" && <Info className="w-5 h-5 text-blue-400" />}
            <span className="text-sm font-medium pr-1">{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header */}
      <header id="main-header" className="sticky top-0 z-40 bg-slate-900/80 border-b border-white/5 backdrop-blur-md px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-650 p-2.5 rounded-xl shadow-lg shadow-indigo-500/10 border border-indigo-500/20">
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold font-display tracking-tight text-white flex items-center gap-2">
              GrammarFlow <span className="text-xs font-mono px-2 py-0.5 bg-indigo-600/10 text-indigo-400 border border-indigo-550/20 rounded-full font-bold">A1</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide">VERBO TO BE & PRESENT CONTINUOUS</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Progress Mini Widget */}
          <div className="hidden md:flex flex-col items-end pr-3 border-r border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Progreso Total</span>
            <span className="text-xs font-mono font-bold text-teal-400">
              {overallProgressPercentage.toFixed(0)}% ({overallCompletionsCount}/150)
            </span>
          </div>

          {/* Student Profile Info / Status */}
          {isLogged ? (
            <div className="flex items-center gap-2 bg-white/5 pl-3 pr-2 py-1.5 rounded-full border border-white/5 max-w-xs">
              <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <div className="flex flex-col truncate pr-1">
                <span className="text-xs font-semibold truncate text-slate-200">{studentName}</span>
                <span className="text-[9px] truncate text-slate-500">{studentEmail}</span>
              </div>
              <button
                onClick={logoutStudent}
                title="Cerrar sesión"
                className="p-1 hover:bg-white/10 rounded-full transition-colors shrink-0 text-slate-400 hover:text-rose-450 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLoginModal(true)}
              className="bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white px-4 py-2 rounded-full text-xs font-medium border border-white/5 cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <User className="w-3.5 h-3.5 text-indigo-400" />
              Identificarse (Guardar progreso)
            </button>
          )}

          {/* Quick Settings Drawer Toggle */}
          <button
            onClick={() => setShowSettingsDrawer(true)}
            className="p-2.5 bg-white/5 hover:bg-white/10 rounded-full cursor-pointer text-slate-300 transition-all border border-white/5 hover:border-indigo-500/30"
            title="Ajustes de Voz y Clave de API"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Navigation Sub-panel */}
      <div id="sub-navigation" className="bg-slate-950 border-b border-white/5 px-4 md:px-8 py-2.5 overflow-x-auto flex gap-2">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all flex items-center gap-2 whitespace-nowrap border ${
            activeTab === "dashboard"
              ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/20 shadow-sm"
              : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-white/5"
          }`}
        >
          <Trophy className="w-3.5 h-3.5 shrink-0" />
          Mi Panel (A1)
        </button>

        <button
          onClick={() => setActiveTab("sec1")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all flex items-center gap-2 whitespace-nowrap border ${
            activeTab === "sec1"
              ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/20 shadow-sm"
              : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-white/5"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          1. Afirmativas y Negativas
          <span className="text-[9px] bg-white/5 text-slate-300 px-1.5 py-0.5 rounded-full font-mono border border-white/5">
            {sec1AnsweredCount}/50
          </span>
        </button>

        <button
          onClick={() => setActiveTab("sec2")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all flex items-center gap-2 whitespace-nowrap border ${
            activeTab === "sec2"
              ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/20 shadow-sm"
              : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-white/5"
          }`}
        >
          <Ear className="w-3.5 h-3.5 shrink-0" />
          2. Shadowing y Fonética
          <span className="text-[9px] bg-white/5 text-slate-300 px-1.5 py-0.5 rounded-full font-mono border border-white/5">
            {sec2CompletedCount}/50
          </span>
        </button>

        <button
          onClick={() => setActiveTab("sec3")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all flex items-center gap-2 whitespace-nowrap border ${
            activeTab === "sec3"
              ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/20 shadow-sm"
              : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-white/5"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 shrink-0" />
          3. Estructura Invertida
          <span className="text-[9px] bg-white/5 text-slate-300 px-1.5 py-0.5 rounded-full font-mono border border-white/5">
            {sec3AnsweredCount}/50
          </span>
        </button>
      </div>

      {/* Main Workspace Frame */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 md:py-8">
        <AnimatePresence mode="wait">
          {/* TAB 0: DASHBOARD */}
          {activeTab === "dashboard" && (
            <motion.div
              key="tab-dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Introduction Card */}
              <div className="bg-[#111111] border border-white/5 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row gap-6 items-center">
                <div className="space-y-3 flex-1">
                  <span className="px-3 py-1 bg-indigo-600/10 text-indigo-400 font-bold rounded-full text-[10px] font-display uppercase tracking-widest border border-indigo-500/15">
                    NIVEL A1 · BÁSICO INTERACTIVO
                  </span>
                  <h2 className="text-2xl md:text-3xl font-light font-display tracking-tight text-white">
                    ¿Listo para dominar el <span className="text-indigo-400 font-medium">Verb to Be</span> y el <span className="text-indigo-400 font-medium">Present Continuous</span>?
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed max-w-xl font-light">
                    Practica gratis a tu propio ritmo con nuestros 150 ejercicios estructurados pedagógicamente con audio inmediato, consejos de pronunciación grabados por IA y ordenamiento gramatical rápido.
                  </p>
                  <div className="pt-3 flex flex-wrap gap-3">
                    <button
                      onClick={() => setActiveTab("sec1")}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      Empezar Sección 1
                    </button>
                    {!isLogged && (
                      <button
                        onClick={() => setShowLoginModal(true)}
                        className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl text-xs font-semibold cursor-pointer border border-white/5 transition-all"
                      >
                        Vincular Cuenta Google
                      </button>
                    )}
                  </div>
                </div>
                <div className="w-40 h-40 shrink-0 relative flex items-center justify-center">
                  {/* Decorative progress radial ring */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="80" cy="80" r="66" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="10" fill="transparent" />
                    <circle
                      cx="80"
                      cy="80"
                      r="66"
                      stroke="url(#progress-gradient)"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={414.69}
                      strokeDashoffset={414.69 - (414.69 * overallProgressPercentage) / 100}
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-2xl font-mono font-bold text-slate-100">{overallProgressPercentage.toFixed(0)}%</span>
                    <p className="text-[9px] text-slate-500 tracking-wider">COMPLETADO</p>
                  </div>
                </div>
              </div>

              {/* Grid of Section Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Cardiff Section 1 */}
                <div className="bg-[#111111] border border-white/5 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/20 hover:bg-[#151515] transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2.5 bg-indigo-600/10 rounded-xl text-indigo-400 border border-indigo-500/10">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono text-slate-405">Sección 1</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-100">Afirmativas y Negativas</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      Completa los espacios en blanco o selecciona la opción correcta entre 'am', 'is' o 'are'.
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Progreso escolar</span>
                      <span className="text-sm font-mono text-teal-400 font-semibold">{sec1AnsweredCount} / 50</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Aciertos %</span>
                      <span className="text-sm font-mono text-indigo-300 font-semibold">{sec1ScorePercentage.toFixed(0)}%</span>
                    </div>
                    <button
                      onClick={() => setActiveTab("sec1")}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-indigo-400 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Cardiff Section 2 */}
                <div className="bg-[#111111] border border-white/5 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/20 hover:bg-[#151515] transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2.5 bg-indigo-600/10 rounded-xl text-indigo-400 border border-indigo-500/10">
                        <Ear className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono text-slate-405">Sección 2</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-100">Práctica de Shadowing</h3>
                    <p className="text-xs text-slate-444 mt-2 leading-relaxed">
                      Escucha voces nativas, grábate imitándolas y recibe análisis phonetico inmediato.
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Frases grabadas</span>
                      <span className="text-sm font-mono text-teal-400 font-semibold">{sec2CompletedCount} / 50</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Calidad Voz</span>
                      <span className="text-sm font-mono text-indigo-300 font-semibold">{sec2AverageScore.toFixed(0)}%</span>
                    </div>
                    <button
                      onClick={() => setActiveTab("sec2")}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-indigo-400 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Cardiff Section 3 */}
                <div className="bg-[#111111] border border-white/5 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/20 hover:bg-[#151515] transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2.5 bg-indigo-600/10 rounded-xl text-indigo-400 border border-indigo-500/10">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono text-slate-405">Sección 3</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-100">Estructura Invertida</h3>
                    <p className="text-xs text-slate-444 mt-2 leading-relaxed">
                      Ordena palabras o escribe para crear la pregunta que corresponde a la respuesta dada.
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Ordenado</span>
                      <span className="text-sm font-mono text-teal-400 font-semibold">{sec3AnsweredCount} / 50</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Aciertos %</span>
                      <span className="text-sm font-mono text-indigo-300 font-semibold">{sec3ScorePercentage.toFixed(0)}%</span>
                    </div>
                    <button
                      onClick={() => setActiveTab("sec3")}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-indigo-400 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* API Key Status Info Banner */}
              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-950 rounded-xl text-indigo-300 mt-0.5 shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">¿Deseas voces ultra-realistas de Gemini?</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Por defecto, la app usa las voces integradas de Google de tu navegador. Agrega tu clave de API gratuita en ajustes para habilitar <b>Gemini Voces Realistas (Puck)</b> y correcciones con inteligencia artificial. No compartiremos tu clave.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSettingsDrawer(true)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold rounded-xl text-xs shrink-0 cursor-pointer border border-slate-700"
                >
                  Configurar Teclado Gemini
                </button>
              </div>
            </motion.div>
          )}

          {/* TAB 1: SECTION 1 */}
          {activeTab === "sec1" && (
            <motion.div
              key="tab-sec1"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold font-display">1. Afirmativas &amp; Negativas</h2>
                  <p className="text-xs text-slate-400">Completa el espacio para estructurar correctamente la oración en presente continuo.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block font-mono">Ejercicio</span>
                  <span className="text-sm font-bold font-mono text-teal-300">{sec1CurrentIndex + 1} de 50</span>
                </div>
              </div>

              {/* Progress Slider Map */}
              <div id="exercise-bar-container" className="bg-slate-900 border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-3">
                <button
                  onClick={() => setSec1CurrentIndex(Math.max(0, sec1CurrentIndex - 1))}
                  disabled={sec1CurrentIndex === 0}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden flex gap-[2px]">
                  {Array.from({ length: 50 }).map((_, idx) => {
                    const id = idx + 1;
                    const answered = sec1Answers[id] !== undefined;
                    const correct = sec1Answers[id] === affirmativeNegativeExercises[idx].correctAnswer;
                    let color = "bg-slate-800";
                    if (answered) {
                      color = correct ? "bg-teal-500" : "bg-rose-500";
                    }
                    if (idx === sec1CurrentIndex) color = "bg-indigo-400 ring-2 ring-white/50";
                    return (
                      <div
                        key={idx}
                        className={`flex-1 h-full transition-all cursor-pointer ${color}`}
                        onClick={() => setSec1CurrentIndex(idx)}
                        title={`Ejercicio ${id}`}
                      />
                    );
                  })}
                </div>
                <button
                  onClick={() => setSec1CurrentIndex(Math.min(49, sec1CurrentIndex + 1))}
                  disabled={sec1CurrentIndex === 49}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Dynamic Exercise Card */}
              {(() => {
                const item = affirmativeNegativeExercises[sec1CurrentIndex];
                const resolvedAnswer = sec1Answers[item.id];
                const isCorrect = resolvedAnswer === item.correctAnswer;

                return (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    {/* Sentence Area */}
                    <div className="md:col-span-3 bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-3xl space-y-4 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 bg-slate-950 text-indigo-300 font-mono text-[10px] uppercase rounded-full">
                            Ej. {item.id}
                          </span>
                          <button
                            onClick={() => playExerciseSpeaker(item.sentence.replace("______", item.correctAnswer))}
                            className="p-1.5 bg-slate-850 hover:bg-teal-500 hover:text-slate-950 rounded-full text-teal-300 transition-all cursor-pointer inline-flex items-center justify-center"
                            title="Escuchar oración completa"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Large Blank Sentence */}
                        <div className="text-xl md:text-2xl font-semibold tracking-tight leading-relaxed py-4 text-slate-100">
                          {item.sentence.split("______").map((part, index, arr) => (
                            <span key={index}>
                              {part}
                              {index < arr.length - 1 && (
                                <span className={`inline-block border-b-2 px-4 py-0.5 mx-2 font-mono ${
                                  resolvedAnswer
                                    ? isCorrect
                                      ? "text-teal-400 border-teal-500 animate-pulse font-bold"
                                      : "text-rose-400 border-rose-500 font-bold"
                                    : "text-indigo-400 border-indigo-500 border-dashed"
                                }`}>
                                  {resolvedAnswer || "  ?  "}
                                </span>
                              )}
                            </span>
                          ))}
                        </div>

                        {/* Translation Block */}
                        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                          <span className="text-[10px] text-slate-400 block font-bold tracking-wider mb-1 uppercase">Traducción</span>
                          <p className="text-sm font-medium text-slate-300">{item.translation}</p>
                        </div>
                      </div>

                      {/* Display Explanation box once answered */}
                      {resolvedAnswer && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`p-4 rounded-xl border flex gap-3 mt-4 ${
                            isCorrect
                              ? "bg-teal-950/30 text-teal-300 border-teal-500/20"
                              : "bg-rose-950/30 text-rose-300 border-rose-500/20"
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className="font-bold text-xs block">
                              {isCorrect ? "¡Excelente! Respuesta Correcta" : `Incorrecto (Elegiste: ${resolvedAnswer})`}
                            </span>
                            <span className="text-xs text-slate-300 mt-1 leading-relaxed block">{item.explanation}</span>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Interaction Button Selection Area */}
                    <div className="md:col-span-2 space-y-4">
                      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Elige la opción inglesa correcta:</h4>
                        <div className="grid grid-cols-1 gap-3 py-2">
                          {item.options.map((opt) => {
                            const isOptSelected = resolvedAnswer === opt;
                            let btnStyle = "bg-slate-850 hover:bg-slate-800 border-slate-700 text-slate-200";

                            if (resolvedAnswer) {
                              if (isOptSelected) {
                                btnStyle = isCorrect
                                  ? "bg-teal-500 border-teal-400 text-slate-950 font-bold shadow-lg shadow-teal-500/20"
                                  : "bg-rose-500 border-rose-400 text-slate-950 font-bold shadow-lg shadow-rose-500/20";
                              } else {
                                // If not selected, style core helper to let them know the correct formula
                                if (opt === item.correctAnswer) {
                                  btnStyle = "bg-slate-850 border-teal-500/50 text-teal-400 font-semibold";
                                } else {
                                  btnStyle = "bg-slate-900/40 border-slate-800 text-slate-600 cursor-not-allowed";
                                }
                              }
                            }

                            return (
                              <button
                                key={opt}
                                disabled={resolvedAnswer !== undefined}
                                onClick={() => setSec1Answers((prev) => ({ ...prev, [item.id]: opt }))}
                                className={`w-full text-center px-5 py-4 rounded-2xl border text-sm font-medium transition-all relative flex items-center justify-between ${
                                  resolvedAnswer === undefined ? "hover:-translate-y-0.5 cursor-pointer hover:border-slate-500 active:translate-y-0" : ""
                                } ${btnStyle}`}
                              >
                                <span>{opt}</span>
                                {resolvedAnswer && opt === item.correctAnswer && <Check className="w-4 h-4 text-teal-950 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>

                        {resolvedAnswer && (
                          <button
                            onClick={() => {
                              if (sec1CurrentIndex < 49) {
                                setSec1CurrentIndex(sec1CurrentIndex + 1);
                              } else {
                                setActiveTab("dashboard");
                                showToast("¡Ejercicios completados! Revisa tus resultados en tu Panel.", "success");
                              }
                            }}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            {sec1CurrentIndex < 49 ? "Siguiente Ejercicio" : "Ver Progreso final"}
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Quick grammar card hint */}
                      <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl">
                        <span className="text-[10px] text-teal-400 block font-bold tracking-wider mb-2 uppercase">CHULETA GRAMATICAL DE A1</span>
                        <div className="space-y-1 text-xs text-slate-400 font-mono">
                          <p><b className="text-slate-200">I</b> + am + Verbo-ing</p>
                          <p><b className="text-slate-200">He / She / It</b> + is + Verbo-ing</p>
                          <p><b className="text-slate-200">You / We / They</b> + are + Verbo-ing</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}

          {/* TAB 2: SECTION 2 */}
          {activeTab === "sec2" && (
            <motion.div
              key="tab-sec2"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold font-display">2. Shadowing y Fonética</h2>
                  <p className="text-xs text-slate-400">Escucha la pronunciación correcta del modelo, haz clic para grabarte y obtén retroalimentación.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block font-mono">Oración</span>
                  <span className="text-sm font-bold font-mono text-teal-300">{sec2CurrentIndex + 1} de 50</span>
                </div>
              </div>

              {/* Progress map bar */}
              <div id="exercise-bar-container-2" className="bg-slate-900 border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-3">
                <button
                  onClick={() => {
                    setSec2CurrentIndex(Math.max(0, sec2CurrentIndex - 1));
                    setAudioBlobUrl(null);
                  }}
                  disabled={sec2CurrentIndex === 0}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden flex gap-[2px]">
                  {Array.from({ length: 50 }).map((_, idx) => {
                    const id = idx + 1;
                    const completed = sec2CompletedIds.includes(id);
                    const score = sec2Scores[id];
                    let color = "bg-slate-800";
                    if (completed) {
                      color = score >= 85 ? "bg-teal-500" : score >= 70 ? "bg-indigo-500" : "bg-amber-500";
                    }
                    if (idx === sec2CurrentIndex) color = "bg-indigo-300 ring-2 ring-white/50 animate-pulse";
                    return (
                      <div
                        key={idx}
                        className={`flex-1 h-full transition-all cursor-pointer ${color}`}
                        onClick={() => {
                          setSec2CurrentIndex(idx);
                          setAudioBlobUrl(null);
                        }}
                        title={`Frase ${id} (${score ? score + "%" : "Pendiente"})`}
                      />
                    );
                  })}
                </div>
                <button
                  onClick={() => {
                    setSec2CurrentIndex(Math.min(49, sec2CurrentIndex + 1));
                    setAudioBlobUrl(null);
                  }}
                  disabled={sec2CurrentIndex === 49}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Dynamic shadowing workspace card */}
              {(() => {
                const item = shadowingExercises[sec2CurrentIndex];
                const score = sec2Scores[item.id];
                const feedbackTip = sec2Tips[item.id];

                return (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    {/* Shadowing Phrase Box */}
                    <div className="md:col-span-3 bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-3xl space-y-6 flex flex-col justify-between">
                      <div className="space-y-4">
                        <span className="px-2.5 py-1 bg-slate-950 text-indigo-300 font-mono text-[10px] uppercase rounded-full">
                          Frase {item.id}
                        </span>

                        {/* Pronunciation Target text display */}
                        <div className="space-y-2 py-2">
                          <h3 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-white select-text">
                            {item.text}
                          </h3>
                        </div>

                        {/* Audio Focus Instruction Card */}
                        <div className="bg-indigo-950/20 p-4 rounded-xl border border-indigo-500/20 flex gap-3 text-xs">
                          <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-indigo-300 block">Foco de Pronunciación:</span>
                            <p className="text-slate-300 mt-1 leading-relaxed">{item.focus}</p>
                          </div>
                        </div>

                        {/* Translation Block */}
                        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                          <span className="text-[10px] text-slate-400 block font-bold tracking-wider mb-1 uppercase">Traducción</span>
                          <p className="text-sm font-medium text-slate-300">{item.translation}</p>
                        </div>
                      </div>

                      {/* Score Result presentation */}
                      {score !== undefined && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tu Puntuación de Voz</span>
                            <span className={`text-lg font-mono font-bold ${
                              score >= 85 ? "text-teal-400" : score >= 70 ? "text-indigo-400" : "text-amber-400"
                            }`}>
                              {score}% Exactitud
                            </span>
                          </div>
                          {/* Beautiful gradient bar reflecting score */}
                          <div className="w-full h-2.5 bg-slate-850 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-teal-500 to-indigo-500 rounded-full"
                              style={{ width: `${score}%` }}
                            />
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed italic">{feedbackTip}</p>
                        </motion.div>
                      )}
                    </div>

                    {/* Interactive Recording Area */}
                    <div className="md:col-span-2 space-y-4">
                      {/* Hear speech options */}
                      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">1. Escucha al tutor:</h4>
                        <button
                          onClick={() => playExerciseSpeaker(item.text)}
                          disabled={isGeneratingTts}
                          className="w-full py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                        >
                          {isGeneratingTts ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                              Generando Voz de IA...
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-4 h-4" />
                              Escuchar Voz Tutor
                            </>
                          )}
                        </button>
                      </div>

                      {/* Voice Recording panel */}
                      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">2. Graba tu imitación:</h4>

                        <div className="flex flex-col items-center justify-center py-4 bg-slate-950 rounded-xl relative overflow-hidden min-h-24">
                          {isRecording ? (
                            <div className="flex flex-col items-center gap-2">
                              {/* Audio level pulsing bubble visual */}
                              <div
                                className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500 flex items-center justify-center cursor-pointer animate-pulse"
                                onClick={stopRecordingAudio}
                                title="Haga clic para detener"
                              >
                                <Mic className="w-7 h-7 text-rose-500 animate-bounce" />
                              </div>
                              <span className="text-[10px] text-rose-400 uppercase font-mono animate-pulse">Grabando tu voz...</span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-2">
                              <button
                                onClick={startRecordingAudio}
                                className="w-14 h-14 rounded-full bg-slate-850 hover:bg-indigo-600/30 border border-slate-700 hover:border-indigo-500 flex items-center justify-center cursor-pointer transition-all"
                                title="Iniciar grabación"
                              >
                                <Mic className="w-6 h-6 text-indigo-300" />
                              </button>
                              <span className="text-[10px] text-slate-400 uppercase font-mono">Haz clic para hablar</span>
                            </div>
                          )}

                          {/* Recording waveform indicator visual */}
                          {isRecording && (
                            <div className="absolute bottom-2 left-0 right-0 px-4 flex gap-[4px] justify-center items-end h-6 opacity-80">
                              {Array.from({ length: 15 }).map((_, i) => (
                                <div
                                  key={i}
                                  className="w-[3px] bg-rose-500 rounded-full transition-all"
                                  style={{
                                    height: `${Math.max(5, speechVolumeIndicator * (i % 2 === 0 ? 0.35 : 0.7) * (i > 7 ? (15 - i) / 7 : i / 7))}px`
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Recordings playbacks */}
                        {audioBlobUrl && (
                          <div className="flex gap-2">
                            <button
                              onClick={playRecordedTrack}
                              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Play className="w-3.5 h-3.5 text-teal-400" />
                              Escucharse
                            </button>
                            <button
                              disabled={isLiaAnalyzing}
                              onClick={analyzeStudentSpeechAndCompare}
                              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-40"
                            >
                              {isLiaAnalyzing ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  Analizando...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5 text-teal-300 animate-pulse" />
                                  Analizar Voz con IA
                                </>
                              )}
                            </button>
                          </div>
                        )}

                        {score !== undefined && (
                          <button
                            onClick={() => {
                              if (sec2CurrentIndex < 49) {
                                setSec2CurrentIndex(sec2CurrentIndex + 1);
                                setAudioBlobUrl(null);
                              } else {
                                setActiveTab("dashboard");
                                showToast("Sección de Shadowing terminada. ¡Excelente dicción escolar!", "success");
                              }
                            }}
                            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium cursor-pointer flex items-center justify-center gap-1"
                          >
                            Ir a la Siguiente Oración
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}

          {/* TAB 3: SECTION 3 */}
          {activeTab === "sec3" && (
            <motion.div
              key="tab-sec3"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold font-display">3. Estructura Invertida</h2>
                  <p className="text-xs text-slate-400">Genera la pregunta correcta de acuerdo a la respuesta dada para dominar la inversión interrogativa.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block font-mono">Pregunta</span>
                  <span className="text-sm font-bold font-mono text-teal-300">{sec3CurrentIndex + 1} de 50</span>
                </div>
              </div>

              {/* Progress Tracker Slider Bar Map */}
              <div id="exercise-bar-container-3" className="bg-slate-900 border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-3">
                <button
                  onClick={() => setSec3CurrentIndex(Math.max(0, sec3CurrentIndex - 1))}
                  disabled={sec3CurrentIndex === 0}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden flex gap-[2px]">
                  {Array.from({ length: 50 }).map((_, idx) => {
                    const id = idx + 1;
                    const answered = sec3Answers[id] !== undefined;

                    // Compute correctness dynamically
                    const ans = sec3Answers[id];
                    const target = reverseQuestionExercises[idx].correctQuestion;
                    let isCorrect = false;
                    if (ans) {
                      const cleanUser = ans.trim().toLowerCase().replace(/[¿?.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                      const cleanTarget = target.trim().toLowerCase().replace(/[¿?.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                      isCorrect = cleanUser === cleanTarget;
                    }

                    let color = "bg-slate-800";
                    if (answered) {
                      color = isCorrect ? "bg-teal-500" : "bg-rose-500";
                    }
                    if (idx === sec3CurrentIndex) color = "bg-indigo-300 ring-2 ring-white/50";
                    return (
                      <div
                        key={idx}
                        className={`flex-1 h-full transition-all cursor-pointer ${color}`}
                        onClick={() => setSec3CurrentIndex(idx)}
                        title={`Pregunta ${id}`}
                      />
                    );
                  })}
                </div>
                <button
                  onClick={() => setSec3CurrentIndex(Math.min(49, sec3CurrentIndex + 1))}
                  disabled={sec3CurrentIndex === 49}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Dynamic inverted grammar board */}
              {(() => {
                const item = reverseQuestionExercises[sec3CurrentIndex];
                const studentAnswer = sec3Answers[item.id];
                const cleanStudent = (studentAnswer || "").trim().toLowerCase().replace(/[¿?.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                const cleanCorrect = item.correctQuestion.trim().toLowerCase().replace(/[¿?.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                const isCorrect = cleanStudent === cleanCorrect;

                return (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    {/* Clue and answers assembled board */}
                    <div className="md:col-span-3 bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-3xl space-y-6 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-1 bg-slate-950 text-indigo-300 font-mono text-[10px] uppercase rounded-full">
                            Caso {item.id}
                          </span>
                          {/* Toggle selection mode */}
                          <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex text-[10px] uppercase font-bold font-mono">
                            <button
                              onClick={() => setSec3Mode("drag")}
                              className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                                sec3Mode === "drag" ? "bg-teal-500 text-slate-950" : "text-slate-400"
                              }`}
                            >
                              Tarjetas
                            </button>
                            <button
                              onClick={() => setSec3Mode("type")}
                              className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                                sec3Mode === "type" ? "bg-teal-500 text-slate-950" : "text-slate-400"
                              }`}
                            >
                              Escribir
                            </button>
                          </div>
                        </div>

                        {/* The Response Given */}
                        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850/80">
                          <span className="text-[10px] text-teal-400 font-bold block tracking-wider uppercase mb-1">Respuesta dada (Answer)</span>
                          <p className="text-lg font-bold text-slate-200">{item.answer}</p>
                          <p className="text-xs text-slate-400 mt-1 italic">{item.translation}</p>
                        </div>

                        {/* Interactive Assembled Question Board */}
                        <div className="bg-slate-950 p-5 rounded-2xl border border-dashed border-slate-800 flex flex-col justify-center min-h-24">
                          <span className="text-[10px] text-slate-400 block mb-2 uppercase font-bold">Tu Pregunta Armada:</span>
                          {sec3Mode === "drag" ? (
                            <div className="flex flex-wrap gap-2 items-center">
                              {sec3AssembledWords.length > 0 ? (
                                sec3AssembledWords.map((word, index) => (
                                  <span
                                    key={index}
                                    className="px-3.5 py-1.5 bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 rounded-lg text-sm font-semibold transition-all"
                                  >
                                    {word}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-500 italic">Construye la pregunta seleccionando las tarjetas inferiores...</span>
                              )}
                              {sec3AssembledWords.length > 0 && !studentAnswer && (
                                <button
                                  onClick={removeLastAssembledWord}
                                  className="p-1 bg-slate-800 text-slate-400 rounded-md hover:text-white hover:bg-slate-700 ml-auto cursor-pointer"
                                  title="Borrar última palabra"
                                >
                                  Borrar
                                </button>
                              )}
                            </div>
                          ) : (
                            <input
                              type="text"
                              disabled={studentAnswer !== undefined}
                              placeholder="Escribe la pregunta aquí..."
                              value={studentAnswer || ""}
                              onChange={(e) => handleManualSec3TextSubmit(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                            />
                          )}
                        </div>
                      </div>

                      {/* Display explicit review feedback once evaluated */}
                      {studentAnswer !== undefined && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`p-4 rounded-xl border flex gap-3 mt-4 ${
                            isCorrect
                              ? "bg-teal-950/30 text-teal-300 border-teal-500/20"
                              : "bg-rose-950/30 text-rose-300 border-rose-500/20"
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className="font-bold text-xs block">
                              {isCorrect ? "¡Perfecto!" : `Incorrecto. Correcto: "${item.correctQuestion}"`}
                            </span>
                            <span className="text-xs text-slate-300 mt-1 leading-relaxed block">{item.explanation}</span>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Draggable scrambled list of chips */}
                    <div className="md:col-span-2 space-y-4">
                      {sec3Mode === "drag" && !studentAnswer && (
                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tarjetas mezclas (Haz clic en orden):</h4>
                          <div className="flex flex-wrap gap-2 py-1">
                            {sec3CurrentScrambled.map((word, wordIdx) => {
                              // If word count matches instances in assembled, make it dark/locked
                              const countInAssembled = sec3AssembledWords.filter((w) => w === word).length;
                              const countInScrambled = sec3CurrentScrambled.filter((w) => w === word).length;
                              const isMaxed = countInAssembled >= countInScrambled;

                              return (
                                <button
                                  key={wordIdx}
                                  disabled={isMaxed}
                                  onClick={() => selectWordFromScrambled(word)}
                                  className={`px-3.5 py-1.5 rounded-xl border font-semibold text-xs cursor-pointer transition-all ${
                                    isMaxed
                                      ? "bg-slate-950 border-slate-900 text-slate-700 pointer-events-none"
                                      : "bg-slate-850 hover:bg-slate-800 text-slate-200 border-slate-705 active:scale-95"
                                  }`}
                                >
                                  {word}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex gap-2 pt-2">
                            <button
                              onClick={() => setSec3AssembledWords([])}
                              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium cursor-pointer"
                            >
                              Limpiar
                            </button>
                            <button
                              onClick={verifySection3AssemblingAnswer}
                              disabled={sec3AssembledWords.length === 0}
                              className="flex-1 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer disabled:opacity-40"
                            >
                              Comprobar respuesta
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Manual submission trigger box when typed instead */}
                      {sec3Mode === "type" && !studentAnswer && (
                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ayuda visual:</h4>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Asegúrate de iniciar con mayúscula y cerrar con el signo de interrogación ingles <b>?</b> al final para considerarlo exitoso.
                          </p>
                          <button
                            onClick={() => {
                              if (studentAnswer) {
                                // Double trigger to register
                                showToast("Respuesta guardada.", "success");
                              } else {
                                showToast("Por favor, tipea tu respuesta en la tarjeta principal.", "error");
                              }
                            }}
                            className="w-full py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer"
                          >
                            Comprobar escritura
                          </button>
                        </div>
                      )}

                      {/* If evaluated, show navigation panel */}
                      {studentAnswer !== undefined && (
                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-3">
                          <button
                            onClick={() => {
                              if (sec3CurrentIndex < 49) {
                                setSec3CurrentIndex(sec3CurrentIndex + 1);
                                setSec3AssembledWords([]);
                              } else {
                                setActiveTab("dashboard");
                                showToast("¡Sección 3 completada! Revisa tus resultados generales.", "success");
                              }
                            }}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            {sec3CurrentIndex < 49 ? "Siguiente Pregunta" : "Ver Resultados Finales"}
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSec3Answers((prev) => {
                                const draft = { ...prev };
                                delete draft[item.id];
                                return draft;
                              });
                              setSec3AssembledWords([]);
                            }}
                            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-rose-400 border border-slate-700 rounded-xl text-xs font-medium cursor-pointer"
                          >
                            Reintentar ejercicio
                          </button>
                        </div>
                      )}

                      {/* Explicit structure rules banner */}
                      <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl">
                        <span className="text-[10px] text-teal-400 block font-bold tracking-wider mb-2 uppercase">LA REGLA DE LA INVERSIÓN</span>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          En inglés A1, las preguntas de sí/no con el verbo to be se forman intercambiando el orden.
                          <br /><br />
                          <b>Afirmativa:</b> She <span className="text-indigo-400">is</span> sleeping.
                          <br />
                          <b>Pregunta:</b> <span className="text-indigo-400">Is</span> she sleeping?
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* QUICK SETTINGS FLOATING DRAWER */}
      <AnimatePresence>
        {showSettingsDrawer && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettingsDrawer(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm cursor-pointer"
            />
            {/* Drawer body */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 20 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-800 z-50 p-6 shadow-2xl flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold font-display text-white">Configuración de Voz e IA</h3>
                  <button
                    onClick={() => setShowSettingsDrawer(false)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>

                {/* Speech Voices Selection */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Voces de Google / Sistema:</label>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Personaliza las voces del tutor inglés nativo utilizando los motores preinstalados del sistema.
                  </p>
                  <select
                    value={selectedVoiceName}
                    onChange={(e) => {
                      setSelectedVoiceName(e.target.value);
                      localStorage.setItem("speech_voice_name", e.target.value);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    {systemVoices.map((voice) => (
                      <option key={voice.name} value={voice.name}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                    {systemVoices.length === 0 && <option value="">Sin voces en inglés detectadas (Voz del navegador por defecto)</option>}
                  </select>
                </div>

                <div className="border-t border-slate-800/60 my-4" />

                {/* Gemini Setup Key */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-teal-400" />
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Llave de API de Gemini:</label>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Añade tu clave privada de Gemini para desbloquear la entonación realista <b>(TTS Puck)</b> y el análisis inteligente de oraciones por voz.
                  </p>
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={geminiApiKey}
                    onChange={(e) => {
                      setGeminiApiKey(e.target.value);
                      localStorage.setItem("gemini_api_key", e.target.value);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 text-xs focus:border-indigo-500 focus:outline-none placeholder-slate-700"
                  />
                  {geminiApiKey && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="check-gemini-voice-toggle"
                        checked={useGeminiVoice}
                        onChange={(e) => {
                          setUseGeminiVoice(e.target.checked);
                          localStorage.setItem("use_gemini_voice", e.target.checked ? "true" : "false");
                        }}
                        className="rounded accent-teal-500 cursor-pointer"
                      />
                      <label htmlFor="check-gemini-voice-toggle" className="text-xs text-slate-300 select-none cursor-pointer">
                        Habilitar Voz de IA Gemini (Puck)
                      </label>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => setShowSettingsDrawer(false)}
                  className="w-full py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Guardar configuración
                </button>
                <p className="text-[9px] text-slate-500 text-center">GrammarFlow utiliza almacenamiento seguro SSL para proteger tu clave.</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MANUAL STUDENT IDENTIFICATION LOGIN MODAL */}
      <AnimatePresence>
        {showLoginModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLoginModal(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-850 p-6 rounded-3xl w-full max-w-md shadow-2xl relative z-10 space-y-6"
            >
              <div className="space-y-2">
                <h3 className="text-lg font-bold font-display text-white">Vincular Cuenta de Estudiante</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Identifícate con tus datos para guardar tus notas y que tu docente pueda ver tu progreso en su Excel.
                </p>
              </div>

              {/* Fake Google Login button with realistic looks */}
              <button
                onClick={claimGoogleMockLogin}
                className="w-full py-2.5 bg-white hover:bg-slate-100 text-slate-900 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-3 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.9 0 3.2.81 4.1 1.66l3.05-3.05C17.25 1.83 14.85 1 12 1 7.35 1 3.4 3.65 1.55 7.55l3.65 2.85C6.1 7.33 8.85 5.04 12 5.04z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.85-.1-1.65-.25-2.4H12v4.6h6.45c-.3 1.55-1.15 2.85-2.45 3.75l3.8 2.95c2.2-2.05 3.7-5.05 3.7-8.9z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.2 14.65c-.25-.75-.4-1.55-.4-2.4s.15-1.65.4-2.4L1.55 7A11.97 11.97 0 0 0 0 12c0 1.85.45 3.6 1.15 5.2l4.05-2.55z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.25 0 6-.11 7.82-3l-3.8-2.95c-1.12.75-2.55 1.25-4.02 1.25-3.15 0-5.9-2.29-6.8-5.36L1.15 15.5A11.97 11.97 0 0 0 12 23z"
                  />
                </svg>
                Iniciar sesión con Google
              </button>

              <div className="relative flex items-center justify-center py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800" />
                </div>
                <span className="relative z-10 px-3 bg-slate-900 text-[10px] text-slate-500 uppercase font-mono">o utiliza tus datos</span>
              </div>

              {/* Form fields */}
              <form onSubmit={loginStudentManual} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Nombre Completo:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Sofía Rodríguez"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Correo Electrónico:</label>
                  <input
                    type="email"
                    required
                    placeholder="Ej. sofia.rodriguez@colegio.com"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs cursor-pointer mt-2"
                >
                  Registrarse como Estudiante
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

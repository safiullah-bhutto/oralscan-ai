import { useCallback, useEffect, useRef, useState } from "react";
import { Language } from "../types";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export function useSpeechRecognition(language: Language) {
  const [isListening, setIsListening] = useState(false);
  const [activeTarget, setActiveTarget] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const getConstructor = (): SpeechRecognitionConstructor | null => {
    if (typeof window === "undefined") return null;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    return win.SpeechRecognition || win.webkitSpeechRecognition || null;
  };

  const supported = getConstructor() !== null;

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setActiveTarget(null);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const startListening = useCallback(
    (targetId: string, onTranscript: (text: string) => void) => {
      const Ctor = getConstructor();
      if (!Ctor) return false;

      if (isListening && activeTarget === targetId) {
        stopListening();
        return true;
      }

      if (recognitionRef.current) {
        stopListening();
      }

      const recognition = new Ctor();
      recognition.lang = language === "ur" ? "ur-PK" : "en-PK";
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let finalTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result && result[0]?.transcript) {
            finalTranscript += result[0].transcript + " ";
          }
        }
        const cleaned = finalTranscript.trim();
        if (cleaned) {
          onTranscript(cleaned);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setActiveTarget(null);
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        setIsListening(false);
        setActiveTarget(null);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      setActiveTarget(targetId);
      setIsListening(true);
      try {
        recognition.start();
        return true;
      } catch {
        setIsListening(false);
        setActiveTarget(null);
        recognitionRef.current = null;
        return false;
      }
    },
    [activeTarget, isListening, language, stopListening]
  );

  return {
    supported,
    isListening,
    activeTarget,
    startListening,
    stopListening,
  };
}

import { useCallback, useEffect, useRef, useState } from "react";
import { Language } from "../types";

export type VoiceMode = "urdu" | "hindi" | "english" | "none";

export interface SpeechState {
  activeId: string | null;
  status: "idle" | "speaking" | "paused";
  supported: boolean;
  urduVoiceFallback: boolean;
  voiceMode: VoiceMode;
  fallbackMode: "none" | "hindi" | "default";
  selectedVoiceName: string;
  selectedVoiceLang: string;
}

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function sanitizeTextForSpeech(raw: string, script: "ur" | "hi" | "en"): string {
  let cleaned = raw
    // Remove full parenthetical / bracketed phrases (including English words in parentheses)
    .replace(/\([^)]*\)/g, " ")
    .replace(/（[^）]*）/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    // Remove any stray unmatched brackets and markdown punctuation
    .replace(/[()[\]{}（）*#_`~]/g, " ");

  if (script === "hi") {
    // Never send Arabic-script characters to a non-Urdu voice
    cleaned = cleaned.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/g, " ");
  }

  return cleaned.replace(/\s+/g, " ").trim();
}

export function useSpeechSynthesis(language: Language) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "speaking" | "paused">("idle");
  const [voicesLoaded, setVoicesLoaded] = useState(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const supported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";

  useEffect(() => {
    if (!supported) return;
    const handleVoicesChanged = () => {
      setVoicesLoaded((n) => n + 1);
    };
    window.speechSynthesis.addEventListener?.("voiceschanged", handleVoicesChanged);
    handleVoicesChanged();
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", handleVoicesChanged);
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setActiveId(null);
    setStatus("idle");
  }, [supported]);

  useEffect(() => {
    return () => {
      if (supported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [supported]);

  const pickVoiceWithInfo = useCallback(
    (
      lang: Language
    ): {
      voice: SpeechSynthesisVoice | null;
      voiceMode: VoiceMode;
      fallbackMode: "none" | "hindi" | "default";
    } => {
      if (!supported) {
        return { voice: null, voiceMode: "none", fallbackMode: "none" };
      }
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) {
        return {
          voice: null,
          voiceMode: lang === "ur" ? "none" : "english",
          fallbackMode: lang === "ur" ? "default" : "none",
        };
      }

      if (lang === "ur") {
        // Strict order: ur-PK -> ur-IN -> any voice whose lang starts with "ur" -> hi-IN
        const urPk = voices.find((v) => v.lang.toLowerCase() === "ur-pk");
        if (urPk) return { voice: urPk, voiceMode: "urdu", fallbackMode: "none" };

        const urIn = voices.find((v) => v.lang.toLowerCase() === "ur-in");
        if (urIn) return { voice: urIn, voiceMode: "urdu", fallbackMode: "none" };

        const urAny = voices.find((v) => v.lang.toLowerCase().startsWith("ur"));
        if (urAny) return { voice: urAny, voiceMode: "urdu", fallbackMode: "none" };

        const hiIn = voices.find((v) => v.lang.toLowerCase() === "hi-in");
        if (hiIn) return { voice: hiIn, voiceMode: "hindi", fallbackMode: "hindi" };

        // Do NOT pick an English/other default voice for Arabic-script Urdu text
        return { voice: null, voiceMode: "none", fallbackMode: "default" };
      }

      // English mode: pick an English voice
      const enVoice =
        voices.find((v) => v.lang.toLowerCase() === "en-pk") ||
        voices.find((v) => v.lang.toLowerCase() === "en-gb") ||
        voices.find((v) => v.lang.toLowerCase() === "en-us") ||
        voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
        null;
      return { voice: enVoice, voiceMode: "english", fallbackMode: "none" };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [supported, voicesLoaded]
  );

  const activeVoiceInfo = supported ? pickVoiceWithInfo(language) : null;
  const voiceMode: VoiceMode = activeVoiceInfo ? activeVoiceInfo.voiceMode : "none";
  const fallbackMode: "none" | "hindi" | "default" = activeVoiceInfo
    ? activeVoiceInfo.fallbackMode
    : "none";
  const urduVoiceFallback = language === "ur" && fallbackMode !== "none";
  const selectedVoiceName = activeVoiceInfo?.voice?.name || "";
  const selectedVoiceLang =
    language === "ur"
      ? voiceMode === "urdu"
        ? "ur-PK"
        : voiceMode === "hindi"
        ? "hi-IN"
        : ""
      : activeVoiceInfo?.voice?.lang || "en-US";

  const play = useCallback(
    (id: string, text: string, speechTextHi?: string) => {
      if (!supported) return;

      if (activeId === id && status === "paused") {
        window.speechSynthesis.resume();
        setStatus("speaking");
        return;
      }

      window.speechSynthesis.cancel();

      const { voice: selectedVoice, voiceMode: mode } = pickVoiceWithInfo(language);

      let spokenText = "";
      let utteranceLang = "en-US";

      if (language === "ur") {
        if (mode === "urdu" && selectedVoice) {
          spokenText = sanitizeTextForSpeech(text, "ur");
          utteranceLang = "ur-PK";
        } else if (mode === "hindi" && selectedVoice) {
          // Only speak Devanagari speechTextHi to the hi-IN voice; never send Arabic script
          if (!speechTextHi || !speechTextHi.trim()) {
            return;
          }
          spokenText = sanitizeTextForSpeech(speechTextHi, "hi");
          utteranceLang = "hi-IN";
        } else {
          // Never send Arabic-script text to a non-Urdu voice
          return;
        }
      } else {
        spokenText = sanitizeTextForSpeech(text, "en");
        utteranceLang = selectedVoice?.lang || "en-US";
      }

      if (!spokenText) return;
      // Extra defensive check: never send Arabic script to a non-Urdu voice
      if (utteranceLang !== "ur-PK" && ARABIC_SCRIPT_RE.test(spokenText)) {
        return;
      }

      const utterance = new SpeechSynthesisUtterance(spokenText);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.lang = utteranceLang;
      utterance.rate = language === "ur" ? 0.92 : 0.98;

      utterance.onstart = () => {
        setActiveId(id);
        setStatus("speaking");
      };

      utterance.onpause = () => {
        setStatus("paused");
      };

      utterance.onresume = () => {
        setStatus("speaking");
      };

      utterance.onend = () => {
        setActiveId(null);
        setStatus("idle");
        utteranceRef.current = null;
      };

      utterance.onerror = () => {
        setActiveId(null);
        setStatus("idle");
        utteranceRef.current = null;
      };

      utteranceRef.current = utterance;
      setActiveId(id);
      setStatus("speaking");
      window.speechSynthesis.speak(utterance);
    },
    [activeId, language, pickVoiceWithInfo, status, supported]
  );

  const pause = useCallback(() => {
    if (!supported) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setStatus("paused");
    }
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setStatus("speaking");
    }
  }, [supported]);

  return {
    activeId,
    status,
    supported,
    urduVoiceFallback,
    voiceMode,
    fallbackMode,
    selectedVoiceName,
    selectedVoiceLang,
    play,
    pause,
    resume,
    stop,
  };
}

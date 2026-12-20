import { Info, Pause, Play, Square, Volume2 } from "lucide-react";
import { Language } from "../types";
import { UI_COPY } from "../i18n/translations";
import type { VoiceMode } from "../hooks/useSpeechSynthesis";

interface AudioControlsProps {
  id: string;
  text: string;
  speechTextHi?: string;
  language: Language;
  activeId: string | null;
  status: "idle" | "speaking" | "paused";
  supported: boolean;
  urduVoiceFallback?: boolean;
  voiceMode?: VoiceMode;
  voiceName?: string;
  voiceLang?: string;
  onPlay: (id: string, text: string, speechTextHi?: string) => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  compact?: boolean;
}

export function AudioControls({
  id,
  text,
  speechTextHi,
  language,
  activeId,
  status,
  supported,
  urduVoiceFallback = false,
  voiceMode = "english",
  voiceName = "",
  voiceLang = "",
  onPlay,
  onPause,
  onResume,
  onStop,
  compact = false,
}: AudioControlsProps) {
  if (!text.trim() && !(speechTextHi && speechTextHi.trim())) return null;

  const t = UI_COPY[language];

  if (!supported) {
    return (
      <p className="inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs sm:text-sm text-amber-900">
        <Info className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
        <span>{t.ttsUnsupportedNotice}</span>
      </p>
    );
  }

  const isCurrent = activeId === id && status !== "idle";
  const isSpeaking = isCurrent && status === "speaking";
  const isPaused = isCurrent && status === "paused";

  const noUrduOrHindiVoice = language === "ur" && voiceMode === "none";
  const missingHindiFallbackText =
    language === "ur" && voiceMode === "hindi" && !(speechTextHi && speechTextHi.trim());
  const isPlayDisabled = noUrduOrHindiVoice || missingHindiFallbackText;

  const voiceBadgeLabel = voiceName
    ? `${voiceName}${voiceLang ? ` (${voiceLang})` : ""}`
    : voiceLang || "";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2.5">
        {!isCurrent ? (
          <button
            type="button"
            disabled={isPlayDisabled}
            onClick={() => onPlay(id, text, speechTextHi)}
            className={`inline-flex items-center justify-center gap-2.5 rounded-full border transition-all whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] ${
              isPlayDisabled
                ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                : "border-violet-300 bg-white text-[#0F0B3D] hover:bg-violet-50 hover:border-[#6D4AFF] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            } ${
              compact
                ? "min-h-[42px] px-4 py-2 text-sm font-semibold"
                : "min-h-[48px] px-6 py-2.5 text-sm sm:text-base font-bold"
            }`}
          >
            <Volume2
              className={`w-5 h-5 shrink-0 ${isPlayDisabled ? "text-slate-400" : "text-[#6D4AFF]"}`}
              aria-hidden="true"
            />
            <span>{t.listenBtn}</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl sm:rounded-full border border-[#6D4AFF]/45 bg-violet-50/95 p-2 shadow-[0_8px_22px_-10px_rgba(109,74,255,0.45)]">
            <span className="text-xs sm:text-sm font-semibold text-[#0F0B3D] px-2 whitespace-nowrap">
              {t.speakingStatus}
            </span>
            {isSpeaking ? (
              <button
                type="button"
                onClick={onPause}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[96px] rounded-full bg-white border border-violet-300 px-4 py-2 text-sm font-bold text-[#0F0B3D] hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pause className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
                <span>{t.pauseBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onResume}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[96px] rounded-full bg-[#6D4AFF] px-4 py-2 text-sm font-bold text-white hover:bg-[#5B38F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{isPaused ? t.resumeBtn : t.listenBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[96px] rounded-full bg-white border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current text-slate-700" aria-hidden="true" />
              <span>{t.stopBtn}</span>
            </button>
          </div>
        )}
      </div>

      {/* Small note showing which voice is being used */}
      {!noUrduOrHindiVoice && voiceBadgeLabel && (isCurrent || !compact) && (
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-600 px-1">
          <Info className="w-3.5 h-3.5 text-[#6D4AFF] shrink-0" aria-hidden="true" />
          <span>
            {t.voiceUsingLabel}{" "}
            <span dir="auto" className="font-semibold text-[#0F0B3D]">
              {voiceBadgeLabel}
            </span>
          </span>
        </p>
      )}

      {language === "ur" && urduVoiceFallback && (isCurrent || !compact) && (
        <p className="inline-flex items-start gap-2 rounded-xl border border-amber-200/90 bg-amber-50/90 px-3 py-1.5 text-xs sm:text-sm text-amber-950 max-w-xl">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-1" aria-hidden="true" />
          <span>
            {noUrduOrHindiVoice
              ? t.noUrduHindiVoiceNotice
              : missingHindiFallbackText
              ? t.missingHindiSpeechNotice
              : t.urduVoiceFallbackNotice}
          </span>
        </p>
      )}
    </div>
  );
}

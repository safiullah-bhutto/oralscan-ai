import React, { useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  Loader2,
  MapPin,
  MessageSquare,
  Mic,
  MicOff,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Stethoscope,
} from "lucide-react";
import {
  ChatMessage,
  CitationSource,
  DoctorRecommendation,
  FollowUpReminder,
  Language,
  ReminderTimeframeDays,
  ScreeningResult,
} from "../types";
import { UI_COPY } from "../i18n/translations";
import { AudioControls } from "./AudioControls";
import { DoctorDetailsModal } from "./DoctorDetailsModal";
import { FollowUpReminderCard } from "./FollowUpReminderCard";
import type { VoiceMode } from "../hooks/useSpeechSynthesis";

interface ScreeningResultsViewProps {
  language: Language;
  city: string;
  imagePreview: string | null;
  result: ScreeningResult;
  doctors: DoctorRecommendation[];
  doctorsText?: string;
  doctorsSources?: CitationSource[];
  doctorsLoading: boolean;
  doctorsError: string;
  reminder: FollowUpReminder | null;
  chatMessages: ChatMessage[];
  chatLoading: boolean;
  chatError: string;
  onRefreshDoctors: (customCity?: string) => void;
  onSetReminder: (days: ReminderTimeframeDays) => void;
  onToggleReminder: (enabled: boolean) => void;
  onClearReminder: () => void;
  onDownloadIcs: (reminder: FollowUpReminder) => void;
  onSendChatMessage: (text: string) => void;
  onStartNewScreening: () => void;
  // TTS props
  ttsActiveId: string | null;
  ttsStatus: "idle" | "speaking" | "paused";
  ttsSupported: boolean;
  urduVoiceFallback?: boolean;
  ttsVoiceMode?: VoiceMode;
  ttsVoiceName?: string;
  ttsVoiceLang?: string;
  onTtsPlay: (id: string, text: string, speechTextHi?: string) => void;
  onTtsPause: () => void;
  onTtsResume: () => void;
  onTtsStop: () => void;
  // Voice input props
  micSupported: boolean;
  isListening: boolean;
  activeMicTarget: string | null;
  onStartVoice: (targetId: string, onResult: (text: string) => void) => boolean;
  onStopVoice: () => void;
}

export function ScreeningResultsView({
  language,
  city,
  imagePreview,
  result,
  doctors,
  doctorsText = "",
  doctorsSources = [],
  doctorsLoading,
  doctorsError,
  reminder,
  chatMessages,
  chatLoading,
  chatError,
  onRefreshDoctors,
  onSetReminder,
  onToggleReminder,
  onClearReminder,
  onDownloadIcs,
  onSendChatMessage,
  onStartNewScreening,
  ttsActiveId,
  ttsStatus,
  ttsSupported,
  urduVoiceFallback = false,
  ttsVoiceMode = "english",
  ttsVoiceName = "",
  ttsVoiceLang = "",
  onTtsPlay,
  onTtsPause,
  onTtsResume,
  onTtsStop,
  micSupported,
  isListening,
  activeMicTarget,
  onStartVoice,
  onStopVoice,
}: ScreeningResultsViewProps) {
  const t = UI_COPY[language];
  const [chatInput, setChatInput] = useState("");
  const [cityOverride, setCityOverride] = useState(city);
  const [micAlert, setMicAlert] = useState("");
  const [showAllDoctors, setShowAllDoctors] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorRecommendation | null>(null);

  const riskBadge = t.riskBadges[result.riskLevel];

  const riskStyles = {
    1: {
      container: "border-emerald-200 bg-emerald-50/90 text-emerald-950",
      pill: "bg-emerald-600 text-white shadow-[0_12px_26px_-10px_rgba(5,150,105,0.65)]",
      shieldBg: "bg-emerald-600 text-white shadow-[0_14px_28px_-10px_rgba(5,150,105,0.65)] ring-8 ring-emerald-100",
      subBoxBorder: "border-emerald-200/80 bg-emerald-50/60",
      Icon: ShieldCheck,
    },
    2: {
      container: "border-amber-200 bg-amber-50/90 text-amber-950",
      pill: "bg-amber-600 text-white shadow-[0_12px_26px_-10px_rgba(217,119,6,0.6)]",
      shieldBg: "bg-amber-500 text-white shadow-[0_14px_28px_-10px_rgba(217,119,6,0.6)] ring-8 ring-amber-100",
      subBoxBorder: "border-amber-200/80 bg-amber-50/60",
      Icon: AlertTriangle,
    },
    3: {
      container: "border-rose-300 bg-rose-50/95 text-rose-950",
      pill: "bg-rose-600 text-white shadow-[0_14px_30px_-10px_rgba(225,29,72,0.7)]",
      shieldBg: "bg-rose-600 text-white shadow-[0_14px_28px_-10px_rgba(225,29,72,0.6)] ring-8 ring-rose-100",
      subBoxBorder: "border-rose-200/80 bg-rose-50/60",
      Icon: AlertOctagon,
    },
  }[result.riskLevel];

  const RiskIcon = riskStyles.Icon;

  // Fallback suggestion & timeline if older cached data lacks them
  const fallbackSuggestion =
    language === "ur"
      ? result.riskLevel === 3
        ? "براہِ کرم تاخیر نہ کریں اور مستند اورل سرجن یا ای این ٹی اسپیشلسٹ سے تفصیلی معائنہ کروائیں۔ پان، چھالیہ، گٹکا اور تمباکو سے فوری پرہیز کریں۔"
        : result.riskLevel === 2
        ? "منہ کی باقاعدہ صفائی رکھیں، گرم یا تیز مرچ مصالحوں سے پرہیز کریں، اور قریبی ڈینٹسٹ سے جلد معائنہ کروائیں۔"
        : "اپنے منہ اور دانتوں کی باقاعدہ صفائی جاری رکھیں، روزانہ برش کریں اور تمباکو یا چھالیہ سے دور رہیں۔"
      : result.riskLevel === 3
      ? "Avoid delaying care—book an in-person exam with an Oral & Maxillofacial Surgeon or ENT Specialist promptly, and stop any tobacco, paan, or gutka use."
      : result.riskLevel === 2
      ? "Maintain gentle oral hygiene, avoid spicy or irritating foods, and schedule a routine dental evaluation to check healing."
      : "Maintain healthy daily oral hygiene, gentle brushing, balanced hydration, and stay away from tobacco, paan, or chalia.";

  const fallbackNextStep =
    language === "ur"
      ? result.riskLevel === 3
        ? "اگلے ۷ دنوں کے اندر اورل/ای این ٹی اسپیشلسٹ سے معائنہ کروائیں۔"
        : result.riskLevel === 2
        ? "۱ سے ۲ ہفتوں کے اندر ڈینٹسٹ سے چیک اپ کروائیں۔"
        : "اگلے ۶ سے ۱۲ ماہ میں معمول کا ڈینٹل چیک اپ کروانے پر غور کریں۔"
      : result.riskLevel === 3
      ? "Visit an Oral/ENT Specialist within 7 days for an in-person exam."
      : result.riskLevel === 2
      ? "Book a dental checkup within 1–2 weeks if the change persists."
      : "Consider a routine dental checkup in 6–12 months.";

  const suggestionText = result.suggestion?.trim() || fallbackSuggestion;
  const nextStepTimelineText = result.nextStepTimeline?.trim() || fallbackNextStep;

  const fullResultSpeechText = [
    riskBadge.title,
    result.explanation,
    `${t.ourSuggestionLabel}: ${suggestionText}`,
    `${t.nextStepLabel}: ${nextStepTimelineText}`,
    ...result.observations,
    ...result.nextSteps,
  ]
    .filter(Boolean)
    .join(". ");

  const isChatMicActive = isListening && activeMicTarget === "chat-input";

  const visibleDoctors = showAllDoctors ? doctors : doctors.slice(0, 3);
  const canExpandDoctors = doctors.length > 3;

  const targetMapsCity = (cityOverride || city || "Pakistan").trim();
  const cityMapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `dentist oral surgeon hospital ${targetMapsCity} Pakistan`
  )}`;

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    onSendChatMessage(chatInput.trim());
    setChatInput("");
  };

  const handleChatMicToggle = () => {
    setMicAlert("");
    if (!micSupported) {
      setMicAlert(t.micUnsupported);
      return;
    }
    if (isChatMicActive) {
      onStopVoice();
    } else {
      onStartVoice("chat-input", (spokenText) => {
        setChatInput((prev) => (prev ? `${prev} ${spokenText}` : spokenText));
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Two Side-by-Side Glass Cards: Uploaded Image Summary & Enhanced "Your Scan Result" */}
      <section
        id="screening-result"
        aria-labelledby="step3-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Left Card: Uploaded Photo & Specialist Info */}
        <div className="lg:col-span-5 oral-glass-card p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-violet-100">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F0B3D]">
                {t.uploadCardTitle}
              </h2>
              <button
                type="button"
                onClick={onStartNewScreening}
                className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-[#0F0B3D] hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
                <span>{t.newScreeningBtn}</span>
              </button>
            </div>

            {imagePreview && (
              <div className="rounded-2xl border border-violet-200 bg-[#0F0B3D] overflow-hidden">
                <img
                  src={imagePreview}
                  alt={language === "ur" ? "اسکریننگ تصویر" : "Screened oral photo"}
                  className="w-full h-72 object-contain mx-auto"
                />
              </div>
            )}

            <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4 sm:p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#6D4AFF]">
                <Stethoscope className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.specialistTitle}</span>
              </div>
              <p className="text-base font-bold text-[#0F0B3D]">
                {result.specialistRecommended}
              </p>
            </div>
          </div>

          {result.sources.length > 0 && (
            <div className="rounded-2xl border border-violet-100 bg-white/80 p-4 sm:p-5">
              <p className="text-sm font-bold text-[#0F0B3D] mb-2">{t.sourcesTitle}</p>
              <ul className="space-y-1.5 text-sm">
                {result.sources.slice(0, 4).map((src, i) => (
                  <li key={i}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6D4AFF] hover:underline inline-flex items-start gap-1.5 break-words"
                    >
                      <span>{src.title || src.url}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-1" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Card: Enhanced "Your Scan Result" */}
        <div className="lg:col-span-7 oral-glass-card p-6 sm:p-8 flex flex-col gap-5">
          {/* Header with Demo Mode / Live Scan Pill Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-violet-100">
            <h2 id="step3-heading" className="text-xl sm:text-2xl font-bold text-[#0F0B3D]">
              {t.yourScanResultTitle}
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 ${
                result.isSampleFallback || result.isDemoScan
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  result.isSampleFallback || result.isDemoScan ? "bg-amber-500" : "bg-emerald-500"
                }`}
                aria-hidden="true"
              />
              <span>
                {result.isSampleFallback
                  ? t.sampleDemoResultBadge
                  : result.isDemoScan
                  ? t.demoModeBadge
                  : t.liveScanBadge}
              </span>
            </span>
          </div>

          {result.isSampleFallback && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs sm:text-sm font-medium text-amber-950">
              {t.sampleDemoResultNote}
            </div>
          )}

          {/* Prominent Risk Badge Pill (most prominent element on the result card) */}
          <div className={`rounded-[22px] border p-5 sm:p-6 space-y-4 ${riskStyles.container}`}>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-start">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 ${riskStyles.shieldBg}`}
              >
                <RiskIcon className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-base sm:text-lg font-extrabold tracking-tight ${riskStyles.pill}`}
                  >
                    <RiskIcon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{riskBadge.title}</span>
                  </span>
                </div>
                <p className="text-sm sm:text-base font-medium opacity-95">{riskBadge.subtitle}</p>
                {/* Small disclaimer directly under the risk badge */}
                <p className="inline-flex items-start gap-1.5 text-xs sm:text-sm font-medium opacity-85 pt-0.5 text-start">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                  <span>{t.resultCardDisclaimer}</span>
                </p>
              </div>
            </div>

            {result.riskLevel === 3 && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border-2 border-rose-500 bg-rose-600 text-white px-4 py-3.5 shadow-sm"
              >
                <AlertOctagon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm sm:text-base font-bold leading-snug">
                  {t.highRiskAlertText}
                </p>
              </div>
            )}

            <div className="pt-1 flex justify-center sm:justify-start">
              <AudioControls
                id="screening-main-result"
                text={fullResultSpeechText}
                speechTextHi={result.speechTextHi}
                language={language}
                activeId={ttsActiveId}
                status={ttsStatus}
                supported={ttsSupported}
                urduVoiceFallback={urduVoiceFallback}
                voiceMode={ttsVoiceMode}
                voiceName={ttsVoiceName}
                voiceLang={ttsVoiceLang}
                onPlay={onTtsPlay}
                onPause={onTtsPause}
                onResume={onTtsResume}
                onStop={onTtsStop}
              />
            </div>
          </div>

          {result.imageQualityWarning && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/85 px-4 py-3 text-sm text-amber-950">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-1" aria-hidden="true" />
              <span>{result.imageQualityWarning}</span>
            </div>
          )}

          {/* Two Structured Sub-Boxes: Our Suggestion & Next Step */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-violet-200/80 bg-violet-50/55 p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#6D4AFF] font-bold text-sm">
                <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3>{t.ourSuggestionLabel}</h3>
              </div>
              <p dir="auto" className="text-sm text-slate-800 leading-relaxed">
                {suggestionText}
              </p>
            </div>

            <div className={`rounded-2xl border p-4 sm:p-5 space-y-2 ${riskStyles.subBoxBorder}`}>
              <div className="flex items-center gap-2 text-[#0F0B3D] font-bold text-sm">
                <CalendarClock className="w-4 h-4 shrink-0 text-[#6D4AFF]" aria-hidden="true" />
                <h3>{t.nextStepLabel}</h3>
              </div>
              <p dir="auto" className="text-sm font-semibold text-[#0F0B3D] leading-relaxed">
                {nextStepTimelineText}
              </p>
            </div>
          </div>

          {/* Full Explanation */}
          <div className="urdu-prose text-slate-800 text-base leading-relaxed">
            <p dir="auto">{result.explanation}</p>
          </div>

          {/* Observations & Next Steps List */}
          {(result.observations.length > 0 || result.nextSteps.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-violet-100">
              {result.observations.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-[#0F0B3D] mb-2.5">
                    {t.observationsTitle}
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {result.observations.map((obs, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#6D4AFF] font-bold mt-0.5" aria-hidden="true">
                          •
                        </span>
                        <span dir="auto">{obs}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.nextSteps.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-[#0F0B3D] mb-2.5">
                    {t.nextStepsTitle}
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {result.nextSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span dir="auto">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* STEP 4: Enhanced "Recommended Doctors" Card */}
      <section
        id="nearby-doctors"
        aria-labelledby="step4-heading"
        className="oral-glass-card p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-violet-100">
          <div>
            <h2 id="step4-heading" className="text-xl sm:text-2xl font-bold text-[#0F0B3D]">
              {t.recommendedDoctorsTitle}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600">{t.step4Subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onRefreshDoctors(cityOverride);
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                dir="auto"
                value={cityOverride}
                onChange={(e) => setCityOverride(e.target.value)}
                aria-label={t.citySectionTitle}
                className="rounded-full border border-violet-200 bg-white px-4 py-2 text-sm text-[#0F0B3D] focus:border-[#6D4AFF] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/20"
              />
              <button
                type="submit"
                disabled={doctorsLoading}
                className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-semibold text-[#6D4AFF] hover:bg-violet-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${doctorsLoading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>{t.refreshDoctorsBtn}</span>
              </button>
            </form>

            {canExpandDoctors && (
              <button
                type="button"
                onClick={() => setShowAllDoctors((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#6D4AFF]/30 bg-white px-4 py-2 text-sm font-bold text-[#6D4AFF] hover:bg-violet-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{showAllDoctors ? t.showLessBtn : t.viewAllBtn}</span>
              </button>
            )}
          </div>
        </div>

        {doctorsLoading ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-center gap-3 text-slate-700 py-1">
              <Loader2 className="w-5 h-5 animate-spin text-[#6D4AFF]" aria-hidden="true" />
              <span className="text-sm sm:text-base font-medium">{t.loadingDoctors}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" aria-hidden="true">
              {[0, 1, 2].map((skeletonIdx) => (
                <div
                  key={skeletonIdx}
                  className="rounded-[20px] border border-violet-100 bg-white/80 p-5 space-y-4 animate-pulse"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 shrink-0" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-violet-100 rounded-full w-3/4" />
                      <div className="h-3 bg-slate-100 rounded-full w-1/2" />
                    </div>
                  </div>
                  <div className="h-5 bg-slate-100 rounded-full w-2/3" />
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-100 rounded-full w-full" />
                    <div className="h-3 bg-slate-100 rounded-full w-5/6" />
                  </div>
                  <div className="pt-3 border-t border-violet-50 flex gap-2.5">
                    <div className="h-9 bg-violet-100 rounded-full flex-1" />
                    <div className="h-9 bg-slate-200 rounded-full flex-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : doctorsError ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/90 p-5 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <p className="text-sm sm:text-base font-semibold text-amber-950">
                {t.doctorsFallbackNotice}
              </p>
              <p className="text-xs sm:text-sm text-amber-900/80 break-words">{doctorsError}</p>
            </div>
            <a
              href={cityMapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F0B3D] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#1E1666] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]"
            >
              <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
              <span>{t.findDoctorsOnMapsBtn}</span>
              <ExternalLink className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
            </a>
          </div>
        ) : doctorsText ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-[20px] border border-violet-100 bg-white/95 p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(109,74,255,0.28)] space-y-4">
              <div
                dir="auto"
                className="urdu-prose whitespace-pre-line text-sm sm:text-base text-slate-800 leading-relaxed"
              >
                {doctorsText}
              </div>

              {doctorsSources.length > 0 && (
                <div className="pt-4 border-t border-violet-100 space-y-2">
                  <p className="text-sm font-bold text-[#0F0B3D]">{t.sourcesTitle}</p>
                  <ul className="space-y-1.5 text-sm">
                    {doctorsSources.slice(0, 6).map((src, i) => (
                      <li key={i}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#6D4AFF] hover:underline inline-flex items-start gap-1.5 break-words"
                        >
                          <span>{src.title || src.url}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-1" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-violet-100 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={cityMapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F0B3D] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#1E1666] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]"
                >
                  <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
                  <span>{t.findDoctorsOnMapsBtn}</span>
                  <ExternalLink className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
                </a>
                <p className="text-xs sm:text-sm text-slate-500">{t.verifyDetailsNote}</p>
              </div>
            </div>
          </div>
        ) : doctors.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-violet-100 bg-violet-50/40 px-4 py-6 text-center space-y-4">
            <p className="text-sm text-slate-600">{t.noDoctorsFound}</p>
            <a
              href={cityMapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F0B3D] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#1E1666] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]"
            >
              <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
              <span>{t.findDoctorsOnMapsBtn}</span>
              <ExternalLink className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleDoctors.map((doc, idx) => {
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                doc.mapQuery || `${doc.name} ${city}`
              )}`;
              const hasRating = Boolean(doc.rating && doc.rating.trim());
              const areaText = doc.area?.trim() || city;

              return (
                <article
                  key={`${doc.name}-${idx}`}
                  className="flex flex-col justify-between rounded-[20px] border border-violet-100 bg-white/90 p-5 shadow-[0_10px_28px_-18px_rgba(109,74,255,0.3)] hover:border-[#6D4AFF]/35 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6D4AFF]/15 to-[#22D3EE]/20 border border-violet-100 flex items-center justify-center text-[#6D4AFF] shrink-0">
                          <Building2 className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[#0F0B3D] leading-snug">
                            {doc.name}
                          </h3>
                          <p className="text-xs sm:text-sm font-semibold text-[#6D4AFF] mt-0.5">
                            {doc.specialistType}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Rating or Verified Listing + Area */}
                    <div className="flex flex-wrap items-center gap-2">
                      {hasRating ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                          <Star
                            className="w-3.5 h-3.5 fill-amber-400 text-amber-500"
                            aria-hidden="true"
                          />
                          <span dir="ltr">{doc.rating}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-xs font-semibold text-[#6D4AFF]">
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.verifiedListingLabel}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        <MapPin className="w-3 h-3 text-slate-500" aria-hidden="true" />
                        <span dir="auto" className="truncate max-w-[160px]">
                          {areaText}
                        </span>
                      </span>
                    </div>

                    <p dir="auto" className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                      {doc.address || doc.reason}
                    </p>
                  </div>

                  {/* Action Buttons: View Details & View on Google Maps */}
                  <div className="mt-5 pt-4 border-t border-violet-100 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedDoctor(doc)}
                        className="flex-1 min-w-[115px] inline-flex items-center justify-center rounded-full border border-violet-200 bg-violet-50/70 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#0F0B3D] hover:bg-violet-100 hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]"
                      >
                        {t.viewDetailsBtn}
                      </button>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F0B3D] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1E1666] hover:-translate-y-0.5 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]"
                      >
                        <span>{t.getDirectionsBtn}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#22D3EE]" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-500 text-center">
                      {t.verifyDetailsNote}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* STEP 5: Follow-Up Reminder Card (with Toggle Switch) & Interactive AI Chat */}
      <section
        id="followup-chat"
        aria-labelledby="chat-heading"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start"
      >
        <FollowUpReminderCard
          id="reminder-section"
          language={language}
          reminder={reminder}
          onSetReminder={onSetReminder}
          onToggleReminder={onToggleReminder}
          onClearReminder={onClearReminder}
          onDownloadIcs={onDownloadIcs}
        />

        {/* Interactive Follow-Up Chat */}
        <div id="chat-section" className="oral-glass-card p-6 sm:p-8 flex flex-col">
          <div className="flex items-start gap-3.5 pb-4 border-b border-violet-100">
            <div className="rounded-2xl bg-gradient-to-br from-[#6D4AFF]/15 to-[#22D3EE]/20 border border-violet-200/80 p-3 text-[#6D4AFF] shrink-0">
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="chat-heading" className="text-lg sm:text-xl font-bold text-[#0F0B3D]">
                {t.chatTitle}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{t.chatSubtitle}</p>
            </div>
          </div>

          {/* Chat Thread */}
          <div className="mt-4 space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {chatMessages.length === 0 ? (
              <div className="rounded-2xl border border-violet-100 bg-violet-50/45 p-4 space-y-3">
                <p className="text-sm font-semibold text-[#0F0B3D]">{t.chatEmptyHint}</p>
                <div className="flex flex-col gap-2">
                  {t.quickPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onSendChatMessage(prompt)}
                      className="text-start rounded-2xl border border-violet-200 bg-white px-4 py-2.5 text-sm text-[#0F0B3D] hover:border-[#6D4AFF] hover:bg-violet-50/50 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm sm:text-base ${
                      msg.role === "user"
                        ? "bg-gradient-to-r from-[#0F0B3D] to-[#261B70] text-white"
                        : "border border-violet-100 bg-white text-slate-800 urdu-prose shadow-sm"
                    }`}
                  >
                    <p dir="auto" className="whitespace-pre-line">
                      {msg.text}
                    </p>
                  </div>

                  {msg.role === "assistant" && (
                    <div className="mt-2">
                      <AudioControls
                        id={`chat-msg-${msg.id}`}
                        text={msg.text}
                        speechTextHi={msg.speechTextHi}
                        language={language}
                        activeId={ttsActiveId}
                        status={ttsStatus}
                        supported={ttsSupported}
                        urduVoiceFallback={urduVoiceFallback}
                        voiceMode={ttsVoiceMode}
                        voiceName={ttsVoiceName}
                        voiceLang={ttsVoiceLang}
                        onPlay={onTtsPlay}
                        onPause={onTtsPause}
                        onResume={onTtsResume}
                        onStop={onTtsStop}
                        compact
                      />
                    </div>
                  )}
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex items-center gap-2 text-sm text-slate-600 py-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#6D4AFF]" aria-hidden="true" />
                <span>{language === "ur" ? "جواب تیار کیا جا رہا ہے..." : "Thinking..."}</span>
              </div>
            )}
          </div>

          {(chatError || micAlert) && (
            <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs sm:text-sm text-rose-900">
              {chatError || micAlert}
            </div>
          )}

          {isChatMicActive && (
            <p className="mt-3 text-xs font-semibold text-rose-700">{t.listeningNow}</p>
          )}

          {/* Chat Input Form */}
          <form
            onSubmit={handleChatSubmit}
            className="mt-4 pt-4 border-t border-violet-100 flex flex-wrap sm:flex-nowrap items-center gap-2"
          >
            <input
              type="text"
              dir="auto"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={t.chatPlaceholder}
              disabled={chatLoading}
              className="flex-1 min-w-0 rounded-full border border-violet-200 bg-white px-4 py-2.5 text-sm sm:text-base text-[#0F0B3D] placeholder:text-slate-400 focus:border-[#6D4AFF] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/20"
            />
            <button
              type="button"
              onClick={handleChatMicToggle}
              title={isChatMicActive ? t.micStopTitle : t.micStartTitle}
              aria-label={isChatMicActive ? t.micStopTitle : t.micStartTitle}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer ${
                isChatMicActive
                  ? "border-rose-600 bg-rose-600 text-white"
                  : "border-violet-200 bg-violet-50 text-[#6D4AFF] hover:bg-violet-100"
              }`}
            >
              {isChatMicActive ? (
                <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isChatMicActive ? t.micStopLabel : t.micSpeakLabel}</span>
            </button>
            <button
              type="submit"
              disabled={!chatInput.trim() || chatLoading}
              className="inline-flex items-center gap-2 rounded-full bg-[#0F0B3D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E1666] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
              <span>{t.sendBtn}</span>
            </button>
          </form>
        </div>
      </section>

      {/* Doctor Details Modal */}
      <DoctorDetailsModal
        doctor={selectedDoctor}
        city={city}
        language={language}
        onClose={() => setSelectedDoctor(null)}
      />
    </div>
  );
}

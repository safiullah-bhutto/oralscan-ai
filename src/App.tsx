import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bell,
  Building2,
  CheckCircle2,
  Home,
  Loader2,
  Lock,
  MessageSquare,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import {
  ChatMessage,
  CitationSource,
  DoctorRecommendation,
  FollowUpReminder,
  Language,
  ReminderTimeframeDays,
  ScreeningAnswers,
  ScreeningResult,
} from "./types";
import { DISCLAIMER_EN, DISCLAIMER_UR, UI_COPY } from "./i18n/translations";
import { useSpeechSynthesis } from "./hooks/useSpeechSynthesis";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { StepPhotoLocation } from "./components/StepPhotoLocation";
import { StepSymptoms } from "./components/StepSymptoms";
import { ScreeningResultsView } from "./components/ScreeningResultsView";
import { OralScanLogo } from "./components/OralScanLogo";
import { HeroIllustration, ResultShieldIllustration } from "./components/HeroIllustration";
import { HowItWorksCard } from "./components/HowItWorksCard";
import {
  buildSampleDemoResult,
  buildSampleDoctorsForCity,
  isQuotaOrRateLimitError,
} from "./utils/demoFallback";

const REMINDER_STORAGE_KEY = "oralscan_followup_reminder_v1";

type NavId = "home" | "scan" | "doctors" | "chat" | "reminder";

function loadSavedReminder(): FollowUpReminder | null {
  try {
    const raw = localStorage.getItem(REMINDER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FollowUpReminder>;
    if (!parsed.dueAt || !parsed.days) return null;
    return {
      days: (parsed.days === 7 || parsed.days === 14 || parsed.days === 180
        ? parsed.days
        : 7) as ReminderTimeframeDays,
      enabled: parsed.enabled !== false,
      createdAt: parsed.createdAt || new Date().toISOString(),
      dueAt: parsed.dueAt,
      city: parsed.city || "Hyderabad, Sindh",
      riskLevel: parsed.riskLevel || 1,
    };
  } catch {
    return null;
  }
}

function formatTimeframeLabel(days: ReminderTimeframeDays): string {
  if (days === 180) return "6 months";
  return `${days} days`;
}

function downloadReminderIcs(reminder: FollowUpReminder) {
  const due = new Date(reminder.dueAt);
  const pad = (n: number) => String(n).padStart(2, "0");
  const formatIcsDate = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T090000Z`;

  const startStr = formatIcsDate(due);
  const endDate = new Date(due.getTime() + 30 * 60 * 1000);
  const endStr = `${endDate.getUTCFullYear()}${pad(endDate.getUTCMonth() + 1)}${pad(
    endDate.getUTCDate()
  )}T093000Z`;

  const timeframeLabel = formatTimeframeLabel(reminder.days);

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//OralScan AI//Oral Screening Follow-Up//EN",
    "BEGIN:VEVENT",
    `UID:oralscan-${Date.now()}@oralscan.local`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    "SUMMARY:OralScan AI Follow-Up Check / ڈاکٹر سے معائنہ",
    `DESCRIPTION:Follow-up reminder (${timeframeLabel}) for oral health check in ${reminder.city}. Please consult a qualified dentist or oral specialist if symptoms persist.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `OralScan-FollowUp-${reminder.days}days.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [language, setLanguage] = useState<Language>("ur");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [activeNav, setActiveNav] = useState<NavId>("home");

  // Step 1 state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("image/jpeg");
  const [isDemoImage, setIsDemoImage] = useState<boolean>(false);
  const [city, setCity] = useState<string>("Hyderabad, Sindh");

  // Step 2 state
  const [answers, setAnswers] = useState<ScreeningAnswers>({
    duration: "",
    painOrDifficulty: "",
    tobaccoUse: "",
  });

  // Step 3 & 4 state
  const [isScreening, setIsScreening] = useState(false);
  const [screeningError, setScreeningError] = useState("");
  const [result, setResult] = useState<ScreeningResult | null>(null);

  const [doctors, setDoctors] = useState<DoctorRecommendation[]>([]);
  const [doctorsText, setDoctorsText] = useState("");
  const [doctorsSources, setDoctorsSources] = useState<CitationSource[]>([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [doctorsError, setDoctorsError] = useState("");

  // Step 5 state
  const [reminder, setReminder] = useState<FollowUpReminder | null>(() => loadSavedReminder());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const screeningInFlightRef = useRef(false);

  const tts = useSpeechSynthesis(language);
  const mic = useSpeechRecognition(language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
    tts.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const t = UI_COPY[language];

  const persistReminder = (next: FollowUpReminder | null) => {
    setReminder(next);
    try {
      if (next) {
        localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(REMINDER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const fetchNearbyDoctors = async (
    targetCity: string,
    riskLevel: 1 | 2 | 3,
    specialistRecommended: string,
    lang: Language,
    allowSampleFallback = false
  ) => {
    setDoctorsLoading(true);
    setDoctorsError("");
    setDoctorsText("");
    setDoctorsSources([]);
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: targetCity,
          riskLevel,
          specialistRecommended,
          language: lang,
        }),
      });
      const rawText = await res.text();
      let data: {
        doctors?: DoctorRecommendation[];
        doctorsText?: string;
        sources?: CitationSource[];
        error?: string;
        apiError?: unknown;
      } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as typeof data) : {};
      } catch {
        // Keep rawText for logging
      }
      if (!res.ok) {
        console.error("[/api/doctors] Full API error response:", {
          status: res.status,
          statusText: res.statusText,
          body: rawText,
          parsed: data,
        });
        throw new Error(data.error || `Doctor lookup failed (HTTP ${res.status}).`);
      }
      setDoctors(data.doctors ?? []);
      setDoctorsText(data.doctorsText ?? "");
      setDoctorsSources(data.sources ?? []);
    } catch (err) {
      console.error("[/api/doctors] Request failed:", err);
      if (allowSampleFallback) {
        setDoctors(buildSampleDoctorsForCity(lang, targetCity));
        setDoctorsText("");
        setDoctorsSources([]);
        setDoctorsError("");
      } else {
        setDoctorsError(err instanceof Error ? err.message : "Could not load nearby clinics.");
      }
    } finally {
      setDoctorsLoading(false);
    }
  };

  const showSampleDemoFallback = () => {
    const demoResult = buildSampleDemoResult(language, city);
    const demoDoctors = buildSampleDoctorsForCity(language, city);
    setResult(demoResult);
    setDoctors(demoDoctors);
    setDoctorsText("");
    setDoctorsSources([]);
    setDoctorsError("");
    setDoctorsLoading(false);
    setScreeningError("");
    setIsScreening(false);
    screeningInFlightRef.current = false;
    setStep(3);
    setActiveNav("scan");
    setChatMessages([]);
    setChatError("");
    requestAnimationFrame(() => {
      document.getElementById("screening-result")?.scrollIntoView({ behavior: "smooth" });
    });
  };

  const handleRunScreening = async () => {
    if (!imagePreview || screeningInFlightRef.current) return;
    screeningInFlightRef.current = true;
    setIsScreening(true);
    setScreeningError("");
    tts.stop();

    try {
      const res = await fetch("/api/screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imagePreview,
          mimeType: imageMimeType,
          city,
          language,
          answers,
        }),
      });
      const rawText = await res.text();
      let data: (ScreeningResult & { error?: string; apiError?: unknown }) | null = null;
      try {
        data = rawText
          ? (JSON.parse(rawText) as ScreeningResult & { error?: string; apiError?: unknown })
          : null;
      } catch {
        // Keep rawText for logging
      }

      if (!res.ok || !data) {
        console.error("[/api/screen] Full API error response:", {
          status: res.status,
          statusText: res.statusText,
          body: rawText,
          parsed: data,
        });
        const message = data?.error || `Screening analysis failed (HTTP ${res.status}).`;
        const err = new Error(message) as Error & { status?: number };
        err.status = res.status;
        throw err;
      }

      const enrichedResult: ScreeningResult = {
        ...data,
        isDemoScan: isDemoImage,
        isSampleFallback: false,
      };

      setResult(enrichedResult);
      setDoctors([]);
      setDoctorsText("");
      setDoctorsSources([]);
      setDoctorsError("");
      setStep(3);
      setActiveNav("scan");
      setChatMessages([]);
      setChatError("");
      setIsScreening(false);
      screeningInFlightRef.current = false;

      requestAnimationFrame(() => {
        document.getElementById("screening-result")?.scrollIntoView({ behavior: "smooth" });
      });

      // Second call runs ONLY after the first (/api/screen) succeeds
      void fetchNearbyDoctors(
        city,
        enrichedResult.riskLevel,
        enrichedResult.specialistRecommended,
        language,
        isDemoImage
      );
    } catch (err) {
      console.error("[/api/screen] Request failed:", err);
      const typedErr = err as Error & { status?: number };
      const status = typedErr?.status ?? 0;
      const errMsg = typedErr?.message || "An error occurred during screening.";
      const isQuotaError = isQuotaOrRateLimitError(status, errMsg);

      // For built-in Try Sample Image, show pre-written Sample demo result if live AI fails
      if (isDemoImage) {
        showSampleDemoFallback();
        return;
      }

      setScreeningError(
        isQuotaError ? UI_COPY[language].quotaErrorFriendly : UI_COPY[language].genericScreenErrorFriendly
      );
      setIsScreening(false);
      screeningInFlightRef.current = false;
    }
  };

  const handleSetReminder = (days: ReminderTimeframeDays) => {
    const now = new Date();
    const due = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const nextReminder: FollowUpReminder = {
      days,
      enabled: true,
      createdAt: now.toISOString(),
      dueAt: due.toISOString(),
      city,
      riskLevel: result?.riskLevel ?? 1,
    };
    persistReminder(nextReminder);
  };

  const handleToggleReminder = (enabled: boolean) => {
    if (!enabled) {
      if (reminder) {
        persistReminder({ ...reminder, enabled: false });
      }
      return;
    }
    const days: ReminderTimeframeDays = reminder?.days ?? 7;
    handleSetReminder(days);
  };

  const handleClearReminder = () => {
    persistReminder(null);
  };

  const handleSendChatMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `${Date.now()}-u`,
      role: "user",
      text,
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setChatLoading(true);
    setChatError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          newMessage: text,
          language,
          screeningContext: {
            city,
            riskLevel: result?.riskLevel,
            explanation: result?.explanation,
            answers,
          },
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        speechTextHi?: string;
        sources?: { url: string; title?: string }[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message.");
      }

      const assistantMsg: ChatMessage = {
        id: `${Date.now()}-a`,
        role: "assistant",
        text: data.reply || "",
        speechTextHi: data.speechTextHi || "",
        sources: data.sources,
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : "Could not get a response.");
    } finally {
      setChatLoading(false);
    }
  };

  const handleStartNewScreening = () => {
    tts.stop();
    mic.stopListening();
    setStep(1);
    setActiveNav("scan");
    setResult(null);
    setDoctors([]);
    setDoctorsText("");
    setDoctorsSources([]);
    setDoctorsError("");
    setChatMessages([]);
    setChatError("");
    setScreeningError("");
    requestAnimationFrame(() => {
      document.getElementById("workspace-section")?.scrollIntoView({ behavior: "smooth" });
    });
  };

  const isStep1Complete = Boolean(imagePreview) && Boolean(city.trim());
  const isResultsReady = Boolean(result);

  const handleStepperSelect = (stepNum: number) => {
    if (stepNum === 1) {
      setStep(1);
      setActiveNav("scan");
      requestAnimationFrame(() => {
        document.getElementById("workspace-section")?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    if (stepNum === 2 && isStep1Complete) {
      setStep(2);
      setActiveNav("scan");
      requestAnimationFrame(() => {
        document.getElementById("workspace-section")?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    if (stepNum >= 3 && isResultsReady) {
      setStep(3);
      setActiveNav(stepNum === 4 ? "doctors" : stepNum === 5 ? "chat" : "scan");
      const targetId =
        stepNum === 3
          ? "screening-result"
          : stepNum === 4
          ? "nearby-doctors"
          : "followup-chat";
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      });
    }
  };

  const isNavUnlocked = (navId: NavId): boolean => {
    if (navId === "home" || navId === "scan") return true;
    if (navId === "doctors" || navId === "chat") return isResultsReady;
    if (navId === "reminder") return isResultsReady || Boolean(reminder?.enabled);
    return false;
  };

  const handleSidebarNav = (navId: NavId) => {
    if (!isNavUnlocked(navId)) return;
    setActiveNav(navId);

    if (navId === "home") {
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return;
    }
    if (navId === "scan") {
      requestAnimationFrame(() => {
        const targetId = result ? "screening-result" : "workspace-section";
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    if (navId === "doctors") {
      setStep(3);
      requestAnimationFrame(() => {
        document.getElementById("nearby-doctors")?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    if (navId === "chat") {
      setStep(3);
      requestAnimationFrame(() => {
        document.getElementById("chat-section")?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    if (navId === "reminder") {
      if (result) {
        setStep(3);
        requestAnimationFrame(() => {
          document.getElementById("reminder-section")?.scrollIntoView({ behavior: "smooth" });
        });
      } else {
        requestAnimationFrame(() => {
          document.getElementById("reminder-top-banner")?.scrollIntoView({ behavior: "smooth" });
        });
      }
    }
  };

  const handleHeroStartClick = () => {
    setActiveNav("scan");
    if (result) {
      handleStartNewScreening();
      return;
    }
    setStep(1);
    requestAnimationFrame(() => {
      document.getElementById("workspace-section")?.scrollIntoView({ behavior: "smooth" });
    });
  };

  const handleHeroHowItWorksClick = () => {
    requestAnimationFrame(() => {
      document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
    });
  };

  const handleHowItWorksClick = (stepIdx: number) => {
    if (stepIdx <= 1) {
      setActiveNav("scan");
      setStep(1);
      requestAnimationFrame(() => {
        document.getElementById("workspace-section")?.scrollIntoView({ behavior: "smooth" });
      });
    } else if (stepIdx === 2) {
      if (isStep1Complete) {
        setActiveNav("scan");
        setStep(2);
      } else {
        setActiveNav("scan");
        setStep(1);
      }
      requestAnimationFrame(() => {
        document.getElementById("workspace-section")?.scrollIntoView({ behavior: "smooth" });
      });
    } else if (stepIdx === 3 && isResultsReady) {
      setActiveNav("scan");
      setStep(3);
      requestAnimationFrame(() => {
        document.getElementById("screening-result")?.scrollIntoView({ behavior: "smooth" });
      });
    } else if (stepIdx === 4 && isResultsReady) {
      handleSidebarNav("doctors");
    } else {
      document.getElementById("workspace-section")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navItems: Array<{ id: NavId; label: string; Icon: typeof Home }> = [
    { id: "home", label: t.navHome, Icon: Home },
    { id: "scan", label: t.navScan, Icon: ScanLine },
    { id: "doctors", label: t.navDoctors, Icon: Building2 },
    { id: "chat", label: t.navChat, Icon: MessageSquare },
    { id: "reminder", label: t.navReminder, Icon: Bell },
  ];

  const featureIcons = [Sparkles, ShieldCheck, Stethoscope];

  return (
    <div className="min-h-screen flex bg-transparent text-[#0F0B3D] relative overflow-x-clip">
      {/* Desktop Dark Navy Sidebar (LEFT in LTR, RIGHT in RTL) */}
      <aside
        aria-label={language === "ur" ? "مرکزی مینیو" : "Primary navigation"}
        className="hidden lg:flex w-[264px] shrink-0 flex-col justify-between oral-sidebar-bg text-white sticky top-0 h-screen p-6 overflow-hidden z-20"
      >
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#6D4AFF]/25 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-20 w-60 h-60 rounded-full bg-[#22D3EE]/18 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 space-y-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSidebarNav("home");
            }}
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] rounded-2xl"
          >
            <OralScanLogo language={language} variant="dark" size="lg" />
          </a>

          <nav className="space-y-2">
            {navItems.map(({ id, label, Icon }) => {
              const unlocked = isNavUnlocked(id);
              const isActive = activeNav === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={!unlocked}
                  title={!unlocked ? t.navLockedHint : undefined}
                  onClick={() => handleSidebarNav(id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-full text-sm sm:text-base font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${
                    isActive
                      ? "oral-pill-active text-white cursor-pointer"
                      : unlocked
                      ? "text-slate-200 hover:text-white hover:bg-white/10 cursor-pointer"
                      : "text-slate-400/70 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isActive
                          ? "text-[#22D3EE]"
                          : unlocked
                          ? "text-slate-300"
                          : "text-slate-500"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap">{label}</span>
                  </span>
                  {!unlocked && (
                    <Lock className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/10 space-y-1">
          <p
            className={`font-semibold text-[#22D3EE]/95 leading-relaxed ${
              language === "ur"
                ? "font-urdu text-sm"
                : "font-english text-[11px] tracking-[0.16em] uppercase"
            }`}
          >
            {t.sidebarTaglineTop}
            <br />
            {t.sidebarTaglineBottom}
          </p>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 min-w-0 flex flex-col relative pb-24 lg:pb-0">
        {/* Subtle decorative background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 end-0 w-[600px] h-[480px] overflow-hidden -z-10"
        >
          <div className="absolute -top-28 -end-24 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-[#6D4AFF]/20 via-[#8B5CF6]/15 to-[#22D3EE]/20 blur-3xl" />
          <div className="absolute top-20 end-28 w-[260px] h-[260px] rounded-full bg-gradient-to-tr from-[#22D3EE]/18 via-blue-400/12 to-transparent blur-2xl" />
        </div>

        {/* Top Compact Single-Line Medical Disclaimer Strip (non-sticky, slightly larger text) */}
        <div
          role="note"
          className="bg-amber-50/95 border-b border-amber-200 text-amber-950 px-4 sm:px-6 lg:px-8 py-2"
        >
          <div className="max-w-[1280px] mx-auto flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            {language === "ur" ? (
              <p
                dir="rtl"
                className="font-urdu text-[15px] sm:text-base font-medium text-amber-950 leading-[2.05] text-right flex-1"
              >
                {DISCLAIMER_UR}
              </p>
            ) : (
              <p
                dir="ltr"
                className="font-english text-[13px] sm:text-sm font-medium text-amber-900 leading-snug text-left flex-1"
              >
                {DISCLAIMER_EN}
              </p>
            )}
          </div>
        </div>

        {/* Top Utility Header */}
        <header id="top" className="px-4 sm:px-6 lg:px-8 pt-3.5 pb-1">
          <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="lg:hidden">
                <OralScanLogo language={language} variant="light" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Prominent Language Toggle */}
              <div
                role="group"
                aria-label={language === "ur" ? "زبان تبدیل کریں" : "Language toggle"}
                className="inline-flex items-center rounded-full border border-violet-200/90 bg-white/95 backdrop-blur-md p-1 shadow-[0_8px_22px_-12px_rgba(109,74,255,0.3)] shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setLanguage("ur")}
                  aria-pressed={language === "ur"}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] ${
                    language === "ur"
                      ? "bg-[#0F0B3D] text-white shadow-sm"
                      : "text-slate-700 hover:text-[#0F0B3D]"
                  }`}
                >
                  اردو
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  aria-pressed={language === "en"}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] ${
                    language === "en"
                      ? "bg-[#0F0B3D] text-white shadow-sm"
                      : "text-slate-700 hover:text-[#0F0B3D]"
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Scrollable Container */}
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-5">
          {/* Active Saved Follow-Up Reminder Banner */}
          {reminder && reminder.enabled && step !== 3 && (
            <div
              id="reminder-top-banner"
              className="rounded-2xl border border-violet-200 bg-white/95 backdrop-blur-md px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-[0_8px_22px_-16px_rgba(109,74,255,0.35)]"
            >
              <div className="flex items-center gap-2.5 text-sm sm:text-base text-[#0F0B3D]">
                <Bell className="w-4 h-4 text-[#6D4AFF] shrink-0" aria-hidden="true" />
                <span>
                  {language === "ur"
                    ? `یاددہانی: آپ کا ${
                        reminder.days === 180 ? "۶ ماہ" : `${reminder.days} دن`
                      } کا فالو اپ ریمائنڈر (${new Date(reminder.dueAt).toLocaleDateString(
                        "ur-PK"
                      )}) محفوظ ہے۔`
                    : `Reminder: Your ${formatTimeframeLabel(
                        reminder.days
                      )} follow-up check is scheduled for ${new Date(
                        reminder.dueAt
                      ).toLocaleDateString("en-PK")}.`}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearReminder}
                className="text-sm font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
              >
                {t.clearReminderBtn}
              </button>
            </div>
          )}

          {/* Compact Hero Banner (reduced ~25% height so Upload Card is visible on 1080p first load) */}
          <section className="rounded-[24px] overflow-hidden bg-gradient-to-br from-[#0F0B3D] via-[#1C1463] to-[#4C2EC7] text-white p-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5 shadow-[0_20px_50px_-22px_rgba(15,11,61,0.52)] relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -end-16 w-64 h-64 rounded-full bg-[#22D3EE]/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -start-14 w-64 h-64 rounded-full bg-[#8B5CF6]/28 blur-3xl"
            />

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
                  <div className="lg:col-span-8 space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#22D3EE] bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3.5 py-1">
                      <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t.heroBadge}</span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white text-balance leading-tight">
                      {t.heroTitle}
                    </h1>

                    <p className="text-sm sm:text-base text-violet-100/95 max-w-2xl leading-relaxed">
                      {t.heroSubtitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleHeroStartClick}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm sm:text-base font-bold text-[#0F0B3D] hover:bg-violet-50 hover:-translate-y-0.5 shadow-[0_12px_26px_-10px_rgba(0,0,0,0.4)] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
                      >
                        <ScanLine className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
                        <span>{t.heroStartCta}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleHeroHowItWorksClick}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-2.5 text-sm sm:text-base font-semibold text-white hover:bg-white/20 hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
                      >
                        <span>{t.heroHowItWorksCta}</span>
                      </button>
                    </div>
                  </div>

                  {/* Illustration stacked cleanly below on mobile/tablet, side on desktop */}
                  <div className="lg:col-span-4 flex justify-center">
                    <HeroIllustration />
                  </div>
                </div>
              </section>

              {/* Compact 5-Step How It Works Strip */}
              <HowItWorksCard language={language} onStepClick={handleHowItWorksClick} />

              {/* Clean Numbered Stepper (1-5): Purple Gradient Active, Green Check Completed, Grey Lock */}
              <ol
                aria-label={language === "ur" ? "اسکریننگ کے مراحل" : "Screening steps"}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3"
              >
                {t.stepLabels.map((label, index) => {
                  const stepNum = index + 1;
                  const isUnlocked =
                    stepNum === 1 ||
                    (stepNum === 2 && isStep1Complete) ||
                    (stepNum >= 3 && isResultsReady);
                  const isComplete =
                    (stepNum === 1 && step > 1 && isStep1Complete) ||
                    (stepNum === 2 && step > 2 && isResultsReady) ||
                    (stepNum >= 3 && isResultsReady && step === 3 && stepNum === 3);
                  const isActive =
                    (stepNum === 1 && step === 1) ||
                    (stepNum === 2 && step === 2) ||
                    (stepNum === 3 && step === 3 && activeNav !== "doctors" && activeNav !== "chat" && activeNav !== "reminder") ||
                    (stepNum === 4 && step === 3 && activeNav === "doctors") ||
                    (stepNum === 5 && step === 3 && (activeNav === "chat" || activeNav === "reminder"));

                  return (
                    <li key={label} className="flex">
                      <button
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => handleStepperSelect(stepNum)}
                        className={`w-full min-h-[54px] rounded-full border px-4 py-2.5 text-sm font-semibold transition-all flex items-center justify-between gap-2 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] ${
                          isActive
                            ? "border-[#6D4AFF] bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-white shadow-[0_12px_24px_-10px_rgba(109,74,255,0.6)] cursor-pointer"
                            : isComplete
                            ? "border-emerald-300 bg-emerald-50/90 text-emerald-950 hover:border-emerald-400 cursor-pointer shadow-sm"
                            : isUnlocked
                            ? "border-violet-200 bg-white/95 text-[#0F0B3D] hover:bg-violet-50 cursor-pointer"
                            : "border-slate-200 bg-slate-100/90 text-slate-500 cursor-not-allowed opacity-85"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold tabular-nums shrink-0 ${
                              isActive
                                ? "bg-white text-[#6D4AFF]"
                                : isComplete
                                ? "bg-emerald-600 text-white"
                                : isUnlocked
                                ? "bg-violet-100 text-[#0F0B3D]"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {isComplete && !isActive ? (
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              stepNum
                            )}
                          </span>
                          <span className="block leading-snug">{label}</span>
                        </span>
                        {!isUnlocked && (
                          <Lock className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* Main Screening Workspace */}
              <div id="workspace-section" className="scroll-mt-6">
                {step === 1 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                    <StepPhotoLocation
                      language={language}
                      imagePreview={imagePreview}
                      city={city}
                      onImageSelected={(dataUrl, mimeType, isSample = false) => {
                        setImagePreview(dataUrl);
                        setImageMimeType(mimeType);
                        setIsDemoImage(Boolean(isSample));
                      }}
                      onImageRemoved={() => {
                        setImagePreview(null);
                        setIsDemoImage(false);
                      }}
                      onCityChange={setCity}
                      onNext={() => {
                        setStep(2);
                        setActiveNav("scan");
                        requestAnimationFrame(() => {
                          document
                            .getElementById("workspace-section")
                            ?.scrollIntoView({ behavior: "smooth" });
                        });
                      }}
                      speechSupported={mic.supported}
                      isListening={mic.isListening}
                      activeMicTarget={mic.activeTarget}
                      onStartVoice={mic.startListening}
                      onStopVoice={mic.stopListening}
                    />

                    <aside className="oral-glass-card p-6 sm:p-8 flex flex-col justify-between">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-violet-100">
                        <h2 className="text-xl sm:text-2xl font-bold text-[#0F0B3D]">
                          {t.yourScanResultTitle}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                            isStep1Complete
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-violet-50 border-violet-200 text-[#6D4AFF]"
                          }`}
                        >
                          {isStep1Complete ? (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-600"
                              aria-hidden="true"
                            />
                          ) : (
                            <Sparkles
                              className="w-3.5 h-3.5 text-[#6D4AFF]"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {isStep1Complete ? t.analysisReadyChip : t.awaitingPhotoChip}
                          </span>
                        </span>
                      </div>

                      <div className="flex-1 flex flex-col items-center justify-center text-center py-8 space-y-4">
                        <ResultShieldIllustration />
                        <div className="max-w-sm space-y-2">
                          <h3 className="text-lg sm:text-xl font-bold text-[#0F0B3D]">
                            {t.emptyResultTitle}
                          </h3>
                          <p className="text-sm sm:text-base text-slate-600">
                            {t.emptyResultSubtitle}
                          </p>
                        </div>
                      </div>

                      <div className="pt-5 border-t border-violet-100 grid grid-cols-3 gap-2.5 text-center">
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 px-2.5 py-2.5">
                          <p className="text-xs font-bold text-emerald-800">
                            {language === "ur" ? "کم خطرہ" : "Low Risk"}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-amber-200 bg-amber-50/75 px-2.5 py-2.5">
                          <p className="text-xs font-bold text-amber-800">
                            {language === "ur" ? "درمیانہ خطرہ" : "Moderate"}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 px-2.5 py-2.5">
                          <p className="text-xs font-bold text-rose-800">
                            {language === "ur" ? "زیادہ خطرہ" : "High Risk"}
                          </p>
                        </div>
                      </div>
                    </aside>
                  </div>
                )}

                {step === 2 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                    <StepSymptoms
                      language={language}
                      answers={answers}
                      isSubmitting={isScreening}
                      submitError={screeningError}
                      onChange={setAnswers}
                      onBack={() => {
                        setStep(1);
                        requestAnimationFrame(() => {
                          document
                            .getElementById("workspace-section")
                            ?.scrollIntoView({ behavior: "smooth" });
                        });
                      }}
                      onSubmit={handleRunScreening}
                      onRetry={handleRunScreening}
                    />

                    <aside className="oral-glass-card p-6 sm:p-8 flex flex-col justify-between gap-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-violet-100">
                        <h2 className="text-xl sm:text-2xl font-bold text-[#0F0B3D]">
                          {t.yourScanResultTitle}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                            isDemoImage
                              ? "bg-amber-50 border-amber-200 text-amber-800"
                              : "bg-emerald-50 border-emerald-200 text-emerald-800"
                          }`}
                        >
                          <span>{isDemoImage ? t.demoModeBadge : t.liveScanBadge}</span>
                        </span>
                      </div>

                      {/* Image Preview with Animated Scanning Line while Gemini analyzes */}
                      {imagePreview && (
                        <div className="relative rounded-2xl border border-violet-200 bg-[#0F0B3D] overflow-hidden">
                          <img
                            src={imagePreview}
                            alt={language === "ur" ? "اسکریننگ تصویر" : "Selected oral photo"}
                            className={`w-full h-60 object-contain mx-auto transition-opacity ${
                              isScreening ? "opacity-80" : "opacity-100"
                            }`}
                          />
                          {isScreening && (
                            <>
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-b from-[#6D4AFF]/20 via-transparent to-[#22D3EE]/25 pointer-events-none"
                              />
                              <div
                                aria-hidden="true"
                                className="animate-scan-line absolute inset-x-3 h-1 rounded-full bg-gradient-to-r from-transparent via-[#22D3EE] to-transparent shadow-[0_0_18px_4px_rgba(34,211,238,0.85)] pointer-events-none"
                              />
                            </>
                          )}
                        </div>
                      )}

                      <div className="flex-1 flex flex-col items-center justify-center text-center py-3 space-y-4">
                        {isScreening ? (
                          <div className="w-full space-y-4">
                            <div className="flex flex-col items-center gap-2">
                              <div className="inline-flex items-center gap-2.5 rounded-full bg-violet-100 px-5 py-2 text-[#0F0B3D]">
                                <Loader2
                                  className="w-5 h-5 text-[#6D4AFF] animate-spin"
                                  aria-hidden="true"
                                />
                                <span className="text-sm sm:text-base font-bold">
                                  {t.analyzingPhotoShort}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-600 max-w-sm">
                                {t.analyzingSubtitle}
                              </p>
                            </div>
                            {/* Subtle skeleton lines for upcoming result */}
                            <div className="space-y-2.5 text-start animate-pulse" aria-hidden="true">
                              <div className="h-4 bg-violet-100 rounded-full w-2/3 mx-auto" />
                              <div className="h-3 bg-slate-200/80 rounded-full w-full" />
                              <div className="h-3 bg-slate-200/80 rounded-full w-5/6" />
                            </div>
                          </div>
                        ) : (
                          <>
                            <ResultShieldIllustration />
                            <p
                              dir="auto"
                              className="text-sm sm:text-base font-medium text-slate-700 max-w-sm"
                            >
                              {language === "ur"
                                ? `شہر: ${city} — تینوں سوالات مکمل کر کے "اسکریننگ شروع کریں" دبائیں۔`
                                : `City: ${city} — Complete all 3 questions and click "Run Oral Screening".`}
                            </p>
                          </>
                        )}
                      </div>
                    </aside>
                  </div>
                )}

                {step === 3 && result && (
                  <ScreeningResultsView
                    language={language}
                    city={city}
                    imagePreview={imagePreview}
                    result={result}
                    doctors={doctors}
                    doctorsText={doctorsText}
                    doctorsSources={doctorsSources}
                    doctorsLoading={doctorsLoading}
                    doctorsError={doctorsError}
                    reminder={reminder}
                    chatMessages={chatMessages}
                    chatLoading={chatLoading}
                    chatError={chatError}
                    onRefreshDoctors={(customCity) => {
                      const target = (customCity ?? city).trim() || city;
                      if (target !== city) setCity(target);
                      void fetchNearbyDoctors(
                        target,
                        result.riskLevel,
                        result.specialistRecommended,
                        language
                      );
                    }}
                    onSetReminder={handleSetReminder}
                    onToggleReminder={handleToggleReminder}
                    onClearReminder={handleClearReminder}
                    onDownloadIcs={downloadReminderIcs}
                    onSendChatMessage={(msg) => void handleSendChatMessage(msg)}
                    onStartNewScreening={handleStartNewScreening}
                    ttsActiveId={tts.activeId}
                    ttsStatus={tts.status}
                    ttsSupported={tts.supported}
                    urduVoiceFallback={tts.urduVoiceFallback}
                    ttsVoiceMode={tts.voiceMode}
                    ttsVoiceName={tts.selectedVoiceName}
                    ttsVoiceLang={tts.selectedVoiceLang}
                    onTtsPlay={tts.play}
                    onTtsPause={tts.pause}
                    onTtsResume={tts.resume}
                    onTtsStop={tts.stop}
                    micSupported={mic.supported}
                    isListening={mic.isListening}
                    activeMicTarget={mic.activeTarget}
                    onStartVoice={mic.startListening}
                    onStopVoice={mic.stopListening}
                  />
                )}
              </div>

              {/* Bottom 3-Item Feature Strip */}
              <section
                aria-label={language === "ur" ? "اہم خصوصیات" : "Key features"}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2"
              >
                {t.features.map((feat, idx) => {
                  const Icon = featureIcons[idx] ?? Sparkles;
                  return (
                    <div
                      key={feat.title}
                      className="oral-glass-card px-5 py-4 flex items-start gap-3.5 hover:-translate-y-0.5 transition-transform"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#6D4AFF]/15 to-[#22D3EE]/22 border border-violet-200/80 flex items-center justify-center text-[#6D4AFF] shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-[#0F0B3D]">{feat.title}</h3>
                        <p className="text-xs sm:text-sm text-slate-600">{feat.description}</p>
                      </div>
                    </div>
                  );
                })}
              </section>
        </main>

        {/* Bottom Full-Width Stacked Bilingual Medical Disclaimer Footer */}
        <footer className="mt-8 px-4 sm:px-6 lg:px-8 pb-8">
          <div className="max-w-[1280px] mx-auto space-y-5">
            <div className="w-full rounded-[24px] border border-amber-300/90 bg-amber-50/95 p-5 sm:p-6 flex items-start gap-4 shadow-[0_12px_30px_-20px_rgba(180,83,9,0.2)]">
              <AlertCircle
                className="w-6 h-6 text-amber-700 shrink-0 mt-1.5"
                aria-hidden="true"
              />
              <div className="flex-1 flex flex-col gap-4">
                <div dir="rtl" className="w-full text-right pb-1">
                  <p className="font-urdu text-[18px] sm:text-[19px] font-medium text-amber-950 leading-[2.3]">
                    {DISCLAIMER_UR}
                  </p>
                </div>
                <div dir="ltr" className="w-full text-left border-t border-amber-200 pt-3">
                  <p className="font-english text-[15px] sm:text-[16px] font-medium text-amber-900 leading-relaxed">
                    {DISCLAIMER_EN}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 px-2">
              <OralScanLogo language={language} variant="light" />
              <span className="font-medium">
                {language === "ur"
                  ? "پاکستان میں منہ کی صحت اور ابتدائی آگاہی کے لیے"
                  : "Early oral health awareness and screening tool for Pakistan"}
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (Home, Scan, Find Doctors, Chat, Reminder) */}
      <nav
        aria-label={language === "ur" ? "موبائل مینیو" : "Mobile navigation"}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 oral-sidebar-bg border-t border-white/10 px-1.5 py-2 shadow-[0_-10px_30px_rgba(15,11,61,0.3)]"
      >
        <div className="flex items-center justify-around gap-1 max-w-lg mx-auto">
          {navItems.map(({ id, label, Icon }) => {
            const unlocked = isNavUnlocked(id);
            const isActive = activeNav === id;
            return (
              <button
                key={id}
                type="button"
                disabled={!unlocked}
                title={!unlocked ? t.navLockedHint : undefined}
                onClick={() => handleSidebarNav(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 min-w-[60px] flex-1 transition-all ${
                  isActive
                    ? "oral-pill-active text-white cursor-pointer"
                    : unlocked
                    ? "text-slate-200 hover:text-white cursor-pointer"
                    : "text-slate-400/70 opacity-60 cursor-not-allowed"
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                      isActive ? "text-[#22D3EE]" : unlocked ? "text-slate-300" : "text-slate-500"
                    }`}
                    aria-hidden="true"
                  />
                  {!unlocked && (
                    <Lock
                      className="w-2.5 h-2.5 text-slate-300 absolute -top-1 -end-1.5 bg-[#0f0b3d] rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span
                  className={`font-semibold whitespace-nowrap ${
                    language === "ur" ? "text-xs leading-[2.05]" : "text-[10px] leading-tight"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

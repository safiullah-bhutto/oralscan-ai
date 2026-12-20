import { Language } from "../types";

interface OralScanLogoProps {
  language: Language;
  variant?: "dark" | "light";
  size?: "md" | "lg";
}

export function OralScanLogo({
  language,
  variant = "dark",
  size = "md",
}: OralScanLogoProps) {
  const isDark = variant === "dark";
  const iconBoxSize = size === "lg" ? "w-11 h-11" : "w-10 h-10";

  return (
    <div className="inline-flex items-center gap-3 shrink-0 min-w-0">
      {/* Tooth + Scan/Magnifier icon */}
      <div
        className={`${iconBoxSize} rounded-2xl flex items-center justify-center shrink-0 relative ${
          isDark
            ? "bg-gradient-to-br from-[#6D4AFF] via-[#8B5CF6] to-[#22D3EE] shadow-[0_8px_20px_-6px_rgba(109,74,255,0.6)]"
            : "bg-gradient-to-br from-[#0F0B3D] via-[#6D4AFF] to-[#22D3EE] shadow-[0_8px_18px_-6px_rgba(109,74,255,0.35)]"
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          {/* Tooth silhouette */}
          <path
            d="M12.2 8.2C14.1 8.2 15.6 9.3 17.5 9.3C19.4 9.3 20.9 8.2 22.8 8.2C26.1 8.2 27.9 11.1 27.2 15.1C26.7 17.9 25.5 21.1 24.4 24.5C23.8 26.3 22.3 27.1 21.3 26.8C20.2 26.5 19.6 24.7 19.2 22.6C18.9 21.1 18.2 20.4 17.5 20.4C16.8 20.4 16.1 21.1 15.8 22.6C15.4 24.7 14.8 26.5 13.7 26.8C12.7 27.1 11.2 26.3 10.6 24.5C9.5 21.1 8.3 17.9 7.8 15.1C7.1 11.1 8.9 8.2 12.2 8.2Z"
            fill="#FFFFFF"
            fillOpacity="0.96"
          />
          {/* Subtle tooth shine */}
          <path
            d="M11.6 11.9C11.3 13.2 11.4 14.6 11.9 15.8"
            stroke="#6D4AFF"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Small scan magnifier lens accent */}
          <circle
            cx="24.5"
            cy="23.5"
            r="5.2"
            fill="#0F0B3D"
            stroke="#22D3EE"
            strokeWidth="1.8"
          />
          <line
            x1="28.3"
            y1="27.3"
            x2="31"
            y2="30"
            stroke="#22D3EE"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="23.2" cy="22.1" r="1.1" fill="#22D3EE" fillOpacity="0.85" />
        </svg>
      </div>

      {/* Text kept cleanly separate per language to prevent mixed-script overlap */}
      {language === "ur" ? (
        <span
          dir="rtl"
          className={`font-urdu font-bold whitespace-nowrap leading-[2.1] ${
            isDark ? "text-white text-lg" : "text-[#0F0B3D] text-xl"
          }`}
        >
          اورل اسکین اے آئی
        </span>
      ) : (
        <span
          dir="ltr"
          className={`font-english font-bold tracking-tight whitespace-nowrap ${
            isDark ? "text-white text-xl" : "text-[#0F0B3D] text-xl"
          }`}
        >
          OralScan <span className="text-[#22D3EE]">{isDark ? "AI" : ""}</span>
          {!isDark && <span className="text-[#6D4AFF]">AI</span>}
        </span>
      )}
    </div>
  );
}

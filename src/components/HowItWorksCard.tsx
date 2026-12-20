import {
  ClipboardList,
  MapPin,
  Sparkles,
  Stethoscope,
  Upload,
} from "lucide-react";
import { Language } from "../types";
import { UI_COPY } from "../i18n/translations";

interface HowItWorksCardProps {
  language: Language;
  onStepClick?: (stepIndex: number) => void;
}

const STEP_ICONS = [Upload, MapPin, ClipboardList, Sparkles, Stethoscope];

export function HowItWorksCard({ language, onStepClick }: HowItWorksCardProps) {
  const t = UI_COPY[language];

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="oral-glass-card px-4 py-4 sm:px-6 sm:py-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2
          id="how-it-works-heading"
          className="text-base sm:text-lg font-bold text-[#0F0B3D]"
        >
          {t.howItWorksTitle}
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {t.howItWorksSteps.map((item, idx) => {
          const Icon = STEP_ICONS[idx] ?? Sparkles;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onStepClick?.(idx)}
              className="group text-start rounded-[20px] border border-violet-100 bg-white/90 hover:bg-violet-50/70 hover:border-[#6D4AFF]/45 hover:-translate-y-0.5 px-3 py-2.5 transition-all flex items-center gap-2.5 shadow-[0_6px_18px_-14px_rgba(109,74,255,0.28)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] min-w-0"
            >
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6D4AFF]/15 to-[#22D3EE]/20 border border-violet-200/80 flex items-center justify-center text-[#6D4AFF]">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="absolute -top-1.5 -end-1.5 inline-flex items-center justify-center w-4.5 h-4.5 rounded-full bg-[#0F0B3D] text-white text-[10px] font-bold tabular-nums leading-none">
                  {idx + 1}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-xs sm:text-sm font-bold text-[#0F0B3D] leading-snug">
                  {item.title}
                </h3>
                <p className="hidden sm:block text-[11px] sm:text-xs text-slate-600 leading-snug mt-0.5">
                  {item.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

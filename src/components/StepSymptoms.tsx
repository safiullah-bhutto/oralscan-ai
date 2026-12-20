import { useState } from "react";
import { Check, Loader2, RefreshCw } from "lucide-react";
import { Language, ScreeningAnswers } from "../types";
import { UI_COPY } from "../i18n/translations";

interface StepSymptomsProps {
  language: Language;
  answers: ScreeningAnswers;
  isSubmitting: boolean;
  submitError: string;
  onChange: (updated: ScreeningAnswers) => void;
  onBack: () => void;
  onSubmit: () => void;
  onRetry?: () => void;
}

export function StepSymptoms({
  language,
  answers,
  isSubmitting,
  submitError,
  onChange,
  onBack,
  onSubmit,
  onRetry,
}: StepSymptomsProps) {
  const t = UI_COPY[language];
  const [validationError, setValidationError] = useState("");

  const isBusy = isSubmitting;
  const allAnswered = Boolean(
    answers.duration && answers.painOrDifficulty && answers.tobaccoUse
  );

  const handleAnalyze = () => {
    if (isBusy) return;
    if (!allAnswered) {
      setValidationError(t.validationAnswers);
      return;
    }
    setValidationError("");
    onSubmit();
  };

  return (
    <section
      aria-labelledby="step2-heading"
      className="oral-glass-card p-6 sm:p-8 flex flex-col justify-between h-full"
    >
      <div>
        <div className="max-w-3xl">
          <h2 id="step2-heading" className="text-xl sm:text-2xl font-bold text-[#0F0B3D]">
            {t.step2Title}
          </h2>
          <p className="mt-1.5 text-slate-600 text-sm sm:text-base">{t.step2Subtitle}</p>
        </div>

        <div className="mt-7 space-y-7">
          {/* Question 1 */}
          <fieldset className="space-y-3">
            <legend className="text-base sm:text-lg font-semibold text-[#0F0B3D]">
              {t.q1Label}
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {t.q1Options.map((opt) => {
                const selected = answers.duration === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setValidationError("");
                      onChange({ ...answers, duration: opt.value });
                    }}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border px-4 py-3.5 text-sm sm:text-base font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] cursor-pointer ${
                      selected
                        ? "border-[#6D4AFF] bg-gradient-to-r from-[#6D4AFF]/12 to-[#8B5CF6]/12 text-[#0F0B3D] shadow-[0_8px_18px_-10px_rgba(109,74,255,0.45)]"
                        : "border-violet-100 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50/40"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && (
                      <Check className="w-4 h-4 text-[#6D4AFF] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Question 2 */}
          <fieldset className="space-y-3 pt-5 border-t border-violet-100">
            <legend className="text-base sm:text-lg font-semibold text-[#0F0B3D]">
              {t.q2Label}
            </legend>
            <div className="grid grid-cols-2 gap-3 max-w-md pt-1">
              {t.q2Options.map((opt) => {
                const selected = answers.painOrDifficulty === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setValidationError("");
                      onChange({ ...answers, painOrDifficulty: opt.value });
                    }}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border px-4 py-3.5 text-sm sm:text-base font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] cursor-pointer ${
                      selected
                        ? "border-[#6D4AFF] bg-gradient-to-r from-[#6D4AFF]/12 to-[#8B5CF6]/12 text-[#0F0B3D] shadow-[0_8px_18px_-10px_rgba(109,74,255,0.45)]"
                        : "border-violet-100 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50/40"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && (
                      <Check className="w-4 h-4 text-[#6D4AFF] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Question 3 */}
          <fieldset className="space-y-3 pt-5 border-t border-violet-100">
            <legend className="text-base sm:text-lg font-semibold text-[#0F0B3D]">
              {t.q3Label}
            </legend>
            <div className="grid grid-cols-2 gap-3 max-w-md pt-1">
              {t.q3Options.map((opt) => {
                const selected = answers.tobaccoUse === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setValidationError("");
                      onChange({ ...answers, tobaccoUse: opt.value });
                    }}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border px-4 py-3.5 text-sm sm:text-base font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] cursor-pointer ${
                      selected
                        ? "border-[#6D4AFF] bg-gradient-to-r from-[#6D4AFF]/12 to-[#8B5CF6]/12 text-[#0F0B3D] shadow-[0_8px_18px_-10px_rgba(109,74,255,0.45)]"
                        : "border-violet-100 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50/40"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && (
                      <Check className="w-4 h-4 text-[#6D4AFF] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {(validationError || (submitError && !isBusy)) && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm font-medium text-rose-900 flex flex-wrap items-center justify-between gap-3"
          >
            <span>{validationError || submitError}</span>
            {!validationError && submitError && (
              <button
                type="button"
                onClick={onRetry || handleAnalyze}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-rose-700 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.tryAgainBtn}</span>
              </button>
            )}
          </div>
        )}

        {isSubmitting && (
          <div className="mt-6 rounded-2xl border border-violet-200 bg-violet-50/85 p-5 flex items-center gap-4">
            <Loader2 className="w-6 h-6 text-[#6D4AFF] animate-spin shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm sm:text-base font-bold text-[#0F0B3D]">
                {t.analyzingTitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{t.analyzingSubtitle}</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 pt-5 border-t border-violet-100 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          disabled={isBusy}
          onClick={onBack}
          className="inline-flex items-center justify-center rounded-full border border-violet-200 bg-white px-6 py-3 text-sm sm:text-base font-semibold text-[#0F0B3D] hover:bg-violet-50 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.backBtn}
        </button>
        <button
          type="button"
          disabled={isBusy || !allAnswered}
          onClick={handleAnalyze}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-base sm:text-lg font-bold min-w-[220px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 ${
            isBusy || !allAnswered
              ? "bg-slate-200 text-slate-500 cursor-not-allowed"
              : "bg-[#0F0B3D] text-white hover:bg-[#1E1666] shadow-[0_14px_28px_-10px_rgba(15,11,61,0.55)] cursor-pointer"
          }`}
        >
          {isBusy && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
          <span>{t.startScreeningBtn}</span>
        </button>
      </div>
    </section>
  );
}

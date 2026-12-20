import { Bell, CalendarPlus, CheckCircle2, Trash2 } from "lucide-react";
import { FollowUpReminder, Language, ReminderTimeframeDays } from "../types";
import { UI_COPY } from "../i18n/translations";

interface FollowUpReminderCardProps {
  id?: string;
  language: Language;
  reminder: FollowUpReminder | null;
  onSetReminder: (days: ReminderTimeframeDays) => void;
  onToggleReminder: (enabled: boolean) => void;
  onClearReminder: () => void;
  onDownloadIcs: (reminder: FollowUpReminder) => void;
}

export function FollowUpReminderCard({
  id = "reminder-section",
  language,
  reminder,
  onSetReminder,
  onToggleReminder,
  onClearReminder,
  onDownloadIcs,
}: FollowUpReminderCardProps) {
  const t = UI_COPY[language];
  const isEnabled = Boolean(reminder && reminder.enabled);
  const selectedDays: ReminderTimeframeDays = reminder?.days ?? 7;

  const timeframes: { days: ReminderTimeframeDays; label: string }[] = [
    { days: 7, label: t.timeframe7Days },
    { days: 14, label: t.timeframe14Days },
    { days: 180, label: t.timeframe6Months },
  ];

  const formatReminderDate = (isoDate: string) => {
    try {
      return new Date(isoDate).toLocaleDateString(
        language === "ur" ? "ur-PK" : "en-PK",
        {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }
      );
    } catch {
      return isoDate.slice(0, 10);
    }
  };

  return (
    <div id={id} className="oral-glass-card p-6 sm:p-8 space-y-5">
      {/* Header + Toggle Switch */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="rounded-2xl bg-gradient-to-br from-[#6D4AFF]/15 to-[#22D3EE]/22 border border-violet-200/80 p-3 text-[#6D4AFF] shrink-0">
            <Bell className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F0B3D]">
              {t.reminderTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.reminderSubtitle}</p>
          </div>
        </div>

        {/* Accessible Toggle Switch */}
        <label className="inline-flex items-center gap-2.5 shrink-0 cursor-pointer select-none pt-1">
          <span className="hidden sm:inline text-xs font-bold text-[#0F0B3D] whitespace-nowrap">
            {t.setReminderToggleLabel}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isEnabled}
            aria-label={t.setReminderToggleLabel}
            onClick={() => onToggleReminder(!isEnabled)}
            className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] ${
              isEnabled
                ? "bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] border-[#6D4AFF]"
                : "bg-slate-200 border-slate-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                isEnabled
                  ? language === "ur"
                    ? "-translate-x-6.5"
                    : "translate-x-6.5"
                  : language === "ur"
                  ? "-translate-x-1"
                  : "translate-x-1"
              }`}
            />
          </button>
        </label>
      </div>

      {/* Timeframe Pills: 7 Days, 14 Days, 6 Months */}
      <div className="grid grid-cols-3 gap-2.5">
        {timeframes.map(({ days, label }) => {
          const isSelected = selectedDays === days && isEnabled;
          return (
            <button
              key={days}
              type="button"
              onClick={() => onSetReminder(days)}
              className={`rounded-full border px-3 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap ${
                isSelected
                  ? "border-[#0F0B3D] bg-[#0F0B3D] text-white shadow-[0_10px_22px_-10px_rgba(15,11,61,0.55)]"
                  : "border-violet-200 bg-violet-50/70 text-[#0F0B3D] hover:bg-violet-100"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Confirmation or Off-State Hint */}
      {isEnabled && reminder ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/85 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>{t.reminderActiveLabel}</span>
            </span>
            <button
              type="button"
              onClick={onClearReminder}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.clearReminderBtn}</span>
            </button>
          </div>
          <p className="text-sm sm:text-base font-bold text-emerald-950">
            {formatReminderDate(reminder.dueAt)}
          </p>
          <p className="text-xs sm:text-sm text-emerald-900/90">{t.reminderConfirmedMsg}</p>
          <button
            type="button"
            onClick={() => onDownloadIcs(reminder)}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-emerald-900 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 whitespace-nowrap cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
            <span>{t.downloadCalendarBtn}</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-violet-100 bg-violet-50/45 px-4 py-3 text-xs sm:text-sm text-slate-600">
          {t.reminderOffHint}
        </div>
      )}
    </div>
  );
}

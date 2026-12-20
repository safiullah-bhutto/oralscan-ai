import { useEffect } from "react";
import {
  Building2,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { DoctorRecommendation, Language } from "../types";
import { UI_COPY } from "../i18n/translations";

interface DoctorDetailsModalProps {
  doctor: DoctorRecommendation | null;
  city: string;
  language: Language;
  onClose: () => void;
}

export function DoctorDetailsModal({
  doctor,
  city,
  language,
  onClose,
}: DoctorDetailsModalProps) {
  const t = UI_COPY[language];

  useEffect(() => {
    if (!doctor) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [doctor, onClose]);

  if (!doctor) return null;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    doctor.mapQuery || `${doctor.name} ${city}`
  )}`;

  const hasRating = Boolean(doctor.rating && doctor.rating.trim());
  const areaText = doctor.area?.trim() || city;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F0B3D]/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[24px] border border-violet-200 bg-white shadow-[0_28px_70px_-20px_rgba(15,11,61,0.5)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0F0B3D] via-[#1B135D] to-[#3B23A8] px-6 py-5 text-white flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-[#22D3EE]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 id="doctor-modal-title" className="text-lg sm:text-xl font-bold leading-snug">
                {doctor.name}
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-violet-200">
                {doctor.specialistType}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modalCloseBtn}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {/* Rating or Verified Badge */}
          <div className="flex flex-wrap items-center gap-2.5">
            {hasRating ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-900">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                <span dir="ltr">{doctor.rating}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-xs font-semibold text-[#6D4AFF]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.verifiedListingLabel}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span dir="auto">{areaText}</span>
            </span>
          </div>

          {/* Info Grid */}
          <div className="rounded-2xl border border-violet-100 bg-violet-50/45 p-4 space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.clinicAddressLabel}</p>
                <p dir="auto" className="text-slate-800 font-medium">
                  {doctor.address || t.notListedLabel}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.clinicTimingsLabel}</p>
                <p dir="auto" className="text-slate-800 font-medium">
                  {doctor.timings?.trim() || t.notListedLabel}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-500">{t.clinicPhoneLabel}</p>
                {doctor.phone?.trim() ? (
                  <a
                    href={`tel:${doctor.phone.trim()}`}
                    dir="ltr"
                    className="text-[#0F0B3D] font-semibold hover:text-[#6D4AFF] underline-offset-2 hover:underline tabular-nums inline-block"
                  >
                    {doctor.phone}
                  </a>
                ) : (
                  <p className="text-slate-600">{t.notListedLabel}</p>
                )}
              </div>
            </div>
          </div>

          {/* Reason */}
          {doctor.reason && (
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#0F0B3D]">{t.clinicWhyRecommendedLabel}</p>
              <p dir="auto" className="text-sm text-slate-700 leading-relaxed">
                {doctor.reason}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-violet-100 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-violet-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F0B3D] hover:bg-violet-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]"
            >
              {t.modalCloseBtn}
            </button>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F0B3D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1E1666] shadow-[0_10px_22px_-10px_rgba(15,11,61,0.5)] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]"
            >
              <span>{t.getDirectionsBtn}</span>
              <ExternalLink className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

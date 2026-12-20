import React, { useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  LocateFixed,
  MapPin,
  Mic,
  MicOff,
  RefreshCw,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { Language } from "../types";
import { PAKISTAN_CITIES, UI_COPY } from "../i18n/translations";
import { createSampleOralMucosaImage } from "../utils/sampleOralImage";

interface StepPhotoLocationProps {
  language: Language;
  imagePreview: string | null;
  city: string;
  onImageSelected: (dataUrl: string, mimeType: string, isSample?: boolean) => void;
  onImageRemoved?: () => void;
  onCityChange: (city: string) => void;
  onNext: () => void;
  speechSupported: boolean;
  isListening: boolean;
  activeMicTarget: string | null;
  onStartVoice: (targetId: string, onResult: (text: string) => void) => boolean;
  onStopVoice: () => void;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

async function compressImageToJpeg(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            dataUrl: String(reader.result),
            mimeType: file.type || "image/jpeg",
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.88);
        resolve({ dataUrl: compressed, mimeType: "image/jpeg" });
      };
      img.onerror = () => reject(new Error("Could not read image."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to load file."));
    reader.readAsDataURL(file);
  });
}

export function StepPhotoLocation({
  language,
  imagePreview,
  city,
  onImageSelected,
  onImageRemoved,
  onCityChange,
  onNext,
  speechSupported,
  isListening,
  activeMicTarget,
  onStartVoice,
  onStopVoice,
}: StepPhotoLocationProps) {
  const t = UI_COPY[language];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [micNotice, setMicNotice] = useState("");

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError(t.validationFileSize);
      return;
    }
    setValidationError("");
    try {
      const { dataUrl, mimeType } = await compressImageToJpeg(file);
      onImageSelected(dataUrl, mimeType, false);
    } catch {
      setValidationError(
        language === "ur"
          ? "تصویر پڑھنے میں مسئلہ آیا۔ براہِ کرم دوسری تصویر منتخب کریں۔"
          : "Could not process this image file. Please select another photo."
      );
    }
  };

  const handleUseSampleImage = () => {
    setValidationError("");
    const { dataUrl, mimeType } = createSampleOralMucosaImage();
    if (dataUrl) {
      onImageSelected(dataUrl, mimeType, true);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      void handleFile(file);
    }
  };

  const handleUseMyLocation = () => {
    setLocationError("");
    if (!("geolocation" in navigator)) {
      setLocationError(
        language === "ur"
          ? "اس براؤزر میں لوکیشن کی سہولت دستیاب نہیں ہے۔"
          : "Geolocation is not supported in this browser."
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch("/api/reverse-geocode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            }),
          });
          const data = (await res.json()) as { city?: string; error?: string };
          if (!res.ok || !data.city) {
            throw new Error(data.error || "Location not resolved");
          }
          onCityChange(data.city);
        } catch {
          setLocationError(
            language === "ur"
              ? "مقام کا نام معلوم نہیں ہو سکا، براہِ کرم فہرست سے شہر منتخب کریں۔"
              : "Could not determine city name automatically. Please select from the list."
          );
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setLocationError(
          language === "ur"
            ? "لوکیشن کی اجازت نہیں ملی۔ براہِ کرم شہر خود منتخب کریں۔"
            : "Location permission denied. Please choose or type your city."
        );
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  };

  const handleContinue = () => {
    if (!imagePreview) {
      setValidationError(t.validationPhoto);
      return;
    }
    if (!city.trim()) {
      setValidationError(t.validationCity);
      return;
    }
    setValidationError("");
    onNext();
  };

  const isCityMicActive = isListening && activeMicTarget === "city-input";

  const normalizedCity = city.trim().toLowerCase();
  const matchedDropdownCity = PAKISTAN_CITIES.find(
    (c) =>
      c.value.toLowerCase() === normalizedCity ||
      c.value.split(",")[0].trim().toLowerCase() === normalizedCity
  );
  const selectedDropdownValue = matchedDropdownCity ? matchedDropdownCity.value : "";

  const canProceed = Boolean(imagePreview) && Boolean(city.trim());

  const handleCityMicToggle = () => {
    setMicNotice("");
    if (!speechSupported) {
      setMicNotice(t.micUnsupported);
      return;
    }
    if (isCityMicActive) {
      onStopVoice();
    } else {
      onStartVoice("city-input", (spoken) => {
        setValidationError("");
        onCityChange(spoken);
      });
    }
  };

  return (
    <section aria-labelledby="step1-heading" className="oral-glass-card p-6 sm:p-8 flex flex-col justify-between h-full">
      <div className="space-y-6">
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="step1-heading" className="text-xl sm:text-2xl font-bold text-[#0F0B3D]">
              {t.uploadCardTitle}
            </h2>
            <p className="mt-1 text-slate-600 text-sm sm:text-base">{t.step1Subtitle}</p>
          </div>
        </div>

        {/* Dashed Drag & Drop Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-[20px] border-2 border-dashed p-5 sm:p-6 text-center transition-all ${
            isDragging
              ? "border-[#6D4AFF] bg-violet-100/75 scale-[1.01] shadow-[0_0_0_5px_rgba(109,74,255,0.18)]"
              : imagePreview
              ? "border-[#6D4AFF]/45 bg-violet-50/40"
              : "border-violet-300/90 bg-gradient-to-b from-violet-50/50 to-white/70 hover:border-[#6D4AFF]/70"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />

          {imagePreview ? (
            <div className="w-full space-y-4">
              <div className="relative mx-auto max-w-md overflow-hidden rounded-2xl border border-violet-200 bg-[#0F0B3D]">
                <img
                  src={imagePreview}
                  alt={
                    language === "ur"
                      ? "اپلوڈ کی گئی منہ کی تصویر"
                      : "Uploaded oral mucosa preview"
                  }
                  className="w-full max-h-60 object-contain mx-auto"
                />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-[#0F0B3D] hover:bg-violet-50 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
                  <span>{t.changePhotoBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-semibold text-[#6D4AFF] hover:bg-violet-100 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>{t.takePhotoBtn}</span>
                </button>
                {onImageRemoved && (
                  <button
                    type="button"
                    onClick={() => {
                      if (fileInputRef.current) fileInputRef.current.value = "";
                      if (cameraInputRef.current) cameraInputRef.current.value = "";
                      onImageRemoved();
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>{t.removePhotoBtn}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="max-w-md space-y-4 py-3">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6D4AFF]/15 to-[#22D3EE]/20 border border-violet-200/80 flex items-center justify-center text-[#6D4AFF]">
                <Upload className="w-7 h-7" aria-hidden="true" />
              </div>
              <div>
                <p className="text-base font-bold text-[#0F0B3D]">{t.uploadBoxTitle}</p>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">{t.uploadBoxHint}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0F0B3D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E1666] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] shadow-[0_10px_20px_-8px_rgba(15,11,61,0.5)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
                  <span>{t.takePhotoBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F0B3D] hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
                  <span>{t.chooseFileBtn}</span>
                </button>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleUseSampleImage}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#6D4AFF]/30 bg-violet-50/90 px-4 py-2 text-sm font-semibold text-[#6D4AFF] hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.trySampleBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Photo Tips Strip */}
        <div className="rounded-2xl border border-violet-100 bg-violet-50/55 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-[#0F0B3D] font-bold text-sm sm:text-base">
            <Sun className="w-4 h-4 shrink-0 text-amber-500" aria-hidden="true" />
            <h3>{t.photoTipsTitle}</h3>
          </div>
          <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-slate-700">
            {t.photoTips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-[#6D4AFF] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 pt-2.5 border-t border-violet-100 text-xs text-slate-500">
            {t.privacyNote}
          </p>
        </div>

        {/* City / Location Selector */}
        <div className="pt-5 border-t border-violet-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#6D4AFF] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#0F0B3D]">{t.citySectionTitle}</h3>
            </div>

            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#6D4AFF] hover:bg-violet-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LocateFixed className="w-4 h-4" aria-hidden="true" />
              <span>{locating ? t.locatingText : t.useLocationBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="w-full">
              <label
                htmlFor="pakistan-city-select"
                className="block text-sm font-semibold text-[#0F0B3D] mb-1.5"
              >
                {t.cityDropdownLabel}
              </label>
              <select
                id="pakistan-city-select"
                value={selectedDropdownValue}
                onChange={(e) => {
                  setValidationError("");
                  onCityChange(e.target.value);
                }}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-2.5 text-sm sm:text-base text-[#0F0B3D] focus:border-[#6D4AFF] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/20"
              >
                <option value="">
                  {language === "ur" ? "-- شہر منتخب کریں --" : "-- Select City / Area --"}
                </option>
                {PAKISTAN_CITIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {language === "ur" ? option.labelUr : option.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full">
              <label
                htmlFor="custom-city-input"
                className="block text-sm font-semibold text-[#0F0B3D] mb-1.5"
              >
                {language === "ur" ? "یا علاقے / شہر کا نام لکھیں" : "Or enter city / area"}
              </label>
              <div className="flex items-center gap-2 w-full">
                <input
                  id="custom-city-input"
                  type="text"
                  dir="auto"
                  value={city}
                  onChange={(e) => {
                    setValidationError("");
                    onCityChange(e.target.value);
                  }}
                  placeholder={t.cityCustomPlaceholder}
                  className="flex-1 min-w-0 w-full rounded-2xl border border-violet-200 bg-white px-4 py-2.5 text-sm sm:text-base text-[#0F0B3D] placeholder:text-slate-400 focus:border-[#6D4AFF] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/20"
                />
                <button
                  type="button"
                  onClick={handleCityMicToggle}
                  title={isCityMicActive ? t.micStopTitle : t.speakCityHint}
                  aria-label={isCityMicActive ? t.micStopTitle : t.speakCityHint}
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] shrink-0 cursor-pointer ${
                    isCityMicActive
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-violet-200 bg-violet-50 text-[#6D4AFF] hover:bg-violet-100"
                  }`}
                >
                  {isCityMicActive ? (
                    <MicOff className="w-5 h-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              </div>
              {isCityMicActive && (
                <p className="mt-1.5 text-xs font-semibold text-rose-700">{t.listeningNow}</p>
              )}
              {micNotice && (
                <p className="mt-1.5 text-xs font-medium text-amber-800">{micNotice}</p>
              )}
            </div>
          </div>

          {locationError && (
            <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5">
              {locationError}
            </p>
          )}
        </div>

        {validationError && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900"
          >
            {validationError}
          </div>
        )}
      </div>

      {/* Continue Footer */}
      <div className="mt-6 pt-5 border-t border-violet-100 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs sm:text-sm font-medium text-slate-600">
          {!canProceed
            ? !imagePreview && !city.trim()
              ? t.helperNeedBoth
              : !imagePreview
              ? t.helperNeedPhoto
              : t.helperNeedCity
            : ""}
        </p>
        <button
          type="button"
          disabled={!canProceed}
          onClick={handleContinue}
          className={`inline-flex items-center justify-center rounded-full px-8 py-3.5 text-base sm:text-lg font-bold min-w-[200px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] whitespace-nowrap shrink-0 ${
            canProceed
              ? "bg-[#0F0B3D] text-white hover:bg-[#1E1666] hover:-translate-y-0.5 shadow-[0_14px_28px_-10px_rgba(15,11,61,0.55)] cursor-pointer"
              : "bg-slate-200 text-slate-600 cursor-not-allowed"
          }`}
        >
          {t.nextBtn}
        </button>
      </div>
    </section>
  );
}

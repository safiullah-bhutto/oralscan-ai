export type Language = "ur" | "en";

export type DurationOption = "< 1 week" | "1-2 weeks" | "> 2 weeks";
export type YesNoOption = "yes" | "no";

export interface ScreeningAnswers {
  duration: DurationOption | "";
  painOrDifficulty: YesNoOption | "";
  tobaccoUse: YesNoOption | "";
}

export interface CitationSource {
  url: string;
  title?: string;
}

export interface ScreeningResult {
  riskLevel: 1 | 2 | 3;
  explanation: string;
  suggestion?: string;
  nextStepTimeline?: string;
  observations: string[];
  nextSteps: string[];
  specialistRecommended: string;
  imageQualityWarning?: string;
  sources: CitationSource[];
  isDemoScan?: boolean;
  isSampleFallback?: boolean;
  speechTextHi?: string;
}

export interface DoctorRecommendation {
  name: string;
  specialistType: string;
  address: string;
  area?: string;
  rating?: string;
  timings?: string;
  reason: string;
  phone?: string;
  mapQuery: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  speechTextHi?: string;
  sources?: CitationSource[];
}

export type ReminderTimeframeDays = 7 | 14 | 180;

export interface FollowUpReminder {
  days: ReminderTimeframeDays;
  enabled: boolean;
  createdAt: string;
  dueAt: string;
  city: string;
  riskLevel: 1 | 2 | 3;
}

export interface ScanHistoryItem {
  id: string;
  createdAt: string;
  city: string;
  language: Language;
  riskLevel: 1 | 2 | 3;
  explanation: string;
  suggestion?: string;
  nextStepTimeline?: string;
  specialistRecommended: string;
  isDemoScan: boolean;
  answers: ScreeningAnswers;
}

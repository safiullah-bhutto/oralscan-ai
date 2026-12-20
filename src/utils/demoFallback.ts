import { DoctorRecommendation, Language, ScreeningResult } from "../types";

export function isQuotaOrRateLimitError(status: number, message: string): boolean {
  if (status === 429) return true;
  return /quota|rate[\s_-]*limit|resource_exhausted|too many requests|429/i.test(message);
}

export function buildSampleDemoResult(language: Language, city: string): ScreeningResult {
  const safeCity = city.trim() || (language === "ur" ? "پاکستان" : "Pakistan");

  if (language === "ur") {
    return {
      riskLevel: 2,
      explanation: `یہ ایک نمونہ ڈیمو نتیجہ ہے۔ نمونہ تصویر کے ابتدائی جائزے میں گال کے اندرونی حصے یا مخاطی جھلی پر ہلکی سرخی اور معمولی تبدیلی جیسی انتباہی علامات دکھائی گئی ہیں جن کا مستند ڈینٹسٹ سے معائنہ کروانا بہتر ہے۔ یہ حتمی طبی تشخیص نہیں ہے۔`,
      suggestion:
        "منہ کی باقاعدہ اور نرمی سے صفائی رکھیں، گرم یا تیز مرچ مصالحوں والی غذا سے پرہیز کریں، اور تمباکو، پان، چھالیہ یا گٹکا کے استعمال سے مکمل گریز کریں۔",
      nextStepTimeline:
        "اگر یہ نشان ۱ سے ۲ ہفتے برقرار رہے تو قریبی ڈینٹسٹ یا اورل میڈیسن اسپیشلسٹ سے معائنہ کروائیں۔",
      observations: [
        "نمونہ تصویر میں مخاطی جھلی پر ہلکی تبدیلی اور معمولی سرخی کی نمائندگی کی گئی ہے۔",
        "بصری اسکریننگ سے حتمی تشخیص نہیں ہو سکتی، صرف پیشہ ورانہ معائنہ درست رائے دے سکتا ہے۔",
      ],
      nextSteps: [
        "روزانہ نرم برش سے دانت اور مسوڑھے صاف رکھیں اور نیم گرم پانی سے کلیاں کریں۔",
        "اگلے ۱ سے ۲ ہفتوں تک اس جگہ میں کسی تبدیلی یا درد پر نظر رکھیں۔",
        `${safeCity} میں کسی مستند ڈینٹسٹ یا ڈینٹل ہسپتال سے تفصیلی معائنہ کروائیں۔`,
      ],
      specialistRecommended: "ڈینٹسٹ / اورل میڈیسن اسپیشلسٹ",
      imageQualityWarning: "",
      sources: [],
      isDemoScan: true,
      isSampleFallback: true,
      speechTextHi:
        "यह एक नमूना डेमो परिणाम है। दर्जा दो मध्यम खतरा। नमूना तस्वीर की शुरुआती जांच में गाल के अंदरूनी हिस्से पर हल्की लालिमा और मामूली बदलाव जैसे चेतावनी संकेत दिखाए गए हैं, जिनकी किसी योग्य डेंटिस्ट से जांच करवाना बेहतर है। यह अंतिम चिकित्सा निदान नहीं है। हमारा सुझाव है कि मुंह की नियमित और नरमी से सफाई रखें, गर्म या तेज मसालेदार खाने से बचें, और तंबाकू, पान, छालिया या गुटके से पूरी तरह दूर रहें। अगला कदम यह है कि अगर यह निशान एक से दो हफ्ते तक बना रहे तो नजदीकी डेंटिस्ट या ओरल मेडिसिन विशेषज्ञ से जांच करवाएं।",
    };
  }

  return {
    riskLevel: 2,
    explanation:
      "This is a pre-written sample demo result. Based on the sample image, mild warning signs such as slight mucosal irritation or color change are illustrated. An in-person examination by a qualified dentist is recommended. This is not a final medical diagnosis.",
    suggestion:
      "Maintain gentle daily oral hygiene, avoid spicy or irritating foods, and completely avoid tobacco, paan, chalia (betel nut), or gutka.",
    nextStepTimeline:
      "Consider booking a dental checkup within 1–2 weeks if similar changes persist.",
    observations: [
      "Sample image illustrates a mild mucosal irritation pattern for testing the screening workflow.",
      "Visual screening cannot provide a diagnosis—only an in-person clinical exam can confirm the cause.",
    ],
    nextSteps: [
      "Rinse gently with lukewarm salt water and brush with a soft-bristled toothbrush.",
      "Monitor the area for changes in size, bleeding, or discomfort over the next 1–2 weeks.",
      `Schedule an in-person checkup with a qualified dentist or oral medicine specialist in ${safeCity}.`,
    ],
    specialistRecommended: "Dentist / Oral Medicine Specialist",
    imageQualityWarning: "",
    sources: [],
    isDemoScan: true,
    isSampleFallback: true,
  };
}

export function buildSampleDoctorsForCity(
  language: Language,
  city: string
): DoctorRecommendation[] {
  const safeCity = city.trim() || "Hyderabad, Sindh";

  if (language === "ur") {
    return [
      {
        name: `ڈینٹل او پی ڈی — ${safeCity}`,
        specialistType: "ڈینٹسٹ اور اورل ہیلتھ کلینک",
        address: `${safeCity}، پاکستان (نمونہ فہرست — تشریف لے جانے سے پہلے تصدیق کر لیں)`,
        area: safeCity,
        reason: "منہ کے زخموں، مسوڑھوں کی تبدیلی اور معمول کے معائنے کے لیے موزوں نمونہ مرکز۔",
        mapQuery: `Dental Hospital OPD ${safeCity} Pakistan`,
      },
      {
        name: `اورل اینڈ میگزیلو فیشل سرجری ڈیپارٹمنٹ — ${safeCity}`,
        specialistType: "اورل میڈیسن / سرجری اسپیشلسٹ",
        address: `ٹیچنگ ہسپتال کمپلیکس، ${safeCity}، پاکستان (نمونہ فہرست)`,
        area: safeCity,
        reason: "مسلسل رہنے والی انتباہی علامات یا گہری تبدیلی کے ماہرانہ معائنے کے لیے۔",
        mapQuery: `Oral and Maxillofacial Surgery Hospital ${safeCity} Pakistan`,
      },
      {
        name: `ای این ٹی اور ہیڈ اینڈ نیک کلینک — ${safeCity}`,
        specialistType: "ای این ٹی اسپیشلسٹ",
        address: `مرکزی ہیلتھ ڈسٹرکٹ، ${safeCity}، پاکستان (نمونہ فہرست)`,
        area: safeCity,
        reason: "درد، نگلنے یا منہ کھولنے میں دشواری کی صورت میں تفصیلی جانچ کے لیے۔",
        mapQuery: `ENT Specialist Clinic ${safeCity} Pakistan`,
      },
    ];
  }

  return [
    {
      name: `Dental OPD — ${safeCity}`,
      specialistType: "General Dentist & Oral Health",
      address: `${safeCity}, Pakistan (Sample listing — verify details before visiting)`,
      area: safeCity,
      reason: "Sample option for routine oral screening, mucosal checks, and preventive care.",
      mapQuery: `Dental Hospital OPD ${safeCity} Pakistan`,
    },
    {
      name: `Oral & Maxillofacial Surgery Unit — ${safeCity}`,
      specialistType: "Oral Medicine / Surgery Specialist",
      address: `Teaching Hospital Complex, ${safeCity}, Pakistan (Sample listing)`,
      area: safeCity,
      reason: "Sample specialist department for evaluating persistent oral warning signs.",
      mapQuery: `Oral and Maxillofacial Surgery Hospital ${safeCity} Pakistan`,
    },
    {
      name: `ENT & Head-Neck Clinic — ${safeCity}`,
      specialistType: "ENT Specialist",
      address: `Central Medical District, ${safeCity}, Pakistan (Sample listing)`,
      area: safeCity,
      reason: "Sample referral option if pain, bleeding, or swallowing difficulty is present.",
      mapQuery: `ENT Specialist Clinic ${safeCity} Pakistan`,
    },
  ];
}

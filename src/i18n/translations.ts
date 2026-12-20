import { Language } from "../types";

export interface PakistanCityOption {
  value: string;
  labelUr: string;
  labelEn: string;
}

export const PAKISTAN_CITIES: PakistanCityOption[] = [
  { value: "Hyderabad, Sindh", labelUr: "حیدرآباد، سندھ", labelEn: "Hyderabad, Sindh" },
  { value: "Qasimabad, Hyderabad", labelUr: "قاسم آباد، حیدرآباد", labelEn: "Qasimabad, Hyderabad" },
  { value: "Latifabad, Hyderabad", labelUr: "لطیف آباد، حیدرآباد", labelEn: "Latifabad, Hyderabad" },
  { value: "Jamshoro, Sindh", labelUr: "جامشورو، سندھ", labelEn: "Jamshoro, Sindh" },
  { value: "Karachi, Sindh", labelUr: "کراچی، سندھ", labelEn: "Karachi, Sindh" },
  { value: "Lahore, Punjab", labelUr: "لاہور، پنجاب", labelEn: "Lahore, Punjab" },
  { value: "Islamabad", labelUr: "اسلام آباد", labelEn: "Islamabad" },
  { value: "Rawalpindi, Punjab", labelUr: "راولپنڈی، پنجاب", labelEn: "Rawalpindi, Punjab" },
  { value: "Multan, Punjab", labelUr: "ملتان، پنجاب", labelEn: "Multan, Punjab" },
  { value: "Peshawar, KPK", labelUr: "پشاور، خیبر پختونخوا", labelEn: "Peshawar, KPK" },
  { value: "Faisalabad, Punjab", labelUr: "فیصل آباد، پنجاب", labelEn: "Faisalabad, Punjab" },
  { value: "Quetta, Balochistan", labelUr: "کوئٹہ، بلوچستان", labelEn: "Quetta, Balochistan" },
  { value: "Sukkur, Sindh", labelUr: "سکھر، سندھ", labelEn: "Sukkur, Sindh" },
  { value: "Larkana, Sindh", labelUr: "لاڑکانہ، سندھ", labelEn: "Larkana, Sindh" },
];

export const DISCLAIMER_UR =
  "نوٹ: OralScan AI صرف ابتدائی اسکریننگ اور آگاہی فراہم کرتا ہے، یہ حتمی طبی تشخیص نہیں ہے۔ حتمی معائنہ مستند ڈاکٹر یا ڈینٹسٹ سے کروائیں۔";

export const DISCLAIMER_EN =
  "Note: OralScan AI provides preliminary screening and awareness only; it is not a final medical diagnosis. Please consult a qualified doctor or dentist for an in-person exam.";

export const UI_COPY: Record<
  Language,
  {
    brandPrimary: string;
    brandSecondary: string;
    navHome: string;
    navScan: string;
    navDoctors: string;
    navChat: string;
    navReminder: string;
    heroBadge: string;
    heroTitle: string;
    heroTagline: string;
    heroSubtitle: string;
    heroStartCta: string;
    heroHowItWorksCta: string;
    heroUploadCta: string;
    howItWorksTitle: string;
    howItWorksSteps: { title: string; subtitle: string }[];
    stepLabels: [string, string, string, string, string];
    uploadCardTitle: string;
    resultCardTitle: string;
    analysisReadyChip: string;
    awaitingPhotoChip: string;
    emptyResultTitle: string;
    emptyResultSubtitle: string;
    step1Title: string;
    step1Subtitle: string;
    uploadBoxTitle: string;
    uploadBoxHint: string;
    takePhotoBtn: string;
    chooseFileBtn: string;
    trySampleBtn: string;
    changePhotoBtn: string;
    removePhotoBtn: string;
    photoTipsTitle: string;
    photoTips: string[];
    citySectionTitle: string;
    cityDropdownLabel: string;
    cityCustomPlaceholder: string;
    useLocationBtn: string;
    locatingText: string;
    speakCityHint: string;
    step2Title: string;
    step2Subtitle: string;
    q1Label: string;
    q1Options: { value: "< 1 week" | "1-2 weeks" | "> 2 weeks"; label: string }[];
    q2Label: string;
    q2Options: { value: "yes" | "no"; label: string }[];
    q3Label: string;
    q3Options: { value: "yes" | "no"; label: string }[];
    backBtn: string;
    nextBtn: string;
    startScreeningBtn: string;
    analyzingTitle: string;
    analyzingSubtitle: string;
    step3Title: string;
    newScreeningBtn: string;
    riskBadges: {
      1: { title: string; subtitle: string };
      2: { title: string; subtitle: string };
      3: { title: string; subtitle: string };
    };
    listenBtn: string;
    pauseBtn: string;
    resumeBtn: string;
    stopBtn: string;
    speakingStatus: string;
    observationsTitle: string;
    nextStepsTitle: string;
    specialistTitle: string;
    sourcesTitle: string;
    step4Title: string;
    step4Subtitle: string;
    loadingDoctors: string;
    refreshDoctorsBtn: string;
    viewOnMapsBtn: string;
    noDoctorsFound: string;
    step5Title: string;
    reminderTitle: string;
    reminderSubtitle: string;
    set7DayBtn: string;
    set14DayBtn: string;
    reminderActiveLabel: string;
    downloadCalendarBtn: string;
    clearReminderBtn: string;
    chatTitle: string;
    chatSubtitle: string;
    chatPlaceholder: string;
    sendBtn: string;
    micSpeakLabel: string;
    micStopLabel: string;
    micStartTitle: string;
    micStopTitle: string;
    micUnsupported: string;
    listeningNow: string;
    chatEmptyHint: string;
    quickPrompts: string[];
    validationPhoto: string;
    validationCity: string;
    validationAnswers: string;
    validationFileSize: string;
    privacyNote: string;
    features: { title: string; description: string }[];
    yourScanResultTitle: string;
    demoModeBadge: string;
    liveScanBadge: string;
    ourSuggestionLabel: string;
    nextStepLabel: string;
    recommendedDoctorsTitle: string;
    verifiedListingLabel: string;
    viewDetailsBtn: string;
    getDirectionsBtn: string;
    viewAllBtn: string;
    showLessBtn: string;
    modalCloseBtn: string;
    clinicAddressLabel: string;
    clinicTimingsLabel: string;
    clinicPhoneLabel: string;
    clinicAreaLabel: string;
    clinicWhyRecommendedLabel: string;
    notListedLabel: string;
    setReminderToggleLabel: string;
    reminderOffHint: string;
    timeframe7Days: string;
    timeframe14Days: string;
    timeframe6Months: string;
    reminderConfirmedMsg: string;
    analyzingPhotoShort: string;
    resultCardDisclaimer: string;
    highRiskAlertText: string;
    urduVoiceFallbackNotice: string;
    ttsUnsupportedNotice: string;
    verifyDetailsNote: string;
    sidebarTaglineTop: string;
    sidebarTaglineBottom: string;
    navLockedHint: string;
    helperNeedBoth: string;
    helperNeedPhoto: string;
    helperNeedCity: string;
    retryCountdownTemplate: string;
    tryAgainBtn: string;
    quotaErrorFriendly: string;
    genericScreenErrorFriendly: string;
    sampleDemoResultBadge: string;
    sampleDemoResultNote: string;
    findDoctorsOnMapsBtn: string;
    doctorsFallbackNotice: string;
    voiceUsingLabel: string;
    noUrduHindiVoiceNotice: string;
    missingHindiSpeechNotice: string;
  }
> = {
  ur: {
    brandPrimary: "اورل اسکین اے آئی",
    brandSecondary: "OralScan AI",
    navHome: "ہوم",
    navScan: "اسکین",
    navDoctors: "ڈاکٹرز",
    navChat: "چیٹ",
    navReminder: "ریمائنڈر",
    heroBadge: "اے آئی پر مبنی منہ کی صحت اسکریننگ",
    heroTitle: "اورل اسکین اے آئی — اسکین کریں۔ پہچانیں۔ عمل کریں۔",
    heroTagline: "منہ کے کینسر سے بروقت آگاہی، محفوظ مستقبل۔",
    heroSubtitle:
      "تصویر، چند آسان سوالات اور آواز کی مدد سے منہ کے زخموں یا تبدیلیوں کی ابتدائی جانچ کریں اور اپنے شہر میں مستند ڈاکٹر تلاش کریں۔",
    heroStartCta: "اسکریننگ شروع کریں",
    heroHowItWorksCta: "یہ کیسے کام کرتا ہے",
    heroUploadCta: "تصویر اپلوڈ کریں",
    howItWorksTitle: "یہ کیسے کام کرتا ہے؟",
    howItWorksSteps: [
      { title: "تصویر اپلوڈ کریں", subtitle: "منہ کی واضح تصویر" },
      { title: "مقام بتائیں", subtitle: "اپنا شہر منتخب کریں" },
      { title: "مختصر علامات", subtitle: "۳ آسان سوالات" },
      { title: "اے آئی نتیجہ", subtitle: "خطرے کا درجہ اور آواز" },
      { title: "ڈاکٹرز اور چیٹ", subtitle: "مستند معائنہ اور فالو اپ" },
    ],
    stepLabels: [
      "تصویر اور شہر",
      "علامات کے سوالات",
      "اسکریننگ نتیجہ",
      "قریبی ڈاکٹرز",
      "فالو اپ اور چیٹ",
    ],
    uploadCardTitle: "تصویر اپلوڈ کریں",
    resultCardTitle: "اسکریننگ نتیجہ",
    analysisReadyChip: "تجزیہ تیار ہے",
    awaitingPhotoChip: "تصویر کا انتظار",
    emptyResultTitle: "شروع کرنے کے لیے تصویر اپلوڈ کریں",
    emptyResultSubtitle:
      "تصویر اور شہر منتخب کر کے اگلا مرحلہ مکمل کریں۔ یہاں آپ کو خطرے کا درجہ، واضح وضاحت اور آواز میں سننے کا بٹن ملے گا۔",
    step1Title: "تصویر اپلوڈ کریں",
    step1Subtitle:
      "منہ کے اندر متاثرہ حصے (زبان، گال کے اندرونی حصے یا مسوڑھوں) کی واضح تصویر بنائیں یا گیلری سے منتخب کریں۔",
    uploadBoxTitle: "تصویر یہاں کھینچ کر لائیں یا منتخب کریں",
    uploadBoxHint: "تصویری فارمیٹ · زیادہ سے زیادہ ۵ میگا بائٹ",
    takePhotoBtn: "کیمرہ کھولیں",
    chooseFileBtn: "فائل منتخب کریں",
    trySampleBtn: "نمونہ تصویر آزمائیں",
    changePhotoBtn: "تصویر بدلیں",
    removePhotoBtn: "تصویر ہٹائیں",
    photoTipsTitle: "بہتر تصویر کے لیے ہدایات",
    photoTips: [
      "صاف روشنی یا فلیش کا استعمال کریں تاکہ زخم یا نشان واضح نظر آئے۔",
      "کیمرے کو منہ کے قریب رکھیں مگر تصویر دھندلی نہ ہو۔",
      "منہ پورا کھولیں اور متاثرہ جگہ کو فوکس میں رکھیں۔",
    ],
    citySectionTitle: "اپنا شہر یا علاقہ منتخب کریں",
    cityDropdownLabel: "فہرست سے شہر منتخب کریں",
    cityCustomPlaceholder: "یا علاقے / شہر کا نام لکھیں یا مائیک سے بولیں...",
    useLocationBtn: "میرا مقام استعمال کریں",
    locatingText: "مقام تلاش کیا جا رہا ہے...",
    speakCityHint: "آواز سے شہر بتائیں",
    step2Title: "علامات اور عادات کے ۳ مختصر سوالات",
    step2Subtitle: "درست ابتدائی رہنمائی کے لیے براہِ کرم ان تین سوالات کا جواب دیں۔",
    q1Label: "۱. یہ زخم یا نشان کتنے عرصے سے ہے؟",
    q1Options: [
      { value: "< 1 week", label: "۱ ہفتے سے کم" },
      { value: "1-2 weeks", label: "۱ سے ۲ ہفتے" },
      { value: "> 2 weeks", label: "۲ ہفتوں سے زیادہ" },
    ],
    q2Label: "۲. کیا درد، خون آنا، یا نگلنے / منہ کھولنے میں مشکل ہے؟",
    q2Options: [
      { value: "yes", label: "ہاں" },
      { value: "no", label: "نہیں" },
    ],
    q3Label: "۳. کیا آپ تمباکو، پان، چھالیہ، گٹکا، نسوار یا سگریٹ استعمال کرتے ہیں؟",
    q3Options: [
      { value: "yes", label: "ہاں" },
      { value: "no", label: "نہیں" },
    ],
    backBtn: "واپس جائیں",
    nextBtn: "آگے بڑھیں",
    startScreeningBtn: "اسکریننگ شروع کریں",
    analyzingTitle: "آپ کی تصویر کا تجزیہ ہو رہا ہے...",
    analyzingSubtitle:
      "اے آئی بصری تجزیہ اور طبی رہنمائی کی مدد سے ابتدائی اسکریننگ رپورٹ تیار کی جا رہی ہے۔",
    step3Title: "ابتدائی اسکریننگ کا نتیجہ",
    newScreeningBtn: "نئی اسکریننگ کریں",
    riskBadges: {
      1: {
        title: "درجہ ۱: کم خطرہ — معمولی حالت",
        subtitle: "کوئی نمایاں انتباہی علامت نہیں — احتیاط اور صفائی جاری رکھیں",
      },
      2: {
        title: "درجہ ۲: درمیانہ خطرہ — معمولی تبدیلی",
        subtitle: "ہلکی تبدیلی یا انتباہی علامات — قریبی ڈینٹسٹ سے معائنہ کروائیں",
      },
      3: {
        title: "درجہ ۳: زیادہ خطرہ — انتباہی علامات",
        subtitle: "فوری توجہ درکار — مستند ڈاکٹر یا ڈینٹسٹ سے جلد معائنہ کروائیں",
      },
    },
    listenBtn: "آواز میں سنیں",
    pauseBtn: "روکیں",
    resumeBtn: "جاری رکھیں",
    stopBtn: "بند کریں",
    speakingStatus: "آواز میں پڑھا جا رہا ہے",
    observationsTitle: "اہم مشاہدات",
    nextStepsTitle: "تجویز کردہ اگلے اقدامات",
    specialistTitle: "موزوں طبی ماہر",
    sourcesTitle: "طبی معلوماتی حوالہ جات",
    step4Title: "قریبی ڈاکٹرز اور ہسپتال",
    step4Subtitle: "آپ کے منتخب کردہ شہر اور خطرے کی سطح کے مطابق مستند کلینکس اور ہسپتال",
    loadingDoctors: "آپ کے شہر میں مستند ڈاکٹرز اور ہسپتال تلاش کیے جا رہے ہیں...",
    refreshDoctorsBtn: "فہرست تازہ کریں",
    viewOnMapsBtn: "گوگل میپس پر دیکھیں",
    noDoctorsFound: "اس علاقے کے لیے نتائج دستیاب نہیں ہو سکے۔ براہ کرم قریبی بڑے شہر کا نام لکھ کر دوبارہ کوشش کریں۔",
    step5Title: "فالو اپ ریمائنڈر اور اے آئی چیٹ",
    reminderTitle: "فالو اپ ریمائنڈر لگائیں",
    reminderSubtitle:
      "اگر زخم یا نشان برقرار رہے تو وقت پر دوبارہ معائنے کے لیے ۷ یا ۱۴ دن کا ریمائنڈر محفوظ کریں۔",
    set7DayBtn: "۷ دن کا ریمائنڈر لگائیں",
    set14DayBtn: "۱۴ دن کا ریمائنڈر لگائیں",
    reminderActiveLabel: "فعال فالو اپ ریمائنڈر",
    downloadCalendarBtn: "کیلنڈر فائل ڈاؤن لوڈ کریں",
    clearReminderBtn: "ریمائنڈر ختم کریں",
    chatTitle: "مزید سوالات پوچھیں (ٹیکسٹ یا آواز سے)",
    chatSubtitle:
      "اپنی رپورٹ، زخم کی دیکھ بھال، تمباکو/گٹکا چھوڑنے، یا ڈاکٹر کے معائنے کے بارے میں اردو یا انگریزی میں سوال پوچھیں۔",
    chatPlaceholder: "اپنا سوال لکھیں یا مائیک دبا کر بولیں...",
    sendBtn: "بھیجیں",
    micSpeakLabel: "بولیں",
    micStopLabel: "بند کریں",
    micStartTitle: "آواز سے بولیں",
    micStopTitle: "ریکارڈنگ بند کریں",
    micUnsupported: "اس براؤزر میں آواز سے لکھنے (Voice Input) کی سہولت دستیاب نہیں ہے۔",
    listeningNow: "سن رہے ہیں... اب بولیں",
    chatEmptyHint: "مثال کے طور پر آپ یہ سوالات پوچھ سکتے ہیں:",
    quickPrompts: [
      "معائنے سے پہلے ڈاکٹر سے کیا پوچھنا چاہیے؟",
      "پان، گٹکا یا چھالیہ چھوڑنے کے لیے عملی مشورے دیں۔",
      "منہ کے زخم کو آرام دینے کے لیے گھر میں کیا احتیاط کریں؟",
    ],
    validationPhoto: "براہِ کرم آگے بڑھنے سے پہلے منہ کی تصویر اپلوڈ کریں۔",
    validationCity: "براہِ کرم اپنا شہر یا علاقہ درج کریں۔",
    validationAnswers: "براہِ کرم تینوں سوالات کے جوابات منتخب کریں۔",
    validationFileSize: "تصویر کا سائز ۵ میگا بائٹ سے کم ہونا چاہیے۔ براہِ کرم چھوٹی تصویر منتخب کریں۔",
    privacyNote: "آپ کی تصویر صرف اسی اسکریننگ تجزیے کے لیے استعمال ہوتی ہے اور سرور پر مستقل محفوظ نہیں کی جاتی۔",
    features: [
      {
        title: "اے آئی پر مبنی تجزیہ",
        description: "جدید بصری جانچ اور علامات کی بنیاد پر فوری ابتدائی اسکریننگ۔",
      },
      {
        title: "ابتدائی خطرے کی آگاہی",
        description: "کم، درمیانے اور زیادہ خطرے کے واضح درجات اور اردو آواز میں وضاحت۔",
      },
      {
        title: "مستند ڈاکٹرز کی رہنمائی",
        description: "پاکستان کے شہروں میں قریبی ڈینٹسٹ، اورل سرجن اور ہسپتال تلاش کریں۔",
      },
    ],
    yourScanResultTitle: "آپ کا اسکین نتیجہ",
    demoModeBadge: "ڈیمو موڈ",
    liveScanBadge: "لائیو اسکین",
    ourSuggestionLabel: "ہمارا مشورہ",
    nextStepLabel: "اگلا قدم",
    recommendedDoctorsTitle: "تجویز کردہ ڈاکٹرز",
    verifiedListingLabel: "مصدقہ مرکز",
    viewDetailsBtn: "تفصیلات دیکھیں",
    getDirectionsBtn: "گوگل میپس",
    viewAllBtn: "سب دیکھیں ←",
    showLessBtn: "کم دیکھیں",
    modalCloseBtn: "بند کریں",
    clinicAddressLabel: "پتہ",
    clinicTimingsLabel: "اوقاتِ کار",
    clinicPhoneLabel: "فون نمبر",
    clinicAreaLabel: "علاقہ",
    clinicWhyRecommendedLabel: "تجویز کی وجہ",
    notListedLabel: "درج نہیں",
    setReminderToggleLabel: "ریمائنڈر لگائیں",
    reminderOffHint: "اپنا فالو اپ چیک یاد رکھنے کے لیے ریمائنڈر سوئچ آن کریں۔",
    timeframe7Days: "۷ دن",
    timeframe14Days: "۱۴ دن",
    timeframe6Months: "۶ ماہ",
    reminderConfirmedMsg: "ریمائنڈر محفوظ ہو گیا! آپ کیلنڈر فائل بھی ڈاؤن لوڈ کر سکتے ہیں۔",
    analyzingPhotoShort: "آپ کی تصویر کا تجزیہ ہو رہا ہے...",
    resultCardDisclaimer:
      "یہ صرف ابتدائی اسکریننگ ہے، حتمی تشخیص نہیں۔ مستند ڈاکٹر یا ڈینٹسٹ سے معائنہ ضرور کروائیں۔",
    highRiskAlertText: "براہ کرم جلد از جلد ڈاکٹر یا ڈینٹسٹ سے ملیں",
    urduVoiceFallbackNotice:
      "اس ڈیوائس پر اردو آواز دستیاب نہیں، اس لیے ہندی آواز میں مکمل ترجمہ سنایا جا رہا ہے۔",
    ttsUnsupportedNotice: "اس براؤزر میں آواز میں سننے کی سہولت دستیاب نہیں ہے۔",
    verifyDetailsNote: "تشریف لے جانے سے پہلے تفصیلات کی تصدیق کر لیں۔",
    sidebarTaglineTop: "بہتر دیکھ بھال۔",
    sidebarTaglineBottom: "صحت مند مسکراہٹیں۔",
    navLockedHint: "پہلے اسکریننگ مکمل کریں",
    helperNeedBoth: "آگے بڑھنے کے لیے تصویر اور شہر دونوں کا انتخاب ضروری ہے۔",
    helperNeedPhoto: "آگے بڑھنے کے لیے براہِ کرم منہ کی تصویر اپلوڈ یا منتخب کریں۔",
    helperNeedCity: "آگے بڑھنے کے لیے براہِ کرم اپنا شہر یا علاقہ منتخب کریں۔",
    retryCountdownTemplate: "{s} سیکنڈ میں دوبارہ کوشش ہو رہی ہے...",
    tryAgainBtn: "دوبارہ کوشش کریں",
    quotaErrorFriendly:
      "اس وقت اے آئی سروس پر زیادہ رش کی وجہ سے عارضی تعطل ہے۔ براہِ کرم چند لمحے بعد دوبارہ کوشش کریں۔",
    genericScreenErrorFriendly:
      "ابھی اسکریننگ مکمل نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔",
    sampleDemoResultBadge: "نمونہ ڈیمو نتیجہ",
    sampleDemoResultNote:
      "لائیو اے آئی عارضی طور پر دستیاب نہیں تھا، اس لیے جانچ کے لیے نمونہ ڈیمو نتیجہ دکھایا جا رہا ہے۔",
    findDoctorsOnMapsBtn: "گوگل میپس پر ڈاکٹرز تلاش کریں",
    doctorsFallbackNotice:
      "اس وقت قریبی ڈاکٹرز کی لائیو فہرست لوڈ نہیں ہو سکی، لیکن آپ کا اسکریننگ نتیجہ محفوظ ہے۔ نیچے دیے گئے لنک سے اپنے شہر میں گوگل میپس پر ڈاکٹرز تلاش کریں۔",
    voiceUsingLabel: "استعمال شدہ آواز:",
    noUrduHindiVoiceNotice:
      "اس ڈیوائس پر اردو یا ہندی آواز دستیاب نہیں ہے، اس لیے آڈیو پلے بیک دستیاب نہیں۔",
    missingHindiSpeechNotice:
      "ہندی آواز کے لیے اس جواب کا صوتی متن دستیاب نہیں ہے۔",
  },
  en: {
    brandPrimary: "OralScan AI",
    brandSecondary: "اورل اسکین اے آئی",
    navHome: "Home",
    navScan: "Scan",
    navDoctors: "Find Doctors",
    navChat: "Chat",
    navReminder: "Reminder",
    heroBadge: "AI-Powered Oral Health Screening",
    heroTitle: "OralScan AI — Scan. Detect. Take Action.",
    heroTagline: "Early oral awareness for healthier smiles across Pakistan.",
    heroSubtitle:
      "Screen mouth sores or mucosal changes with guided photography, quick symptom checks, voice assistance, and verified clinics across Pakistan.",
    heroStartCta: "Start Screening",
    heroHowItWorksCta: "How It Works",
    heroUploadCta: "Upload Image",
    howItWorksTitle: "How It Works?",
    howItWorksSteps: [
      { title: "Upload Image", subtitle: "Clear mouth photo" },
      { title: "Share Location", subtitle: "Pick your city" },
      { title: "Quick Symptoms", subtitle: "3 short questions" },
      { title: "Get AI Result", subtitle: "Risk & voice guide" },
      { title: "Doctors & Follow-Up Chat", subtitle: "Local clinics & chat" },
    ],
    stepLabels: [
      "Photo & City",
      "Symptoms",
      "AI Result",
      "Nearby Doctors",
      "Follow-Up & Chat",
    ],
    uploadCardTitle: "Upload Image",
    resultCardTitle: "Screening Result",
    analysisReadyChip: "Analysis Ready",
    awaitingPhotoChip: "Awaiting Photo",
    emptyResultTitle: "Upload an image to get started",
    emptyResultSubtitle:
      "Upload an oral photo and choose your city to continue. Your risk badge, clear explanation, and voice playback controls will appear here.",
    step1Title: "Upload Image",
    step1Subtitle:
      "Take or upload a clear, well-lit photo of the inside of your mouth (tongue, inner cheek, gums, or palate).",
    uploadBoxTitle: "Drag & drop your oral photo here",
    uploadBoxHint: "Supported: JPG, PNG · Max 5MB",
    takePhotoBtn: "Open Camera",
    chooseFileBtn: "Choose File",
    trySampleBtn: "Try Sample Image",
    changePhotoBtn: "Change Photo",
    removePhotoBtn: "Remove Photo",
    photoTipsTitle: "Tips for a Clear Photo",
    photoTips: [
      "Use bright daylight or your phone flash so the sore or patch is clearly visible.",
      "Hold the camera steady and close enough without blurring.",
      "Open your mouth wide and center the affected area.",
    ],
    citySectionTitle: "Select Your City or Area in Pakistan",
    cityDropdownLabel: "Choose from list",
    cityCustomPlaceholder: "Or type your area/city or use microphone...",
    useLocationBtn: "Use My Location",
    locatingText: "Detecting location...",
    speakCityHint: "Speak city name",
    step2Title: "3 Quick Symptom & Habit Questions",
    step2Subtitle: "Answer these three brief questions to calibrate your screening risk.",
    q1Label: "1. How long has this sore or patch been present?",
    q1Options: [
      { value: "< 1 week", label: "< 1 week" },
      { value: "1-2 weeks", label: "1–2 weeks" },
      { value: "> 2 weeks", label: "More than 2 weeks" },
    ],
    q2Label: "2. Do you have pain, bleeding, or difficulty swallowing or opening your mouth?",
    q2Options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
    q3Label: "3. Do you use tobacco, paan, chalia (betel nut), gutka, naswar, or cigarettes?",
    q3Options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
    backBtn: "Back",
    nextBtn: "Continue",
    startScreeningBtn: "Run Oral Screening",
    analyzingTitle: "Analyzing your photo...",
    analyzingSubtitle:
      "Running multimodal oral screening and clinical guideline grounding.",
    step3Title: "Screening Result",
    newScreeningBtn: "New Screening",
    riskBadges: {
      1: {
        title: "Level 1: Low Risk",
        subtitle: "No notable warning signs — maintain oral hygiene and monitor",
      },
      2: {
        title: "Level 2: Moderate Risk",
        subtitle: "Mild warning signs noted — schedule a dental checkup soon",
      },
      3: {
        title: "Level 3: High Risk — Warning Signs",
        subtitle: "Prompt evaluation recommended — see a doctor or dentist soon",
      },
    },
    listenBtn: "Listen to Result",
    pauseBtn: "Pause",
    resumeBtn: "Resume",
    stopBtn: "Stop",
    speakingStatus: "Speaking aloud",
    observationsTitle: "Key Observations",
    nextStepsTitle: "Recommended Next Steps",
    specialistTitle: "Recommended Specialist",
    sourcesTitle: "Clinical References",
    step4Title: "Nearby Doctors & Hospitals",
    step4Subtitle: "Verified clinics and hospitals in your selected Pakistani city matching your risk level",
    loadingDoctors: "Searching verified doctors and hospitals in your city...",
    refreshDoctorsBtn: "Refresh List",
    viewOnMapsBtn: "View on Google Maps",
    noDoctorsFound: "No specific clinics were returned for this area. Try entering a major nearby city.",
    step5Title: "Follow-Up Reminder & Interactive AI Chat",
    reminderTitle: "Set Follow-Up Reminder",
    reminderSubtitle:
      "Schedule a 7-day or 14-day alert so you remember to re-check healing or visit a specialist.",
    set7DayBtn: "Set 7-Day Reminder",
    set14DayBtn: "Set 14-Day Reminder",
    reminderActiveLabel: "Active Follow-Up Reminder",
    downloadCalendarBtn: "Download Calendar (.ics)",
    clearReminderBtn: "Clear Reminder",
    chatTitle: "Follow-Up Questions (Text or Voice)",
    chatSubtitle:
      "Ask questions about your screening result, preparing for your dental visit, or quitting paan/gutka/tobacco.",
    chatPlaceholder: "Type your question or tap the mic to speak...",
    sendBtn: "Send",
    micSpeakLabel: "Speak",
    micStopLabel: "Stop",
    micStartTitle: "Speak with microphone",
    micStopTitle: "Stop recording",
    micUnsupported: "Voice input is not supported in this browser.",
    listeningNow: "Listening... speak now",
    chatEmptyHint: "You can ask questions such as:",
    quickPrompts: [
      "What questions should I ask my dentist or oral surgeon?",
      "How can I safely quit paan, chalia, gutka, or naswar?",
      "What gentle care helps while waiting for a dental appointment?",
    ],
    validationPhoto: "Please upload or capture an oral photo before continuing.",
    validationCity: "Please enter or select your city in Pakistan.",
    validationAnswers: "Please answer all three questions before continuing.",
    validationFileSize: "Image must be 5MB or smaller. Please choose a smaller photo.",
    privacyNote: "Your photo is processed solely for this screening and is not permanently stored on the server.",
    features: [
      {
        title: "AI-Powered Analysis",
        description: "Multimodal visual review combined with your symptoms and oral health habits.",
      },
      {
        title: "Early Risk Awareness",
        description: "Clear low, moderate, and high risk guidance with voice playback in Urdu and English.",
      },
      {
        title: "Smart Doctor Suggestions",
        description: "Grounded dental clinics, oral surgeons, and hospitals across cities in Pakistan.",
      },
    ],
    yourScanResultTitle: "Your Scan Result",
    demoModeBadge: "Demo Mode",
    liveScanBadge: "Live Scan",
    ourSuggestionLabel: "Our Suggestion",
    nextStepLabel: "Next Step",
    recommendedDoctorsTitle: "Recommended Doctors",
    verifiedListingLabel: "Verified Listing",
    viewDetailsBtn: "View Details",
    getDirectionsBtn: "Google Maps",
    viewAllBtn: "View All →",
    showLessBtn: "Show Less",
    modalCloseBtn: "Close",
    clinicAddressLabel: "Address",
    clinicTimingsLabel: "Timings",
    clinicPhoneLabel: "Phone",
    clinicAreaLabel: "Area",
    clinicWhyRecommendedLabel: "Why Recommended",
    notListedLabel: "Not listed",
    setReminderToggleLabel: "Set Reminder",
    reminderOffHint: "Turn on the reminder switch to schedule your oral health follow-up.",
    timeframe7Days: "7 Days",
    timeframe14Days: "14 Days",
    timeframe6Months: "6 Months",
    reminderConfirmedMsg: "Reminder saved! You can also download the calendar (.ics) alert.",
    analyzingPhotoShort: "Analyzing your photo...",
    resultCardDisclaimer:
      "Preliminary screening only, not a final diagnosis. Please consult a qualified doctor or dentist.",
    highRiskAlertText: "Please see a doctor or dentist as soon as possible",
    urduVoiceFallbackNotice:
      "No Urdu voice is installed on this device; reading the full spoken response using the Hindi (hi-IN) voice.",
    ttsUnsupportedNotice: "Voice playback is not supported in this browser.",
    verifyDetailsNote: "Please verify details before visiting.",
    sidebarTaglineTop: "SMARTER CARE.",
    sidebarTaglineBottom: "HEALTHIER SMILES.",
    navLockedHint: "Complete screening first",
    helperNeedBoth: "Upload a photo and select your city to continue.",
    helperNeedPhoto: "Upload or select an oral photo to continue.",
    helperNeedCity: "Enter or select your city in Pakistan to continue.",
    retryCountdownTemplate: "Retrying in {s}s...",
    tryAgainBtn: "Try Again",
    quotaErrorFriendly:
      "The AI screening service is temporarily busy due to rate limits. Please wait a moment and try again.",
    genericScreenErrorFriendly:
      "We could not complete your screening right now. Please try again.",
    sampleDemoResultBadge: "Sample demo result",
    sampleDemoResultNote:
      "Live AI was temporarily unavailable, so a pre-written sample demo result is shown for testing.",
    findDoctorsOnMapsBtn: "Find doctors on Google Maps",
    doctorsFallbackNotice:
      "Live nearby doctor search could not be loaded right now, but your risk screening result is shown above. Use the link below to find doctors on Google Maps for your selected city.",
    voiceUsingLabel: "Voice:",
    noUrduHindiVoiceNotice:
      "No Urdu or Hindi voice is installed on this device, so audio playback is unavailable.",
    missingHindiSpeechNotice:
      "Spoken Hindi text is unavailable for this response.",
  },
};

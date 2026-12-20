// Curated list of well-known public/teaching hospitals, dental institutes and
// cancer centres in major Pakistani cities. Only institution names are stored
// (no phone numbers / ratings) because those change; users verify on Google Maps.

export type FacilityKind = "oral" | "tertiary" | "cancer";

export interface Facility {
  name: string;
  kind: FacilityKind;
  note?: string; // short extra context (English)
}

export interface CityEntry {
  city: string; // display name
  aliases: string[]; // lowercase match tokens
  facilities: Facility[];
}

export const CITY_DATA: CityEntry[] = [
  {
    city: "Karachi",
    aliases: ["karachi", "clifton", "gulshan-e-iqbal", "gulistan-e-jauhar", "korangi", "north nazimabad", "saddar", "defence, karachi"],
    facilities: [
      { name: "Dr. Ishrat-ul-Ebad Khan Institute of Oral Health Sciences (Dow)", kind: "oral" },
      { name: "Altamash Institute of Dental Medicine", kind: "oral" },
      { name: "Dow University Hospital (Ojha Campus)", kind: "tertiary" },
      { name: "Jinnah Postgraduate Medical Centre (JPMC)", kind: "tertiary" },
      { name: "Aga Khan University Hospital", kind: "tertiary" },
      { name: "Liaquat National Hospital", kind: "tertiary" },
      { name: "Civil Hospital Karachi", kind: "tertiary" },
      { name: "Indus Hospital", kind: "tertiary" },
      { name: "KIRAN Hospital (Karachi Institute of Radiotherapy and Nuclear Medicine)", kind: "cancer" },
    ],
  },
  {
    city: "Hyderabad",
    aliases: ["hyderabad", "qasimabad", "latifabad", "jamshoro"],
    facilities: [
      { name: "LUMHS Dental Hospital, Jamshoro", kind: "oral" },
      { name: "Liaquat University Hospital Hyderabad", kind: "tertiary" },
      { name: "Liaquat University of Medical & Health Sciences (LUMHS), Jamshoro", kind: "tertiary" },
      { name: "Isra University Hospital, Hyderabad", kind: "tertiary" },
      { name: "NIMRA Cancer Hospital, Jamshoro", kind: "cancer" },
    ],
  },
  {
    city: "Lahore",
    aliases: ["lahore", "gulberg", "johar town", "model town", "dha lahore"],
    facilities: [
      { name: "Punjab Dental Hospital (de'Montmorency College of Dentistry)", kind: "oral" },
      { name: "Mayo Hospital Lahore", kind: "tertiary" },
      { name: "Jinnah Hospital Lahore", kind: "tertiary" },
      { name: "Lahore General Hospital", kind: "tertiary" },
      { name: "Services Hospital Lahore", kind: "tertiary" },
      { name: "Sheikh Zayed Hospital Lahore", kind: "tertiary" },
      { name: "Shaukat Khanum Memorial Cancer Hospital", kind: "cancer" },
      { name: "INMOL Cancer Hospital (Institute of Nuclear Medicine & Oncology)", kind: "cancer" },
    ],
  },
  {
    city: "Islamabad / Rawalpindi",
    aliases: ["islamabad", "rawalpindi", "pindi", "f-10", "g-9", "bahria town"],
    facilities: [
      { name: "Islamic International Dental Hospital, Islamabad", kind: "oral" },
      { name: "Armed Forces Institute of Dentistry (AFID), Rawalpindi", kind: "oral" },
      { name: "Pakistan Institute of Medical Sciences (PIMS), Islamabad", kind: "tertiary" },
      { name: "Shifa International Hospital, Islamabad", kind: "tertiary" },
      { name: "Holy Family Hospital, Rawalpindi", kind: "tertiary" },
      { name: "Benazir Bhutto Hospital, Rawalpindi", kind: "tertiary" },
      { name: "NORI Hospital (Nuclear Medicine, Oncology & Radiotherapy Institute), Islamabad", kind: "cancer" },
    ],
  },
  {
    city: "Peshawar",
    aliases: ["peshawar", "hayatabad", "kpk", "khyber pakhtunkhwa"],
    facilities: [
      { name: "Khyber College of Dentistry / Khyber Teaching Hospital", kind: "oral" },
      { name: "Lady Reading Hospital, Peshawar", kind: "tertiary" },
      { name: "Hayatabad Medical Complex, Peshawar", kind: "tertiary" },
      { name: "Rehman Medical Institute, Peshawar", kind: "tertiary" },
      { name: "IRNUM Cancer Hospital (Institute of Radiotherapy & Nuclear Medicine), Peshawar", kind: "cancer" },
    ],
  },
  {
    city: "Quetta",
    aliases: ["quetta", "balochistan"],
    facilities: [
      { name: "Bolan Medical Complex Hospital (BMCH), Quetta", kind: "tertiary" },
      { name: "Sandeman Provincial Hospital, Quetta", kind: "tertiary" },
      { name: "CMH Quetta", kind: "tertiary" },
      { name: "BINO Cancer Hospital (Balochistan Institute of Nuclear Medicine & Oncology), Quetta", kind: "cancer" },
    ],
  },
  {
    city: "Multan",
    aliases: ["multan"],
    facilities: [
      { name: "Nishtar Institute of Dentistry, Multan", kind: "oral" },
      { name: "Nishtar Hospital, Multan", kind: "tertiary" },
      { name: "MINAR Cancer Hospital (Multan Institute of Nuclear Medicine & Radiotherapy)", kind: "cancer" },
    ],
  },
  {
    city: "Faisalabad",
    aliases: ["faisalabad", "lyallpur"],
    facilities: [
      { name: "Allied Hospital, Faisalabad", kind: "tertiary" },
      { name: "District Headquarter (DHQ) Hospital, Faisalabad", kind: "tertiary" },
      { name: "Madinah Teaching Hospital, Faisalabad", kind: "tertiary" },
    ],
  },
  {
    city: "Bahawalpur",
    aliases: ["bahawalpur"],
    facilities: [
      { name: "Bahawal Victoria Hospital, Bahawalpur", kind: "tertiary" },
    ],
  },
  {
    city: "Abbottabad",
    aliases: ["abbottabad"],
    facilities: [
      { name: "Ayub Teaching Hospital, Abbottabad", kind: "tertiary" },
      { name: "INOR Cancer Hospital (Institute of Nuclear Medicine & Oncology), Abbottabad", kind: "cancer" },
    ],
  },
  {
    city: "Sukkur",
    aliases: ["sukkur"],
    facilities: [
      { name: "Ghulam Muhammad Mahar Medical College Teaching Hospital, Sukkur", kind: "tertiary" },
    ],
  },
  {
    city: "Larkana",
    aliases: ["larkana"],
    facilities: [
      { name: "Chandka Medical College Hospital, Larkana", kind: "tertiary" },
    ],
  },
  {
    city: "Nawabshah",
    aliases: ["nawabshah", "shaheed benazirabad"],
    facilities: [
      { name: "Peoples University of Medical & Health Sciences Hospital, Nawabshah", kind: "tertiary" },
    ],
  },
];

export function findCity(input: string): CityEntry | null {
  const q = input.toLowerCase();
  for (const entry of CITY_DATA) {
    if (entry.aliases.some((a) => q.includes(a))) return entry;
  }
  return null;
}

const COPY = {
  en: {
    type: { oral: "Dental / Oral & Maxillofacial", tertiary: "Teaching hospital (ENT, Oral Surgery OPD)", cancer: "Cancer & oncology centre" },
    reason: {
      oral: "Dental institute for oral lesions, persistent sores and routine oral examination.",
      tertiary: "Large hospital with ENT and oral/maxillofacial surgery departments for detailed examination.",
      cancer: "Specialised cancer centre for biopsy, diagnosis and treatment if needed.",
    },
    addr: (city: string) => `${city}, Pakistan — please verify OPD days and timings before visiting`,
  },
  ur: {
    type: { oral: "ڈینٹل / اورل اینڈ میگزیلو فیشل", tertiary: "ٹیچنگ ہسپتال (ای این ٹی، اورل سرجری او پی ڈی)", cancer: "کینسر اور آنکولوجی سینٹر" },
    reason: {
      oral: "منہ کے زخموں، مسلسل رہنے والے نشانات اور معمول کے معائنے کے لیے ڈینٹل ادارہ۔",
      tertiary: "ای این ٹی اور اورل سرجری کے شعبوں کے ساتھ بڑا ہسپتال، تفصیلی معائنے کے لیے۔",
      cancer: "ضرورت پڑنے پر بائیوپسی، تشخیص اور علاج کے لیے خصوصی کینسر سینٹر۔",
    },
    addr: (city: string) => `${city}، پاکستان — جانے سے پہلے او پی ڈی کے دن اور اوقات کی تصدیق کر لیں`,
  },
};

export function buildDoctorList(city: string, risk: 1 | 2 | 3, lang: "ur" | "en") {
  const entry = findCity(city);
  if (!entry) return { doctors: [], matchedCity: "" };

  const order: FacilityKind[] =
    risk === 3 ? ["cancer", "tertiary", "oral"] : risk === 2 ? ["oral", "tertiary", "cancer"] : ["oral", "tertiary"];
  const max = risk === 3 ? 6 : risk === 2 ? 5 : 4;
  const c = COPY[lang];

  const picked: Facility[] = [];
  for (const kind of order) {
    for (const f of entry.facilities) if (f.kind === kind) picked.push(f);
  }

  const doctors = picked.slice(0, max).map((f) => ({
    name: f.name,
    specialistType: c.type[f.kind],
    address: c.addr(entry.city),
    area: entry.city,
    reason: c.reason[f.kind],
    mapQuery: `${f.name} ${entry.city} Pakistan`,
  }));
  return { doctors, matchedCity: entry.city };
}

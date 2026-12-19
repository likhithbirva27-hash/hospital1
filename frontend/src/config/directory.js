// =====================================================================
// HealthCoCare — HOSPITALS, DOCTORS AND TREATMENT COSTS
// Everything in [square brackets] is a placeholder. Before launch:
//   - list ONLY hospitals that have signed an agreement with HealthCoCare
//   - list ONLY doctors who have agreed in writing to be shown on the site
//   - publish ONLY "from" prices that the hospital has confirmed in writing
// speciality / specialities use the treatment ids from config/media.js:
//   cardiac, orthopaedics, oncology, fertility, transplant, neuro, cosmetic, dental
// Text fields with { en, ar } are shown in the matching language.
//
// On a VPS with the backend, the team can manage these lists in the dashboard
// (/admin → Directory). As soon as a list has at least one published entry
// there, the website shows the dashboard list instead of the one below.
// =====================================================================

const hospital = (n, city, specialities) => ({
  id: `hospital-${n}`,
  name: `[Partner hospital ${n}]`,
  city,
  accreditation: ["[JCI / NABH]"],
  beds: "[beds]",
  since: "[year]",
  specialities,
  logo: "", // e.g. "/images/partners/hospital-name.png"
  about: {
    en: "[Two lines about the hospital: what it is known for and the international patient services it offers.]",
    ar: "[سطران عن المستشفى: ما يشتهر به وخدماته للمرضى الدوليين.]",
  },
  published: true,
});

export const HOSPITALS = [
  hospital(1, "[City 1]", ["cardiac", "orthopaedics", "oncology", "neuro"]),
  hospital(2, "[City 1]", ["transplant", "oncology", "cardiac"]),
  hospital(3, "[City 2]", ["orthopaedics", "neuro", "cosmetic"]),
  hospital(4, "[City 2]", ["fertility", "dental", "cosmetic"]),
  hospital(5, "[City 3]", ["cardiac", "transplant", "neuro"]),
  hospital(6, "[City 3]", ["oncology", "fertility", "orthopaedics"]),
];

const doctor = (n, speciality, hospitalId, titleEn, titleAr) => ({
  id: `doctor-${n}`,
  name: `[Dr. name ${n}]`,
  title: { en: titleEn, ar: titleAr },
  speciality,
  hospitalId,
  experience: "[years]",
  qualifications: "[Qualifications, e.g. MBBS, MS, MCh]",
  languages: "[Languages]",
  photo: "", // e.g. "/images/doctors/doctor-name.jpg"
  published: true,
});

export const DOCTORS = [
  doctor(1, "cardiac", "hospital-1", "[Senior consultant, cardiac surgery]", "[استشاري أول، جراحة القلب]"),
  doctor(2, "orthopaedics", "hospital-3", "[Director, joint replacement]", "[مدير، استبدال المفاصل]"),
  doctor(3, "oncology", "hospital-2", "[Consultant, surgical oncology]", "[استشاري، جراحة الأورام]"),
  doctor(4, "transplant", "hospital-5", "[Head, liver transplant]", "[رئيس، زراعة الكبد]"),
  doctor(5, "fertility", "hospital-4", "[Consultant, IVF and fertility]", "[استشارية، أطفال الأنابيب والخصوبة]"),
  doctor(6, "neuro", "hospital-3", "[Senior consultant, neurosurgery]", "[استشاري أول، جراحة الأعصاب]"),
];

const cost = (n, treatment, en, ar) => ({
  id: `cost-${n}`,
  treatment,
  procedure: { en, ar },
  priceFromUsd: "[price]",
  stayIndia: "[days]",
  stayHospital: "[days]",
  published: true,
});

export const COSTS = [
  cost(1, "cardiac", "Heart bypass surgery (CABG)", "جراحة المجازة القلبية"),
  cost(2, "cardiac", "Heart valve replacement", "استبدال صمام القلب"),
  cost(3, "orthopaedics", "Total knee replacement (one knee)", "استبدال كامل لمفصل الركبة (ركبة واحدة)"),
  cost(4, "orthopaedics", "Hip replacement", "استبدال مفصل الورك"),
  cost(5, "transplant", "Kidney transplant", "زراعة الكلى"),
  cost(6, "transplant", "Liver transplant", "زراعة الكبد"),
  cost(7, "oncology", "Cancer surgery", "جراحة الأورام"),
  cost(8, "fertility", "IVF cycle", "دورة أطفال الأنابيب"),
  cost(9, "neuro", "Spine surgery", "جراحة العمود الفقري"),
  cost(10, "dental", "Dental implant (per tooth)", "زراعة الأسنان (لكل سن)"),
];

import type { Locale } from "@/i18n/locale";

const messages = {
  title: ["Daily wellness check-in", "දෛනික සුවතා සටහන", "தினசரி நலப் பதிவு"],
  complete: ["Completed today", "අද සම්පූර්ණයි", "இன்று முடிந்தது"],
  incomplete: ["Not completed today", "අද සම්පූර්ණ කර නැත", "இன்று முடிக்கவில்லை"],
  edit: [
    "Update today’s check-in",
    "අද සටහන යාවත්කාලීන කරන්න",
    "இன்றைய பதிவைப் புதுப்பி",
  ],
  save: ["Save check-in", "සටහන සුරකින්න", "பதிவைச் சேமி"],
  saved: ["Check-in saved.", "සටහන සුරකින ලදී.", "பதிவு சேமிக்கப்பட்டது."],
  cancel: ["Cancel", "අවලංගු කරන්න", "ரத்துசெய்"],
  notes: ["Notes", "සටහන්", "குறிப்புகள்"],
  optionalNotes: [
    "Add optional notes",
    "කැමති නම් සටහන් එක් කරන්න",
    "விருப்பக் குறிப்புகளைச் சேர்",
  ],
  privacy: [
    "Notes are private to your account in LoadLens. Avoid including names or sensitive medical details.",
    "LoadLens හි සටහන් ඔබේ ගිණුමට පමණක් පෙනේ. නම් හෝ සංවේදී වෛද්‍ය විස්තර ඇතුළත් කිරීමෙන් වළකින්න.",
    "LoadLens இல் குறிப்புகள் உங்கள் கணக்கில் மட்டுமே தெரியும். பெயர்கள் அல்லது தனிப்பட்ட மருத்துவ விவரங்களைச் சேர்க்க வேண்டாம்.",
  ],
  history: ["Wellness history", "සුවතා ඉතිහාසය", "நலப் பதிவு வரலாறு"],
  trend: ["Wellness trend", "සුවතා ප්‍රවණතාව", "நலன் போக்கு"],
  seven: ["Last 7 days", "පසුගිය දින 7", "கடந்த 7 நாட்கள்"],
  thirty: ["Last 30 days", "පසුගිය දින 30", "கடந்த 30 நாட்கள்"],
  range: ["History period", "ඉතිහාස කාලය", "வரலாற்றுக் காலம்"],
  missing: ["No check-in", "සටහනක් නැත", "பதிவு இல்லை"],
  completed: ["Completed", "සම්පූර්ණයි", "முடிந்தது"],
  noData: [
    "Complete a check-in to see your ratings here.",
    "ඔබේ අගයන් මෙහි බැලීමට සටහනක් සම්පූර්ණ කරන්න.",
    "உங்கள் மதிப்பீடுகளைக் காண ஒரு பதிவை முடிக்கவும்.",
  ],
  gaps: [
    "Gaps show days without a check-in.",
    "හිඩැස්වලින් සටහන් නොකළ දින පෙන්වයි.",
    "பதிவில்லாத நாட்கள் இடைவெளிகளாகத் தெரியும்.",
  ],
  invalid: [
    "Choose one rating for all five questions.",
    "ප්‍රශ්න පහටම එක් අගය බැගින් තෝරන්න.",
    "ஐந்து கேள்விகளுக்கும் ஒவ்வொரு மதிப்பைத் தேர்ந்தெடு.",
  ],
  notesError: [
    "Use up to 1000 characters for notes.",
    "සටහන් සඳහා අක්ෂර 1000 දක්වා භාවිත කරන්න.",
    "குறிப்புகளுக்கு 1000 எழுத்துகள் வரை பயன்படுத்தவும்.",
  ],
  saveError: [
    "Couldn’t save your check-in. Try again.",
    "සටහන සුරැකිය නොහැක. නැවත උත්සාහ කරන්න.",
    "பதிவைச் சேமிக்க முடியவில்லை. மீண்டும் முயலவும்.",
  ],
  dayChanged: [
    "The day has changed. Review today’s check-in before saving.",
    "දිනය වෙනස් වී ඇත. සුරැකීමට පෙර අද සටහන පරීක්ෂා කරන්න.",
    "நாள் மாறிவிட்டது. சேமிப்பதற்கு முன் இன்றைய பதிவைச் சரிபார்.",
  ],
  loadError: [
    "Couldn’t load your check-ins.",
    "ඔබේ සටහන් ලබාගත නොහැක.",
    "உங்கள் பதிவுகளை ஏற்ற முடியவில்லை.",
  ],
  sleep_quality: ["Sleep quality", "නින්දේ ගුණාත්මකභාවය", "தூக்கத் தரம்"],
  muscle_soreness: ["Muscle soreness", "මාංශපේශි වේදනාව", "தசை வலி"],
  fatigue: ["Fatigue", "තෙහෙට්ටුව", "சோர்வு"],
  stress: ["Stress", "මානසික පීඩනය", "மன அழுத்தம்"],
  mood: ["Mood", "මනෝභාවය", "மனநிலை"],
  poorSleep: ["Very poor sleep", "ඉතා දුර්වල නින්ද", "மிக மோசமான தூக்கம்"],
  goodSleep: ["Very good sleep", "ඉතා හොඳ නින්ද", "மிக நல்ல தூக்கம்"],
  noSoreness: ["No soreness", "වේදනාව නැත", "வலி இல்லை"],
  highSoreness: ["Very sore", "ඉතා වේදනාකාරී", "மிக அதிக வலி"],
  noFatigue: ["Full of energy", "ශක්තියෙන් පිරුණු", "ஆற்றலுடன்"],
  highFatigue: ["Exhausted", "ඉතා තෙහෙට්ටුයි", "மிகவும் சோர்வாக"],
  noStress: ["Calm", "සන්සුන්", "அமைதியாக"],
  highStress: ["Very stressed", "ඉතා පීඩනයෙන්", "மிகுந்த மன அழுத்தம்"],
  lowMood: ["Very low mood", "ඉතා පහත් මනෝභාවය", "மிகத் தாழ்ந்த மனநிலை"],
  highMood: ["Very good mood", "ඉතා හොඳ මනෝභාවය", "மிக நல்ல மனநிலை"],
} as const;

export const scales = {
  sleep_quality: ["poorSleep", "goodSleep"],
  muscle_soreness: ["noSoreness", "highSoreness"],
  fatigue: ["noFatigue", "highFatigue"],
  stress: ["noStress", "highStress"],
  mood: ["lowMood", "highMood"],
} as const;

export function wellnessCopy(locale: Locale) {
  const index = locale === "en" ? 0 : locale === "si" ? 1 : 2;
  return (key: keyof typeof messages) => messages[key][index];
}

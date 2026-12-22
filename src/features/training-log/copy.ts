import type { Locale } from "@/i18n/config";
import { featureCopy } from "@/i18n/messages";
// Keep each message keyed for English, Sinhala and Tamil.
export const messages = {
  quickLog: ["Log training", "පුහුණුව සටහන් කරන්න", "பயிற்சியைப் பதிவு செய்"],
  duration: ["Duration (minutes)", "කාලය (මිනිත්තු)", "காலம் (நிமிடங்கள்)"],
  effort: [
    "How hard was the whole session?",
    "මුළු සැසිය කොපමණ අපහසුද?",
    "முழு அமர்வும் எவ்வளவு கடினமாக இருந்தது?",
  ],
  chooseEffort: [
    "Choose an effort level from 0 to 10.",
    "0 සිට 10 දක්වා උත්සාහ මට්ටමක් තෝරන්න.",
    "0 முதல் 10 வரை முயற்சி அளவைத் தேர்ந்தெடு.",
  ],
  sessionLoad: ["Session load", "සැසි බර", "அமர்வுச் சுமை"],
  units: ["AU", "AU", "AU"],
  sessionTime: [
    "Session date and time (Sri Lanka)",
    "සැසි දිනය සහ වේලාව (ශ්‍රී ලංකාව)",
    "அமர்வு தேதி மற்றும் நேரம் (இலங்கை)",
  ],
  activityType: ["Activity type", "ක්‍රියාකාරකම් වර්ගය", "செயல்பாட்டு வகை"],
  trainingNotes: ["Notes", "සටහන්", "குறிப்புகள்"],
  plan: ["Planned session", "සැලසුම් කළ සැසිය", "திட்டமிட்ட அமர்வு"],
  noPlan: ["No planned session", "සැලසුම් කළ සැසියක් නැත", "திட்டமிட்ட அமர்வு இல்லை"],
  planUnavailable: [
    "Couldn’t load planned sessions.",
    "සැලසුම් කළ සැසි ලබාගත නොහැකි විය.",
    "திட்டமிட்ட அமர்வுகளை ஏற்ற முடியவில்லை.",
  ],
  sharedPlan: [
    "Linking a team session shares the session metrics with that team. Your notes stay private.",
    "කණ්ඩායම් සැසියක් සම්බන්ධ කළ විට සැසි මිනුම් කණ්ඩායම සමඟ බෙදා ගනී. ඔබගේ සටහන් පෞද්ගලිකයි.",
    "அணி அமர்வை இணைத்தால் அமர்வு அளவுகள் அணியுடன் பகிரப்படும். உங்கள் குறிப்புகள் தனிப்பட்டவை.",
  ],
  prescribed: ["Planned estimate", "සැලසුම් කළ ඇස්තමේන්තුව", "திட்டமிட்ட மதிப்பீடு"],
  linkedPlan: [
    "Current linked session",
    "දැනට සම්බන්ධ සැසිය",
    "தற்போது இணைத்த அமர்வு",
  ],
  saveLog: ["Save session", "සැසිය සුරකින්න", "அமர்வைச் சேமி"],
  logSaved: ["Session saved.", "සැසිය සුරකින ලදී.", "அமர்வு சேமிக்கப்பட்டது."],
  logDeleted: ["Session deleted.", "සැසිය මකා දමන ලදී.", "அமர்வு நீக்கப்பட்டது."],
  logAnother: [
    "Log another session",
    "තවත් සැසියක් සටහන් කරන්න",
    "மற்றொரு அமர்வைப் பதிவு செய்",
  ],
  trainingInvalid: [
    "Check duration, effort, date and other highlighted fields.",
    "කාලය, උත්සාහය, දිනය සහ සලකුණු කළ තොරතුරු පරීක්ෂා කරන්න.",
    "காலம், முயற்சி, தேதி மற்றும் குறிக்கப்பட்ட புலங்களைச் சரிபார்.",
  ],
  trainingMissing: [
    "This session no longer exists. Refresh your history.",
    "මෙම සැසිය තවදුරටත් නැත. ඉතිහාසය යාවත්කාලීන කරන්න.",
    "இந்த அமர்வு இல்லை. வரலாற்றைப் புதுப்பி.",
  ],
  trainingError: [
    "Couldn’t save the change. Try again.",
    "වෙනස සුරැකිය නොහැක. නැවත උත්සාහ කරන්න.",
    "மாற்றத்தைச் சேமிக்க முடியவில்லை. மீண்டும் முயலவும்.",
  ],
  history: ["Training history", "පුහුණු ඉතිහාසය", "பயிற்சி வரலாறு"],
  historyError: [
    "Couldn’t load training history.",
    "පුහුණු ඉතිහාසය ලබාගත නොහැකි විය.",
    "பயிற்சி வரலாற்றை ஏற்ற முடியவில்லை.",
  ],
  historyEmpty: [
    "No sessions match these filters.",
    "මෙම පෙරහන්වලට ගැළපෙන සැසි නැත.",
    "இந்த வடிகட்டிகளுக்குப் பொருந்தும் அமர்வுகள் இல்லை.",
  ],
  firstLog: [
    "Your logged sessions will appear here.",
    "ඔබ සටහන් කළ සැසි මෙහි දිස්වනු ඇත.",
    "பதிவு செய்த அமர்வுகள் இங்கே தோன்றும்.",
  ],
  allActivities: ["All activities", "සියලු ක්‍රියාකාරකම්", "அனைத்துச் செயல்பாடுகள்"],
  fromDate: ["From date", "ආරම්භක දිනය", "தொடக்க தேதி"],
  toDate: ["To date", "අවසන් දිනය", "முடிவு தேதி"],
  dateRange: [
    "Choose an end date on or after the start date.",
    "ආරම්භක දිනයට පසු හෝ එදිනම අවසන් දිනය තෝරන්න.",
    "தொடக்க தேதியன்று அல்லது அதற்குப் பிறகு முடிவு தேதியைத் தேர்ந்தெடு.",
  ],
  editLog: ["Edit session", "සැසිය සංස්කරණය කරන්න", "அமர்வைத் திருத்து"],
  deleteLog: ["Delete session", "සැසිය මකන්න", "அமர்வை நீக்கு"],
  deletePrompt: [
    "Delete this training session permanently?",
    "මෙම පුහුණු සැසිය ස්ථිරව මකන්නද?",
    "இந்தப் பயிற்சி அமர்வை நிரந்தரமாக நீக்கவா?",
  ],
  nextPage: ["Next page", "ඊළඟ පිටුව", "அடுத்த பக்கம்"],
  prevPage: ["Previous page", "පෙර පිටුව", "முந்தைய பக்கம்"],
  practice: ["Practice", "පුහුණුව", "பயிற்சி"],
  strength: ["Strength", "ශක්ති පුහුණුව", "வலிமைப் பயிற்சி"],
  conditioning: ["Conditioning", "ශාරීරික යෝග්‍යතාව", "உடற்தகுதிப் பயிற்சி"],
  competition: ["Competition", "තරගය", "போட்டி"],
  recovery: ["Recovery", "ප්‍රතිසාධනය", "மீட்பு"],
  other: ["Other", "වෙනත්", "பிற"],
} as const;

export const effortMessages = [
  ["Rest", "විවේකය", "ஓய்வு"],
  ["Very easy", "ඉතා පහසු", "மிக எளிது"],
  ["Easy", "පහසු", "எளிது"],
  ["Light effort", "සැහැල්ලු උත්සාහය", "லேசான முயற்சி"],
  ["Steady effort", "ස්ථාවර උත්සාහය", "சீரான முயற்சி"],
  ["Moderate", "මධ්‍යස්ථ", "மிதமானது"],
  ["Challenging", "අභියෝගාත්මක", "சவாலானது"],
  ["Hard", "දුෂ්කර", "கடினம்"],
  ["Very hard", "ඉතා දුෂ්කර", "மிகக் கடினம்"],
  ["Almost maximum", "උපරිමයට ආසන්න", "கிட்டத்தட்ட அதிகபட்சம்"],
  ["Maximum effort", "උපරිම උත්සාහය", "அதிகபட்ச முயற்சி"],
] as const;

export function trainingCopy(locale: Locale) {
  const index = locale === "en" ? 0 : locale === "si" ? 1 : 2;
  return {
    text: featureCopy(messages, locale),
    efforts: effortMessages.map((row) => row[index]),
  };
}

import type { Locale } from "@/i18n/locale";

const messages = {
  title: [
    "Coach risk dashboard",
    "පුහුණුකරුගේ සමාලෝචන පුවරුව",
    "பயிற்சியாளர் மதிப்பாய்வு முகப்பு",
  ],
  squad: ["Squad size", "කණ්ඩායමේ ක්‍රීඩක ගණන", "அணி வீரர் எண்ணிக்கை"],
  alerts: ["Priority alerts", "ප්‍රමුඛ දැනුම්දීම්", "முன்னுரிமை எச்சரிக்கைகள்"],
  noAlerts: [
    "No priority alerts for this team.",
    "මෙම කණ්ඩායමට ප්‍රමුඛ දැනුම්දීම් නැත.",
    "இந்த அணிக்கு முன்னுரிமை எச்சரிக்கைகள் இல்லை.",
  ],
  pendingFlags: [
    "Flags awaiting acknowledgement",
    "පිළිගැනීමට ඇති සලකුණු",
    "ஏற்புக்காகக் காத்திருக்கும் எச்சரிக்கைகள்",
  ],
  moreFlags: [
    "Use the roster readiness filter to review more flags.",
    "තවත් සලකුණු සඳහා ක්‍රීඩක ලැයිස්තුවේ සූදානම් පෙරහන භාවිත කරන්න.",
    "மேலும் எச்சரிக்கைகளை மதிப்பாய்வு செய்ய வீரர் பட்டியலின் தயார்நிலை வடிகட்டியைப் பயன்படுத்து.",
  ],
  roster: ["Athlete roster", "ක්‍රීඩක ලැයිස්තුව", "வீரர் பட்டியல்"],
  search: ["Search athletes", "ක්‍රීඩකයන් සොයන්න", "வீரர்களைத் தேடு"],
  filter: ["Filter by readiness", "සූදානම අනුව පෙරන්න", "தயார்நிலையால் வடிகட்டு"],
  all: ["All statuses", "සියලු තත්ත්ව", "அனைத்து நிலைகளும்"],
  noResults: [
    "No athletes match these filters.",
    "පෙරහන්වලට ගැළපෙන ක්‍රීඩකයන් නැත.",
    "இந்த வடிகட்டிகளுக்குப் பொருந்தும் வீரர்கள் இல்லை.",
  ],
  empty: [
    "No active athletes in this team yet.",
    "මෙම කණ්ඩායමේ තවම ක්‍රියාකාරී ක්‍රීඩකයන් නැත.",
    "இந்த அணியில் இன்னும் செயலில் உள்ள வீரர்கள் இல்லை.",
  ],
  emptyReviewable: [
    "No readiness observations are available for this squad yet.",
    "මෙම කණ්ඩායම සඳහා තවම සූදානම් නිරීක්ෂණ නැත.",
    "இந்த அணிக்கான தயார்நிலைக் கவனிப்புகள் இன்னும் கிடைக்கவில்லை.",
  ],
  emptyTeams: [
    "Create a team to start reviewing your squad.",
    "ක්‍රීඩකයන් සමාලෝචනය කිරීමට කණ්ඩායමක් සාදන්න.",
    "வீரர்களை மதிப்பாய்வு செய்ய ஒரு அணியை உருவாக்கு.",
  ],
  readiness: ["Readiness", "සූදානම", "தயார்நிலை"],
  reason: ["Reason", "හේතුව", "காரணம்"],
  review: ["Review athlete", "ක්‍රීඩකයා සමාලෝචනය කරන්න", "வீரரை மதிப்பாய்வு செய்"],
  back: [
    "Back to team dashboard",
    "කණ්ඩායම් පුවරුවට ආපසු",
    "அணி முகப்புக்குத் திரும்பு",
  ],
  loadingError: [
    "Couldn’t load the team dashboard.",
    "කණ්ඩායම් පුවරුව පූරණය කළ නොහැක.",
    "அணி முகப்பை ஏற்ற முடியவில்லை.",
  ],
  athleteError: [
    "Couldn’t load this athlete’s review.",
    "මෙම ක්‍රීඩකයාගේ සමාලෝචනය ලබාගත නොහැක.",
    "இந்த வீரரின் மதிப்பாய்வை ஏற்ற முடியவில்லை.",
  ],
  unavailable: [
    "Unavailable for this team",
    "මෙම කණ්ඩායමට ලබාගත නොහැක",
    "இந்த அணிக்குக் கிடைக்கவில்லை",
  ],
  acknowledge: ["Acknowledge flag", "සලකුණ පිළිගන්න", "எச்சரிக்கையை ஏற்றுக்கொள்"],
  acknowledged: ["Acknowledged", "පිළිගෙන ඇත", "ஏற்கப்பட்டது"],
  acknowledgeHelp: [
    "Record that you reviewed this flag. The athlete’s readiness status stays visible.",
    "මෙම සලකුණ සමාලෝචනය කළ බව සටහන් කරන්න. ක්‍රීඩකයාගේ සූදානම් තත්ත්වය පෙන්වයි.",
    "இந்த எச்சரிக்கையை மதிப்பாய்வு செய்ததைக் குறி. வீரரின் தயார்நிலை தொடர்ந்து தெரியும்.",
  ],
  record: [
    "Record adjustment or follow-up",
    "වෙනසක් හෝ පසු විපරමක් සටහන් කරන්න",
    "மாற்றம் அல்லது பின்தொடர்வைப் பதிவு செய்",
  ],
  actionTitle: ["Coaching actions", "පුහුණු ක්‍රියාමාර්ග", "பயிற்சி நடவடிக்கைகள்"],
  adjustment: ["Coaching adjustment", "පුහුණු වෙනස", "பயிற்சி மாற்றம்"],
  followUp: ["Follow-up", "පසු විපරම", "பின்தொடர்வு"],
  followUpDate: ["Follow-up date", "පසු විපරම් දිනය", "பின்தொடர்வு தேதி"],
  notes: ["Coaching note", "පුහුණු සටහන", "பயிற்சிக் குறிப்பு"],
  privateNote: [
    "For this team’s coaching record. Leave out medical details.",
    "මෙම කණ්ඩායමේ පුහුණු සටහන සඳහායි. වෛද්‍ය විස්තර ඇතුළත් නොකරන්න.",
    "இந்த அணியின் பயிற்சிப் பதிவுக்காக. மருத்துவ விவரங்களைச் சேர்க்க வேண்டாம்.",
  ],
  saved: [
    "Coaching record saved.",
    "පුහුණු සටහන සුරකින ලදී.",
    "பயிற்சிப் பதிவு சேமிக்கப்பட்டது.",
  ],
  ackSaved: ["Flag acknowledged.", "සලකුණ පිළිගන්නා ලදී.", "எச்சரிக்கை ஏற்கப்பட்டது."],
  mutationError: [
    "Couldn’t save the review. Try again.",
    "සමාලෝචනය සුරැකිය නොහැක. යළි උත්සාහ කරන්න.",
    "மதிப்பாய்வைச் சேமிக்க முடியவில்லை. மீண்டும் முயல்.",
  ],
  changed: [
    "This flag has changed. Refresh and review the latest assessment.",
    "මෙම සලකුණ වෙනස් වී ඇත. නවතම ඇගයීම පූරණය කර සමාලෝචනය කරන්න.",
    "இந்த எச்சரிக்கை மாறிவிட்டது. சமீபத்திய மதிப்பீட்டைப் புதுப்பித்து மதிப்பாய்வு செய்.",
  ],
  validation: [
    "Enter a coaching note and check the follow-up date.",
    "පුහුණු සටහනක් ඇතුළත් කර පසු විපරම් දිනය පරීක්ෂා කරන්න.",
    "பயிற்சிக் குறிப்பை உள்ளிட்டு பின்தொடர்வு தேதியைச் சரிபார்.",
  ],
  noActions: [
    "No coaching actions recorded.",
    "පුහුණු ක්‍රියාමාර්ග තවම සටහන් වී නැත.",
    "பயிற்சி நடவடிக்கைகள் பதிவாகவில்லை.",
  ],
  compliance: ["Logging compliance", "සටහන් සම්පූර්ණත්වය", "பதிவின் முழுமை"],
  training: ["Training logs", "පුහුණු සටහන්", "பயிற்சிப் பதிவுகள்"],
  wellness: ["Wellness check-ins", "සුවතා සටහන්", "நலநிலைப் பதிவுகள்"],
  shared: [
    "Only observations available to this team are shown.",
    "මෙම කණ්ඩායමට ලබාගත හැකි නිරීක්ෂණ පමණක් පෙන්වයි.",
    "இந்த அணிக்குக் கிடைத்த கவனிப்புகள் மட்டுமே காட்டப்படும்.",
  ],
  noReasons: [
    "No indicators are available to display.",
    "පෙන්වීමට දර්ශක නොමැත.",
    "காட்டக் குறிகாட்டிகள் இல்லை.",
  ],
  overallWellness: ["Overall wellness", "සමස්ත සුවතාව", "ஒட்டுமொத்த நலநிலை"],
  previousPage: ["Previous page", "පෙර පිටුව", "முந்தைய பக்கம்"],
  nextPage: ["Next page", "ඊළඟ පිටුව", "அடுத்த பக்கம்"],
  searchButton: ["Search", "සොයන්න", "தேடு"],
  missingCheckIns: [
    "Missing or private check-ins today",
    "අද නොමැති හෝ පෞද්ගලික සුවතා සටහන්",
    "இன்று இல்லாத அல்லது தனிப்பட்ட நலப் பதிவுகள்",
  ],
  missingTraining: [
    "Missing or private training today",
    "අද නොමැති හෝ පෞද්ගලික පුහුණු සටහන්",
    "இன்று இல்லாத அல்லது தனிப்பட்ட பயிற்சிப் பதிவுகள்",
  ],
  todayCheckIn: ["Today’s check-in", "අද සුවතා සටහන", "இன்றைய நலப் பதிவு"],
  sharedToday: ["Shared", "බෙදා ඇත", "பகிரப்பட்டது"],
  missingOrPrivate: [
    "Missing or private",
    "නොමැති හෝ පෞද්ගලික",
    "இல்லை அல்லது தனிப்பட்டது",
  ],
  due: ["Follow-up due", "පසු විපරම නියමිතයි", "பின்தொடர்வு நிலுவையில்"],
} as const;

export function coachCopy(locale: Locale) {
  const index = locale === "en" ? 0 : locale === "si" ? 1 : 2;
  return (key: keyof typeof messages) => messages[key][index];
}

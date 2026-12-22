import type { Locale } from "@/i18n/locale";

const messages = {
  title: ["Offline logging", "නොබැඳි සටහන්", "இணைப்பில்லா பதிவு"],
  online: ["Online", "සම්බන්ධයි", "இணைந்துள்ளது"],
  offline: ["Offline", "නොබැඳි", "இணைப்பில்லை"],
  pendingCount: ["Pending records", "අපේක්ෂිත සටහන්", "நிலுவை பதிவுகள்"],
  pending: ["Pending", "අපේක්ෂිත", "நிலுவை"],
  syncing: ["Syncing", "සමමුහුර්ත වෙමින්", "ஒத்திசைக்கிறது"],
  synced: ["Synced", "සමමුහුර්තයි", "ஒத்திசைந்தது"],
  failed: ["Failed", "අසාර්ථකයි", "தோல்வி"],
  conflict: ["Conflict", "ගැටුම", "முரண்பாடு"],
  training: ["Training session", "පුහුණු සැසිය", "பயிற்சி அமர்வு"],
  wellness: ["Daily wellness", "දෛනික සුවතාව", "தினசரி நலம்"],
  queue: ["Submission queue", "සටහන් පෝලිම", "சமர்ப்பிப்பு வரிசை"],
  retry: ["Retry sync", "නැවත සමමුහුර්ත කරන්න", "மீண்டும் ஒத்திசை"],
  saved: [
    "Saved on this device. It will sync when you reconnect.",
    "මෙම උපාංගයේ සුරකින ලදී. නැවත සම්බන්ධ වූ විට සමමුහුර්ත වේ.",
    "இந்த சாதனத்தில் சேமிக்கப்பட்டது. இணைப்பு திரும்பும்போது ஒத்திசையும்.",
  ],
  savedOnline: [
    "Saved on this device for synchronization.",
    "සමමුහුර්ත කිරීම සඳහා මෙම උපාංගයේ සුරකින ලදී.",
    "ஒத்திசைவுக்காக இந்தச் சாதனத்தில் சேமிக்கப்பட்டது.",
  ],
  rejected: [
    "The server rejected this submission. Review the details, then discard it and submit a corrected entry if needed.",
    "සේවාදායකය මෙම සටහන ප්‍රතික්ෂේප කළේය. විස්තර පරීක්ෂා කර අවශ්‍ය නම් නිවැරදි සටහනක් යොදන්න.",
    "சேவையகம் இதை நிராகரித்தது. விவரங்களைச் சரிபார்த்து தேவையெனில் சரியான பதிவைச் சமர்ப்பிக்கவும்.",
  ],
  error: [
    "Could not save the record on this device. Try again.",
    "මෙම උපාංගයේ සුරැකීමට නොහැකි විය. නැවත උත්සාහ කරන්න.",
    "இந்தச் சாதனத்தில் சேமிக்க முடியவில்லை. மீண்டும் முயலவும்.",
  ],
  unavailable: [
    "Offline storage is unavailable on this browser.",
    "මෙම බ්‍රවුසරයේ නොබැඳි ගබඩාව නොමැත.",
    "இந்த உலாவியில் இணைப்பில்லா சேமிப்பு இல்லை.",
  ],
  auth: [
    "Sign in online to unlock your offline records.",
    "නොබැඳි සටහන් විවෘත කිරීමට සම්බන්ධ වී පිවිසෙන්න.",
    "இணைப்பில்லா பதிவுகளைத் திறக்க இணையத்தில் உள்நுழையவும்.",
  ],
  privacy: [
    "Only session details and five wellness ratings are saved locally. Notes, team sharing and injury reports require a connection.",
    "සැසි විස්තර සහ සුවතා අගයන් පහ පමණක් දේශීයව සුරැකේ. සටහන්, කණ්ඩායම් බෙදාගැනීම සහ තුවාල වාර්තා සඳහා සම්බන්ධතාව අවශ්‍යයි.",
    "அமர்வு விவரங்களும் ஐந்து நல மதிப்பீடுகளும் மட்டுமே சாதனத்தில் சேமிக்கப்படும். குறிப்புகள், அணிப் பகிர்வு மற்றும் காயப் பதிவுகளுக்கு இணையம் தேவை.",
  ],
  locked: [
    "Offline records are locked.",
    "නොබැඳි සටහන් අගුළු දමා ඇත.",
    "இணைப்பில்லா பதிவுகள் பூட்டப்பட்டுள்ளன.",
  ],
  lock: [
    "Lock offline records",
    "නොබැඳි සටහන් අගුළු දමන්න",
    "இணைப்பில்லா பதிவுகளைப் பூட்டு",
  ],
  home: ["Back to dashboard", "උපකරණ පුවරුවට", "முகப்புப் பலகைக்குத் திரும்பு"],
  empty: ["No local submissions.", "දේශීය සටහන් නැත.", "உள்ளூர் சமர்ப்பிப்புகள் இல்லை."],
  keepOnline: [
    "Keep online check-in",
    "සබැඳි සුවතා සටහන තබා ගන්න",
    "இணைய நலப் பதிவை வைத்திரு",
  ],
  discard: ["Discard local record", "දේශීය සටහන ඉවත් කරන්න", "உள்ளூர் பதிவை நீக்கு"],
  discardConfirm: [
    "Discard this local record?",
    "මෙම දේශීය සටහන ඉවත් කරන්නද?",
    "இந்த உள்ளூர் பதிவை நீக்கவா?",
  ],
  conflictHelp: [
    "A newer server record or a reused submission ID needs your attention.",
    "නව සේවාදායක සටහනක් හෝ නැවත භාවිතා කළ හැඳුනුම්පතක් පරීක්ෂා කරන්න.",
    "புதிய சேவையகப் பதிவு அல்லது மீண்டும் பயன்படுத்தப்பட்ட சமர்ப்பிப்பு அடையாளத்தைச் சரிபார்க்கவும்.",
  ],
  review: [
    "Review online check-in",
    "සබැඳි සුවතා සටහන සමාලෝචනය කරන්න",
    "இணைய நலப் பதிவை மதிப்பாய்வு செய்",
  ],
  replace: [
    "Use my queued ratings",
    "මගේ පෝලිම්ගත අගයන් භාවිතා කරන්න",
    "வரிசையில் உள்ள என் மதிப்பீடுகளைப் பயன்படுத்து",
  ],
  replaceConfirm: [
    "Replace the existing wellness ratings with these queued ratings?",
    "පවතින සුවතා අගයන් මෙම අගයන්ගෙන් ප්‍රතිස්ථාපනය කරන්නද?",
    "தற்போதைய நல மதிப்பீடுகளை வரிசையில் உள்ள மதிப்பீடுகளால் மாற்றவா?",
  ],
  signOutConfirm: [
    "Unsynced records exist. Sign out and discard them permanently? Cancel to keep them and retry sync.",
    "සමමුහුර්ත නොවූ සටහන් ඇත. ඒවා ස්ථිරව ඉවත් කර ඉවත් වන්නද? තබා ගැනීමට අවලංගු කරන්න.",
    "ஒத்திசைக்காத பதிவுகள் உள்ளன. அவற்றை நிரந்தரமாக நீக்கி வெளியேறவா? வைத்திருந்து மீண்டும் முயல ரத்து செய்யவும்.",
  ],
  signOutOffline: [
    "Connect to sign out safely. You can lock offline records now.",
    "ආරක්ෂිතව ඉවත් වීමට සම්බන්ධ වන්න. දැන් සටහන් අගුළු දැමිය හැක.",
    "பாதுகாப்பாக வெளியேற இணையத்துடன் இணைக்கவும். இப்போது பதிவுகளைப் பூட்டலாம்.",
  ],
  install: ["Install LoadLens", "LoadLens ස්ථාපනය කරන්න", "LoadLens-ஐ நிறுவு"],
  logAnother: [
    "Log another session",
    "තවත් සැසියක් සටහන් කරන්න",
    "மற்றொரு அமர்வைப் பதிவு செய்",
  ],
  day: ["Check-in date", "පරීක්ෂණ දිනය", "பதிவு தேதி"],
  accountChanged: [
    "The signed-in account changed. Your previous records remain locked.",
    "පිවිසි ගිණුම වෙනස් වී ඇත. පෙර සටහන් අගුළු දමා ඇත.",
    "உள்நுழைந்த கணக்கு மாறியது. முந்தைய பதிவுகள் பூட்டப்பட்டுள்ளன.",
  ],
} as const;
export function offlineCopy(locale: Locale) {
  const index = locale === "en" ? 0 : locale === "si" ? 1 : 2;
  return (key: keyof typeof messages) => messages[key][index];
}

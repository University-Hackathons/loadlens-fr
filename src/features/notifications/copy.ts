import type { Locale } from "@/i18n/locale";

const messages = {
  title: ["Notifications", "දැනුම්දීම්", "அறிவிப்புகள்"],
  unread: ["Unread", "නොකියවූ", "படிக்காதவை"],
  all: ["All notifications", "සියලු දැනුම්දීම්", "அனைத்து அறிவிப்புகள்"],
  read: ["Read", "කියවූ", "படித்தவை"],
  markRead: ["Mark as read", "කියවූ ලෙස සලකුණු කරන්න", "படித்ததாகக் குறி"],
  markAll: [
    "Mark all as read",
    "සියල්ල කියවූ ලෙස සලකුණු කරන්න",
    "அனைத்தையும் படித்ததாகக் குறி",
  ],
  open: ["Open inbox", "එන ලිපි පෙට්ටිය විවෘත කරන්න", "அறிவிப்புப் பெட்டியைத் திற"],
  preferences: [
    "Notification preferences",
    "දැනුම්දීම් මනාප",
    "அறிவிப்பு விருப்பங்கள்",
  ],
  settings: ["Preferences and push", "මනාප සහ පුෂ්", "விருப்பங்கள் மற்றும் புஷ்"],
  empty: ["No notifications yet.", "තවම දැනුම්දීම් නැත.", "இன்னும் அறிவிப்புகள் இல்லை."],
  emptyUnread: [
    "You're all caught up.",
    "නොකියවූ දැනුම්දීම් නැත.",
    "படிக்காத அறிவிப்புகள் இல்லை.",
  ],
  error: [
    "Couldn't complete the request. Try again.",
    "ඉල්ලීම සම්පූර්ණ කළ නොහැක. නැවත උත්සාහ කරන්න.",
    "கோரிக்கையை முடிக்க முடியவில்லை. மீண்டும் முயல்.",
  ],
  enabled: [
    "Receive in-app notifications",
    "යෙදුම තුළ දැනුම්දීම් ලබාගන්න",
    "செயலிக்குள் அறிவிப்புகளைப் பெறு",
  ],
  enabledHelp: [
    "Choose the notifications you want in your inbox.",
    "එන ලිපි පෙට්ටියට අවශ්‍ය දැනුම්දීම් තෝරන්න.",
    "அறிவிப்புப் பெட்டிக்கு வேண்டிய அறிவிப்புகளைத் தேர்ந்தெடு.",
  ],
  categories: ["Notification types", "දැනුම්දීම් වර්ග", "அறிவிப்பு வகைகள்"],
  wellness_reminder: [
    "Daily wellness reminder",
    "දෛනික සුවතා මතක් කිරීම",
    "தினசரி நல நினைவூட்டல்",
  ],
  training_reminder: ["Training reminder", "පුහුණු මතක් කිරීම", "பயிற்சி நினைவூட்டல்"],
  session_update: [
    "Training session update",
    "පුහුණු සැසි යාවත්කාලීන කිරීම",
    "பயிற்சி அமர்வு புதுப்பிப்பு",
  ],
  weekly_summary: [
    "Weekly team summary",
    "සතිපතා කණ්ඩායම් සාරාංශය",
    "வாராந்திர அணிச் சுருக்கம்",
  ],
  red_flag: [
    "Team readiness update",
    "කණ්ඩායම් සූදානම් යාවත්කාලීන කිරීම",
    "அணி தயார்நிலை புதுப்பிப்பு",
  ],
  pain_report: [
    "Private update",
    "පෞද්ගලික වාර්තා යාවත්කාලීන කිරීම",
    "தனிப்பட்ட பதிவு புதுப்பிப்பு",
  ],
  reminderTime: [
    "Daily reminder time",
    "දෛනික මතක් කිරීමේ වේලාව",
    "தினசரி நினைவூட்டல் நேரம்",
  ],
  reminderHelp: [
    "The reminder follows your profile timezone.",
    "මතක් කිරීම ඔබේ පැතිකඩේ වේලා කලාපයට අනුවයි.",
    "நினைவூட்டல் உங்கள் சுயவிவர நேர மண்டலத்தைப் பின்பற்றுகிறது.",
  ],
  push: [
    "Browser push notifications",
    "බ්‍රවුසර පුෂ් දැනුම්දීම්",
    "உலாவி புஷ் அறிவிப்புகள்",
  ],
  pushHelp: [
    "Enable browser push to receive a discreet reminder when LoadLens is in the background. Your in-app inbox works independently.",
    "LoadLens පසුබිමේ ඇති විට සරල මතක් කිරීමක් සඳහා බ්‍රවුසර පුෂ් සක්‍රිය කරන්න. යෙදුමේ එන ලිපි පෙට්ටිය ස්වාධීනව ක්‍රියා කරයි.",
    "LoadLens பின்னணியில் இருக்கும்போது பொதுவான நினைவூட்டலைப் பெற உலாவி புஷ் அறிவிப்புகளை இயக்கு. செயலி அறிவிப்புப் பெட்டி தனியாகச் செயல்படும்.",
  ],
  enablePush: [
    "Enable on this browser",
    "මෙම බ්‍රවුසරයේ සක්‍රිය කරන්න",
    "இந்த உலாவியில் இயக்கு",
  ],
  disablePush: [
    "Disable browser push",
    "බ්‍රවුසර පුෂ් අක්‍රිය කරන්න",
    "உலாவி புஷ் முடக்கு",
  ],
  pushEnabled: [
    "Browser push enabled.",
    "බ්‍රවුසර පුෂ් සක්‍රියයි.",
    "உலாவி புஷ் இயக்கப்பட்டது.",
  ],
  pushDisabled: [
    "Browser push disabled.",
    "බ්‍රවුසර පුෂ් අක්‍රියයි.",
    "உலாவி புஷ் முடக்கப்பட்டது.",
  ],
  permissionDefault: [
    "Permission is available to request.",
    "අවසරය ඉල්ලිය හැක.",
    "அனுமதி கோரலாம்.",
  ],
  permissionGranted: [
    "Browser permission granted.",
    "බ්‍රවුසර අවසරය ලබා දී ඇත.",
    "உலாவி அனுமதி வழங்கப்பட்டது.",
  ],
  permissionDenied: [
    "Browser notifications are blocked. You can change the permission in your browser settings.",
    "බ්‍රවුසර දැනුම්දීම් අවහිර කර ඇත. බ්‍රවුසර සැකසුම් තුළ අවසරය වෙනස් කළ හැක.",
    "உலாவி அறிவிப்புகள் தடுக்கப்பட்டுள்ளன. உலாவி அமைப்புகளில் அனுமதியை மாற்றலாம்.",
  ],
  unsupported: [
    "Browser push is unsupported on this device.",
    "මෙම උපාංගයේ බ්‍රවුසර පුෂ් සහාය නැත.",
    "இந்தச் சாதனத்தில் உலாவி புஷ் ஆதரவு இல்லை.",
  ],
  unconfigured: [
    "Browser push is not configured for this deployment.",
    "මෙම යෙදවීම සඳහා බ්‍රවුසර පුෂ් වින්‍යාස කර නැත.",
    "இந்தப் பயன்பாட்டிற்கு உலாவி புஷ் அமைக்கப்படவில்லை.",
  ],
  pushError: [
    "Push setup couldn't be completed. Try again.",
    "පුෂ් සැකසීම සම්පූර්ණ කළ නොහැක. නැවත උත්සාහ කරන්න.",
    "புஷ் அமைப்பை முடிக்க முடியவில்லை. மீண்டும் முயல்.",
  ],
  devices: ["Registered devices", "ලියාපදිංචි උපාංග", "பதிவு செய்யப்பட்ட சாதனங்கள்"],
  device: ["Browser subscription", "බ්‍රවුසර දායකත්වය", "உலாவிச் சந்தா"],
  notRegistered: [
    "This browser has no registered subscription.",
    "මෙම බ්‍රවුසරය ලියාපදිංචි කර නැත.",
    "இந்த உலாவியில் பதிவு செய்யப்பட்ட சந்தா இல்லை.",
  ],
  currentDevice: ["Current browser", "වත්මන් බ්‍රවුසරය", "தற்போதைய உலாவி"],
  removeDevice: ["Remove device", "උපාංගය ඉවත් කරන්න", "சாதனத்தை நீக்கு"],
  deviceRemoved: ["Device removed.", "උපාංගය ඉවත් කරන ලදී.", "சாதனம் நீக்கப்பட்டது."],
  confirmRemove: [
    "Stop push notifications to this device?",
    "මෙම උපාංගයට පුෂ් දැනුම්දීම් නවත්වන්නද?",
    "இந்தச் சாதனத்திற்கான புஷ் அறிவிப்புகளை நிறுத்தவா?",
  ],
  noDevices: [
    "No registered devices.",
    "ලියාපදිංචි උපාංග නැත.",
    "பதிவு செய்யப்பட்ட சாதனங்கள் இல்லை.",
  ],
  saved: ["Preferences saved.", "මනාප සුරකින ලදී.", "விருப்பங்கள் சேமிக்கப்பட்டன."],
  previous: ["Previous page", "පෙර පිටුව", "முந்தைய பக்கம்"],
  next: ["Next page", "ඊළඟ පිටුව", "அடுத்த பக்கம்"],
  markUnread: ["Mark as unread", "නොකියවූ ලෙස සලකුණු කරන්න", "படிக்காததாகக் குறி"],
} as const;

export function notificationCopy(locale: Locale) {
  const index = locale === "en" ? 0 : locale === "si" ? 1 : 2;
  return (key: keyof typeof messages) => messages[key][index];
}

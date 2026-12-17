import type { Locale } from "@/i18n/locale";

const messages = {
  overall: ["Overall wellness", "සමස්ත සුවතාව", "ஒட்டுமொத்த நலநிலை"],
  wellnessMetric: ["Wellness metric", "සුවතා අගය", "நலநிலை அளவீடு"],
  resetRange: ["Reset dates", "දින යළි සකසන්න", "தேதிகளை மீட்டமை"],
  provisional: [
    "Today’s figures may change as you add logs.",
    "සටහන් එක් කරන විට අද අගයන් වෙනස් විය හැක.",
    "பதிவுகளைச் சேர்க்கும்போது இன்றைய மதிப்புகள் மாறலாம்.",
  ],
  missingTraining: [
    "Unlogged training days in the week",
    "සතියේ සටහන් නොකළ පුහුණු දින",
    "வாரத்தில் பதிவில்லாத பயிற்சி நாட்கள்",
  ],
  missingWellness: [
    "Missing wellness days in the week",
    "සතියේ සුවතා සටහන් නැති දින",
    "வாரத்தில் நலநிலைப் பதிவு இல்லாத நாட்கள்",
  ],
  wellnessDays: ["Wellness check-ins", "සුවතා සටහන්", "நலநிலைப் பதிவுகள்"],
  title: [
    "Training load and recovery",
    "පුහුණු බර සහ ප්‍රතිසාධනය",
    "பயிற்சிச் சுமை மற்றும் மீட்பு",
  ],
  disclaimer: [
    "These metrics support coaching decisions. They cannot diagnose a medical condition.",
    "මෙම අගයන් පුහුණු තීරණ සඳහා සහාය වේ. ඒවායින් රෝග විනිශ්චය කළ නොහැක.",
    "இந்த அளவீடுகள் பயிற்சி முடிவுகளுக்கு உதவுகின்றன. இவற்றால் மருத்துவ நிலையைக் கண்டறிய முடியாது.",
  ],
  start: ["Start date", "ආරම්භක දිනය", "தொடக்க தேதி"],
  end: ["End date", "අවසන් දිනය", "முடிவு தேதி"],
  apply: ["Apply dates", "දින යොදන්න", "தேதிகளைப் பயன்படுத்து"],
  invalidRange: [
    "Use a valid date range within the allowed period.",
    "අවසර ලත් කාලය තුළ වලංගු දින පරාසයක් තෝරන්න.",
    "அனுமதிக்கப்பட்ட காலத்திற்குள் செல்லுபடியான தேதிகளைத் தேர்ந்தெடு.",
  ],
  loadError: [
    "Couldn’t load analytics.",
    "විශ්ලේෂණ ලබාගත නොහැකි විය.",
    "பகுப்பாய்வை ஏற்ற முடியவில்லை.",
  ],
  weekly: ["Weekly training load", "සතිපතා පුහුණු බර", "வாராந்திரப் பயிற்சிச் சுமை"],
  weeklyHelp: [
    "Total session load for each week shown. Check logging completeness alongside the total.",
    "පෙන්වන සතියේ මුළු සැසි බර. එකතුව සමඟ සටහන් සම්පූර්ණත්වය බලන්න.",
    "காட்டப்பட்ட வாரத்தின் மொத்த அமர்வுச் சுமை. மொத்தத்துடன் பதிவின் முழுமையையும் பாருங்கள்.",
  ],
  daily: ["Daily session load", "දෛනික සැසි බර", "தினசரி அமர்வுச் சுமை"],
  dailyHelp: [
    "Session loads are added for each day. A confirmed rest day has zero load. A blank day is unlogged.",
    "එක් එක් දිනයේ සැසි බර එකතු වේ. තහවුරු කළ විවේක දිනයේ බර ශූන්‍යයි. හිස් දිනයක් සටහන් කර නැත.",
    "ஒவ்வொரு நாளின் அமர்வுச் சுமைகளும் கூட்டப்படும். உறுதிப்படுத்திய ஓய்வு நாளின் சுமை பூஜ்ஜியம். வெற்று நாள் பதிவாகவில்லை.",
  ],
  ewma: [
    "Acute and chronic EWMA",
    "කෙටි හා දිගුකාලීන EWMA",
    "குறுகியகால மற்றும் நீண்டகால EWMA",
  ],
  acute: ["Acute EWMA", "කෙටි කාලීන EWMA", "குறுகியகால EWMA"],
  chronic: ["Chronic EWMA", "දිගු කාලීන EWMA", "நீண்டகால EWMA"],
  ewmaHelp: [
    "The exponentially weighted moving averages give more weight to recent loads. Acute reflects a shorter window than chronic.",
    "ඝාතීය බරිත චල සාමාන්‍ය මෑත බරට වැඩි බරක් දෙයි. කෙටි කාලීන කවුළුව දිගු කාලීන කවුළුවට වඩා කෙටියි.",
    "அடுக்கியல் எடையிட்ட நகரும் சராசரிகள் சமீபத்திய சுமைகளுக்கு அதிக எடை தரும். குறுகியகால சாளரம் நீண்டகால சாளரத்தைவிடச் சிறியது.",
  ],
  acwr: ["ACWR trend", "ACWR ප්‍රවණතාව", "ACWR போக்கு"],
  acwrHelp: [
    "The acute-to-chronic workload ratio compares shorter-term load with longer-term load. A zero denominator leaves the ratio undefined.",
    "කෙටි සහ දිගුකාලීන බර සසඳන අනුපාතයකි. හරය ශූන්‍ය නම් අනුපාතය අර්ථ නොදක්වයි.",
    "குறுகியகால சுமையை நீண்டகால சுமையுடன் ஒப்பிடும் விகிதம். வகுத்தல் எண் பூஜ்ஜியமானால் விகிதம் வரையறுக்கப்படாது.",
  ],
  monotony: ["Training monotony", "පුහුණු ඒකාකාරීත්වය", "பயிற்சி ஒரே சீர்மை"],
  monotonyHelp: [
    "Compares mean daily load with day-to-day variation. It is undefined when variation is zero.",
    "දෛනික සාමාන්‍ය බර දින අතර විචලනය සමඟ සසඳයි. විචලනය ශූන්‍ය නම් අර්ථ නොදක්වයි.",
    "சராசரி தினசரிச் சுமையை நாட்களுக்கிடையிலான மாறுபாட்டுடன் ஒப்பிடுகிறது. மாறுபாடு பூஜ்ஜியமானால் வரையறுக்கப்படாது.",
  ],
  strain: ["Training strain", "පුහුණු ආතතිය", "பயிற்சி அழுத்தம்"],
  strainHelp: [
    "Combined measure of weekly load and training monotony.",
    "සතිපතා බර සහ පුහුණු ඒකාකාරීත්වයේ ඒකාබද්ධ අගයකි.",
    "வாரச் சுமை மற்றும் பயிற்சி ஒரே சீர்மையின் கூட்டு அளவு.",
  ],
  wellness: ["Wellness trends", "සුවතා ප්‍රවණතා", "நலநிலைப் போக்குகள்"],
  wellnessHelp: [
    "Check-in ratings use a 0–100 scale. Higher scores reflect a more favorable self-reported response. Gaps mark days without a check-in.",
    "ස්වයං වාර්තා කළ සුවතා අගයන්. හිඩැස් සටහන් නැති දින පෙන්වයි.",
    "சுயமாகப் பதிவு செய்த நல மதிப்பீடுகள். இடைவெளி என்பது பதிவு இல்லாத நாள்.",
  ],
  completeness: ["Logging completeness", "සටහන් සම්පූර්ණත්වය", "பதிவின் முழுமை"],
  completenessHelp: [
    "The share of the last seven days with a training log, confirmed rest, or a wellness check-in for the corresponding measure.",
    "පුහුණු සටහන් සහ තහවුරු කළ විවේක දින ගණන් ගනී. සටහන් නැති දින හිස්ව පවතී.",
    "பயிற்சிப் பதிவுகளும் உறுதிசெய்த ஓய்வு நாட்களும் கணக்கிடப்படும். பதிவில்லாத நாட்கள் விடுபட்டவையாகவே இருக்கும்.",
  ],
  missing: ["Missing data", "දත්ත නැත", "தரவு இல்லை"],
  insufficient: [
    "Insufficient history",
    "ප්‍රමාණවත් ඉතිහාසයක් නැත",
    "போதிய வரலாறு இல்லை",
  ],
  undefined: ["Undefined", "අර්ථ දක්වා නැත", "வரையறுக்கப்படவில்லை"],
  gap: [
    "Gaps indicate unavailable values. See the data table for details.",
    "හිඩැස් ලබාගත නොහැකි අගයන් පෙන්වයි. විස්තර සඳහා වගුව බලන්න.",
    "இடைவெளிகள் கிடைக்காத மதிப்புகளைக் குறிக்கும். விவரங்களுக்கு அட்டவணையைப் பார்.",
  ],
  table: ["View data table", "දත්ත වගුව බලන්න", "தரவு அட்டவணையைப் பார்"],
  date: ["Date", "දිනය", "தேதி"],
  explain: ["Explain metric", "අගය පැහැදිලි කරන්න", "அளவீட்டை விளக்கு"],
  rest: ["Record a rest day", "විවේක දිනයක් සටහන් කරන්න", "ஓய்வு நாளைப் பதிவு செய்"],
  restHelp: [
    "Confirm that you did no training on this date. This records zero training load for the day.",
    "මෙම දිනයේ පුහුණුවක් නොකළ බව තහවුරු කරන්න. එවිට දිනයේ පුහුණු බර ශූන්‍ය ලෙස සටහන් වේ.",
    "இந்தத் தேதியில் பயிற்சி செய்யவில்லை என உறுதிசெய். அன்றைய பயிற்சிச் சுமை பூஜ்ஜியமாகப் பதிவாகும்.",
  ],
  restConfirm: ["Confirm rest day", "විවේක දිනය තහවුරු කරන්න", "ஓய்வு நாளை உறுதிசெய்"],
  restSaved: ["Rest day recorded.", "විවේක දිනය සටහන් විය.", "ஓய்வு நாள் பதிவானது."],
  restConflict: [
    "This day already has a training log.",
    "මෙම දිනයට දැනටමත් පුහුණු සටහනක් ඇත.",
    "இந்த நாளில் ஏற்கெனவே பயிற்சிப் பதிவு உள்ளது.",
  ],
  restError: [
    "Couldn’t record the rest day.",
    "විවේක දිනය සටහන් කළ නොහැකි විය.",
    "ஓய்வு நாளைப் பதிவு செய்ய முடியவில்லை.",
  ],
  restDay: ["Confirmed rest", "තහවුරු කළ විවේකය", "உறுதிசெய்த ஓய்வு"],
  recorded: ["Recorded training", "සටහන් කළ පුහුණුව", "பதிவான பயிற்சி"],
} as const;

export function analyticsCopy(locale: Locale) {
  const index = locale === "en" ? 0 : locale === "si" ? 1 : 2;
  return (key: keyof typeof messages) => messages[key][index];
}

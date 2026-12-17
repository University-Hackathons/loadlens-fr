import type { Locale } from "@/i18n/locale";

const messages = {
  reviewed: ["Reviewed rules", "සමාලෝචිත නීති", "மதிப்பாய்வு செய்த விதிகள்"],
  rulesUnavailable: [
    "Readiness rules unavailable",
    "සූදානම් නීති ලබාගත නොහැක",
    "தயார்நிலை விதிகள் கிடைக்கவில்லை",
  ],
  reconstructed: [
    "Historical assessment reconstructed from available records.",
    "ඇති සටහන් මත පෙර ඇගයීම නැවත සකස් කර ඇත.",
    "கிடைத்த பதிவுகளிலிருந்து கடந்தகால மதிப்பீடு மீண்டும் உருவாக்கப்பட்டது.",
  ],
  expired: [
    "This assessment has expired. Refresh before using it to plan a session.",
    "මෙම ඇගයීම කල් ඉකුත් වී ඇත. සැලසුමට පෙර යාවත්කාලීන කරන්න.",
    "இந்த மதிப்பீடு காலாவதியானது. அமர்வைத் திட்டமிடும் முன் புதுப்பி.",
  ],
  validUntil: [
    "Review again by",
    "නැවත සමාලෝචනය කළ යුතු වේලාව",
    "மீண்டும் மதிப்பாய்வு செய்ய வேண்டிய நேரம்",
  ],
  metricGuide: ["Metric explanations", "අගයන්ගේ පැහැදිලි කිරීම්", "அளவீட்டு விளக்கங்கள்"],
  limitedHistory: [
    "Insufficient history",
    "ප්‍රමාණවත් ඉතිහාසයක් නැත",
    "போதிய வரலாறு இல்லை",
  ],
  undefined: ["Undefined", "අර්ථ දක්වා නැත", "வரையறுக்கப்படவில்லை"],
  observed: ["Observed value", "නිරීක්ෂිත අගය", "கவனிக்கப்பட்ட மதிப்பு"],
  threshold: ["Rule threshold", "නීතියේ සීමාව", "விதியின் வரம்பு"],
  lastDays: ["Last 28 days", "පසුගිය දින 28", "கடந்த 28 நாட்கள்"],
  active: ["Flag reported", "සලකුණක් වාර්තා විය", "எச்சரிக்கை பதிவானது"],
  inactive: [
    "No flag reported in source",
    "මූලාශ්‍රයේ සලකුණක් වාර්තා වී නැත",
    "மூலத்தில் எச்சரிக்கை பதிவாகவில்லை",
  ],
  acwr: [
    "Acute-to-chronic workload ratio",
    "කෙටි හා දිගුකාලීන පුහුණු බර අනුපාතය",
    "குறுகிய மற்றும் நீண்டகாலப் பயிற்சிச் சுமை விகிதம்",
  ],
  acwrDetail: [
    "Compares the shorter and longer moving averages of recorded training load. A zero chronic load leaves the ratio undefined.",
    "සටහන් කළ කෙටි හා දිගුකාලීන බර සාමාන්‍ය සසඳයි. දිගුකාලීන බර ශූන්‍ය නම් අනුපාතය අර්ථ දක්වා නැත.",
    "பதிவான குறுகிய மற்றும் நீண்டகால சுமைச் சராசரிகளை ஒப்பிடுகிறது. நீண்டகால சுமை பூஜ்ஜியமானால் விகிதம் வரையறுக்கப்படாது.",
  ],
  change: [
    "Weekly workload change",
    "සතිපතා පුහුණු බර වෙනස",
    "வாரப் பயிற்சிச் சுமை மாற்றம்",
  ],
  changeDetail: [
    "Compares recorded load in the current and preceding seven-day windows.",
    "වත්මන් හා පෙර දින හතේ කවුළු තුළ වාර්තා කළ බර සසඳයි.",
    "தற்போதைய மற்றும் முந்தைய ஏழு நாள் காலங்களின் பதிவான சுமையை ஒப்பிடுகிறது.",
  ],
  monotony: ["Training monotony", "පුහුණු ඒකාකාරීත්වය", "பயிற்சி ஒரே சீர்மை"],
  monotonyDetail: [
    "Compares average daily load with variation between days. It is undefined when daily load never varies.",
    "සාමාන්‍ය දෛනික බර දින අතර විචලනය සමඟ සසඳයි. වෙනස්කමක් නොමැති නම් අර්ථ දක්වා නැත.",
    "சராசரி தினசரிச் சுமையை நாட்களுக்கிடையிலான மாறுபாட்டுடன் ஒப்பிடுகிறது. மாறுபாடு இல்லாதபோது வரையறுக்கப்படவில்லை.",
  ],
  strain: ["Training strain", "පුහුණු ආතතිය", "பயிற்சி அழுத்தம்"],
  strainDetail: [
    "Combines the weekly load and training monotony. It depends on both inputs being defined.",
    "සතිපතා බර හා පුහුණු ඒකාකාරීත්වය ඒකාබද්ධ කරයි. අගයන් දෙකම අර්ථ දක්වා තිබිය යුතුය.",
    "வாரச் சுமை மற்றும் பயிற்சி ஒரே சீர்மையை இணைக்கிறது. இரண்டு மதிப்புகளும் வரையறுக்கப்பட்டிருக்க வேண்டும்.",
  ],
  wellnessDrop: ["Wellness change", "සුවතා වෙනස", "நலநிலை மாற்றம்"],
  wellnessDetail: [
    "Compares the latest self-reported wellness score with a recent baseline. Missing check-ins leave gaps in that comparison.",
    "නවතම සුවතා අගය මෑත මූලික අගය සමඟ සසඳයි. සටහන් නැති දින සංසන්දනයේ හිඩැස් ඇති කරයි.",
    "சமீபத்திய சுயப்பதிவு நல மதிப்பை அண்மைய அடிப்படை மதிப்புடன் ஒப்பிடுகிறது. பதிவில்லாத நாட்கள் ஒப்பீட்டில் இடைவெளியை ஏற்படுத்தும்.",
  ],
  pain: ["Reported pain flag", "වාර්තා කළ වේදනා සලකුණ", "பதிவான வலி எச்சரிக்கை"],
  heat: ["Heat context flag", "උෂ්ණත්ව සලකුණ", "வெப்பச் சூழல் எச்சரிக்கை"],
  contextDetail: [
    "This flag depends on an available report from an authorized source.",
    "මෙම සලකුණ අවසර ලත් මූලාශ්‍රයක වාර්තාවක් මත රඳා පවතී.",
    "இந்த எச்சரிக்கை அங்கீகரிக்கப்பட்ட மூலத்திலிருந்து கிடைக்கும் அறிக்கையைப் பொறுத்தது.",
  ],
  unknownIndicator: [
    "Backend indicator",
    "පසුපස පද්ධතියේ දර්ශකය",
    "பின்தளக் குறிகாட்டி",
  ],
  unavailableReason: [
    "No reviewed rule set is available for this assessment.",
    "මෙම ඇගයීමට සමාලෝචිත නීති කට්ටලයක් නොමැත.",
    "இந்த மதிப்பீட்டுக்கு மதிப்பாய்வு செய்த விதித் தொகுப்பு கிடைக்கவில்லை.",
  ],
  ratioOnly: [
    "The workload ratio crossed its rule threshold. That signal alone does not change the coaching status.",
    "පුහුණු බර අනුපාතය නීති සීමාව ඉක්මවා ඇත. එය පමණක් පුහුණු තත්ත්වය වෙනස් නොකරයි.",
    "பயிற்சிச் சுமை விகிதம் விதி வரம்பைக் கடந்தது. அந்தக் குறிகாட்டி மட்டும் பயிற்சி நிலையை மாற்றாது.",
  ],
  combined: [
    "Several groups of observations triggered flags together.",
    "නිරීක්ෂණ කාණ්ඩ කිහිපයක් එකවර සලකුණු විය.",
    "பல கவனிப்புக் குழுக்கள் ஒன்றாக எச்சரிக்கைகளைத் தூண்டின.",
  ],
  requirement: ["Minimum required", "අවම අවශ්‍යතාව", "குறைந்தபட்சத் தேவை"],
  todayWellness: [
    "Today’s wellness check-in",
    "අද සුවතා සටහන",
    "இன்றைய நலநிலைப் பதிவு",
  ],
  baseline: [
    "Recent wellness baseline",
    "මෑත සුවතා මූලික අගය",
    "அண்மைய நலநிலை அடிப்படை",
  ],
  trainingWindow: [
    "Training coverage over the prior 28 days",
    "පෙර දින 28 පුහුණු ආවරණය",
    "முந்தைய 28 நாள் பயிற்சிப் பதிவளவு",
  ],
  wellnessWindow: [
    "Wellness coverage over the prior seven days",
    "පෙර දින 7 සුවතා ආවරණය",
    "முந்தைய ஏழு நாள் நலநிலைப் பதிவளவு",
  ],
  teamScope: [
    "Only observations shared with this team were used.",
    "මෙම කණ්ඩායම සමඟ බෙදාගත් නිරීක්ෂණ පමණක් භාවිත කර ඇත.",
    "இந்த அணியுடன் பகிரப்பட்ட கவனிப்புகள் மட்டுமே பயன்படுத்தப்பட்டன.",
  ],
  observations: [
    "Review the observations available for this assessment.",
    "මෙම ඇගයීමට ඇති නිරීක්ෂණ සමාලෝචනය කරන්න.",
    "இந்த மதிப்பீட்டுக்குக் கிடைத்த கவனிப்புகளை மதிப்பாய்வு செய்.",
  ],
  checkInputs: [
    "Check for missing or out-of-date observations before using this assessment.",
    "මෙම ඇගයීම භාවිතයට පෙර අස්ථානගත හෝ කල් ඉකුත් නිරීක්ෂණ පරීක්ෂා කරන්න.",
    "இந்த மதிப்பீட்டைப் பயன்படுத்தும் முன் விடுபட்ட அல்லது பழைய கவனிப்புகளைச் சரிபார்.",
  ],
  discuss: [
    "Discuss the observations with the athlete.",
    "නිරීක්ෂණ ගැන ක්‍රීඩකයා සමඟ සාකච්ඡා කරන්න.",
    "கவனிப்புகளை வீரருடன் கலந்துரையாடு.",
  ],
  prioritize: [
    "Prioritize a coach review before deciding on the session plan.",
    "සැසිය තීරණය කිරීමට පෙර පුහුණුකරුගේ සමාලෝචනයට ප්‍රමුඛත්වය දෙන්න.",
    "அமர்வைத் தீர்மானிக்கும் முன் பயிற்சியாளர் மதிப்பாய்வுக்கு முன்னுரிமை கொடு.",
  ],
  reviewPlan: [
    "Review the planned session with the athlete.",
    "සැලසුම් කළ සැසිය ක්‍රීඩකයා සමඟ සමාලෝචනය කරන්න.",
    "திட்டமிட்ட அமர்வை வீரருடன் மதிப்பாய்வு செய்.",
  ],
  reconsider: [
    "Reconsider the session plan after the coach review.",
    "පුහුණුකරුගේ සමාලෝචනයෙන් පසු සැසි සැලසුම නැවත සලකා බලන්න.",
    "பயிற்சியாளர் மதிப்பாய்வுக்குப் பிறகு அமர்வுத் திட்டத்தை மறுபரிசீலனை செய்.",
  ],
  monitor: [
    "Continue monitoring training and wellness observations.",
    "පුහුණු සහ සුවතා නිරීක්ෂණ දිගටම බලන්න.",
    "பயிற்சி மற்றும் நலநிலை கவனிப்புகளைத் தொடர்ந்து கண்காணி.",
  ],
  checkIn: [
    "Check in with the athlete before training.",
    "පුහුණුවට පෙර ක්‍රීඩකයා සමඟ කතා කරන්න.",
    "பயிற்சிக்கு முன் வீரரிடம் நிலவரத்தைக் கேள்.",
  ],
  report: [
    "Follow your programme’s reporting process for contextual flags.",
    "අදාළ සලකුණු සඳහා වැඩසටහනේ වාර්තා ක්‍රියාවලිය අනුගමනය කරන්න.",
    "சூழல் எச்சரிக்கைகளுக்கு உங்கள் திட்டத்தின் அறிக்கையிடல் நடைமுறையைப் பின்பற்று.",
  ],
  stale: [
    "Source report out of date",
    "මූලාශ්‍ර වාර්තාව කල් ඉකුත් වී ඇත",
    "மூல அறிக்கை பழையது",
  ],
  title: ["Readiness assessment", "සූදානම පිළිබඳ ඇගයීම", "தயார்நிலை மதிப்பீடு"],
  history: ["Readiness history", "සූදානම් ඇගයීම් ඉතිහාසය", "தயார்நிலை வரலாறு"],
  green: [
    "Green · No current coaching flags",
    "කොළ · දැනට සලකුණු නැත",
    "பச்சை · தற்போதைய எச்சரிக்கை இல்லை",
  ],
  amber: [
    "Amber · Review indicators",
    "ඇම්බර් · දර්ශක සමාලෝචනය කරන්න",
    "மஞ்சள் · குறிகாட்டிகளை மதிப்பாய்வு செய்",
  ],
  red: [
    "Red · Priority review",
    "රතු · ප්‍රමුඛ සමාලෝචනය",
    "சிவப்பு · முன்னுரிமை மதிப்பாய்வு",
  ],
  insufficient_data: [
    "Insufficient data",
    "ප්‍රමාණවත් දත්ත නැත",
    "போதிய தரவு இல்லை",
  ],
  greenMeaning: [
    "The available rules found no current coaching flags. This assessment does not establish that it is safe to train.",
    "දැනට ඇති නීති අනුව සලකුණු හමු නොවීය. මෙම ඇගයීම පුහුණුව ආරක්ෂිත බව තහවුරු නොකරයි.",
    "கிடைக்கக்கூடிய விதிகள் தற்போதைய எச்சரிக்கையைக் கண்டறியவில்லை. பயிற்சி பாதுகாப்பானது என்பதை இந்த மதிப்பீடு உறுதிசெய்யாது.",
  ],
  amberMeaning: [
    "Review the flagged observations with the athlete when planning the session.",
    "සැසිය සැලසුම් කරන විට සලකුණු කළ නිරීක්ෂණ ක්‍රීඩකයා සමඟ සමාලෝචනය කරන්න.",
    "அமர்வைத் திட்டமிடும்போது குறிக்கப்பட்ட கவனிப்புகளை வீரருடன் மதிப்பாய்வு செய்.",
  ],
  redMeaning: [
    "The rules flagged observations for priority coaching review.",
    "නීති මඟින් ප්‍රමුඛ පුහුණු සමාලෝචනය සඳහා නිරීක්ෂණ සලකුණු කර ඇත.",
    "பயிற்சியாளரின் முன்னுரிமை மதிப்பாய்வுக்கான கவனிப்புகளை விதிகள் குறித்துள்ளன.",
  ],
  insufficientMeaning: [
    "Available observations are too limited for a readiness assessment.",
    "සූදානම ඇගයීමට ඇති නිරීක්ෂණ ප්‍රමාණවත් නැත.",
    "தயார்நிலையை மதிப்பிடுவதற்குக் கிடைத்த கவனிப்புகள் போதவில்லை.",
  ],
  disclaimer: [
    "For coaching discussions. This assessment cannot diagnose conditions or provide medical clearance.",
    "පුහුණු සාකච්ඡා සඳහා. මෙම ඇගයීමෙන් රෝග විනිශ්චය හෝ වෛද්‍ය අවසර ලබා දිය නොහැක.",
    "பயிற்சி கலந்துரையாடலுக்காக. இந்த மதிப்பீடு நோயறிதல் அல்லது மருத்துவ அனுமதி வழங்காது.",
  ],
  demo: ["Demonstration rules", "ආදර්ශ නීති", "விளக்க விதிகள்"],
  unvalidated: ["Unvalidated rules", "තහවුරු නොකළ නීති", "சரிபார்க்கப்படாத விதிகள்"],
  unknownValidation: [
    "Rule validation status unavailable",
    "නීති තහවුරු කිරීමේ තත්ත්වය නොමැත",
    "விதி சரிபார்ப்பு நிலை கிடைக்கவில்லை",
  ],
  validationNoClearance: [
    "Clinical validation has not been established for these rules.",
    "මෙම නීති සඳහා සායනික තහවුරු කිරීමක් තහවුරු වී නොමැත.",
    "இந்த விதிகளுக்கு மருத்துவச் சரிபார்ப்பு நிறுவப்படவில்லை.",
  ],
  version: ["Ruleset version", "නීති කට්ටල අනුවාදය", "விதித் தொகுப்பு பதிப்பு"],
  assessed: ["Assessed", "ඇගයූ වේලාව", "மதிப்பிட்ட நேரம்"],
  timestampMissing: [
    "Assessment time unavailable",
    "ඇගයීම් වේලාව නොමැත",
    "மதிப்பீட்டு நேரம் கிடைக்கவில்லை",
  ],
  indicators: ["Triggered indicators", "සලකුණු කළ දර්ශක", "தூண்டப்பட்ட குறிகாட்டிகள்"],
  noFlags: [
    "No indicators were triggered by the available rules.",
    "ඇති නීති අනුව දර්ශක සලකුණු වී නොමැත.",
    "கிடைத்த விதிகளால் எந்தக் குறிகாட்டியும் தூண்டப்படவில்லை.",
  ],
  missingFlags: [
    "There are no triggered indicators to show for this assessment.",
    "මෙම ඇගයීමට පෙන්විය හැකි සලකුණු කළ දර්ශක නැත.",
    "இந்த மதிப்பீட்டில் காட்டத் தூண்டப்பட்ட குறிகாட்டிகள் இல்லை.",
  ],
  action: [
    "Suggested coaching action",
    "යෝජිත පුහුණු ක්‍රියාමාර්ගය",
    "பரிந்துரைக்கப்பட்ட பயிற்சி நடவடிக்கை",
  ],
  actionMissing: [
    "No coaching action was provided.",
    "පුහුණු ක්‍රියාමාර්ගයක් ලබා දී නැත.",
    "பயிற்சி நடவடிக்கை வழங்கப்படவில்லை.",
  ],
  completeness: ["Data completeness", "දත්ත සම්පූර්ණත්වය", "தரவு முழுமை"],
  missing: ["Missing data", "දත්ත නැත", "தரவு இல்லை"],
  unavailable: ["Unavailable", "ලබාගත නොහැක", "கிடைக்கவில்லை"],
  explain: ["Explain indicator", "දර්ශකය පැහැදිලි කරන්න", "குறிகாட்டியை விளக்கு"],
  noExplanation: [
    "No further explanation was provided.",
    "තවත් පැහැදිලි කිරීමක් ලබා දී නැත.",
    "கூடுதல் விளக்கம் வழங்கப்படவில்லை.",
  ],
  noHistory: [
    "No readiness assessments are available for this period.",
    "මෙම කාලයට සූදානම් ඇගයීම් නැත.",
    "இந்தக் காலத்திற்குத் தயார்நிலை மதிப்பீடுகள் இல்லை.",
  ],
  noAssessment: [
    "No assessment is available.",
    "ඇගයීමක් නොමැත.",
    "மதிப்பீடு கிடைக்கவில்லை.",
  ],
  loadError: [
    "Couldn’t load readiness assessments.",
    "සූදානම් ඇගයීම් ලබාගත නොහැක.",
    "தயார்நிலை மதிப்பீடுகளை ஏற்ற முடியவில்லை.",
  ],
  details: ["View assessment", "ඇගයීම බලන්න", "மதிப்பீட்டைப் பார்"],
  training: ["Training logs", "පුහුණු සටහන්", "பயிற்சிப் பதிவுகள்"],
  wellness: ["Wellness check-ins", "සුවතා සටහන්", "நலநிலைப் பதிவுகள்"],
} as const;

export function readinessCopy(locale: Locale) {
  const index = locale === "en" ? 0 : locale === "si" ? 1 : 2;
  return (key: keyof typeof messages) => messages[key][index];
}

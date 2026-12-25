import type { Locale } from "@/i18n/config";
import { featureCopy } from "@/i18n/messages";

export const messages = {
  title: ["Performance reports", "කාර්යසාධන වාර්තා", "செயல்திறன் அறிக்கைகள்"],
  week: ["Weekly report", "සතිපතා වාර්තාව", "வார அறிக்கை"],
  range: ["Date range", "දින පරාසය", "தேதி வரம்பு"],
  season: ["Season report", "වාර වාර්තාව", "பருவ அறிக்கை"],
  start: ["Start date", "ආරම්භක දිනය", "தொடக்கத் தேதி"],
  end: ["End date", "අවසන් දිනය", "முடிவுத் தேதி"],
  apply: ["Apply filters", "පෙරහන් යොදන්න", "வடிப்பான்களைப் பயன்படுத்து"],
  invalid: [
    "Choose dates in order, up to 366 days.",
    "පිළිවෙළින් දින තෝරන්න. උපරිමය දින 366 කි.",
    "தேதிகளை வரிசையாகத் தேர்ந்தெடுக்கவும். அதிகபட்சம் 366 நாட்கள்.",
  ],
  error: [
    "Couldn’t load this report. Check the selected team and dates, then try again.",
    "වාර්තාව ලබාගත නොහැක. කණ්ඩායම සහ දින පරීක්ෂා කර නැවත උත්සාහ කරන්න.",
    "அறிக்கையை ஏற்ற முடியவில்லை. அணியையும் தேதிகளையும் சரிபார்த்து மீண்டும் முயலவும்.",
  ],
  empty: [
    "No observations for these filters.",
    "මෙම පෙරහන් සඳහා දත්ත නොමැත.",
    "இந்த வடிப்பான்களுக்கு தரவுகள் இல்லை.",
  ],
  noTeams: [
    "Create a team to view squad reports.",
    "කණ්ඩායම් වාර්තා බැලීමට කණ්ඩායමක් සාදන්න.",
    "அணி அறிக்கைகளைப் பார்க்க ஓர் அணியை உருவாக்கவும்.",
  ],
  csv: ["Export CSV", "CSV නිර්යාත කරන්න", "CSV ஏற்றுமதி செய்"],
  exportError: [
    "Couldn’t export this report. Check your access and try again.",
    "වාර්තාව නිර්යාත කිරීමට නොහැක. ප්‍රවේශය පරීක්ෂා කර නැවත උත්සාහ කරන්න.",
    "அறிக்கையை ஏற்றுமதி செய்ய முடியவில்லை. அணுகலைச் சரிபார்த்து மீண்டும் முயலவும்.",
  ],
  print: ["Print report", "වාර්තාව මුද්‍රණය කරන්න", "அறிக்கையை அச்சிடு"],
  overview: ["Squad overview", "කණ්ඩායම් දළ විශ්ලේෂණය", "அணியின் கண்ணோட்டம்"],
  summary: ["Training summary", "පුහුණු සාරාංශය", "பயிற்சிச் சுருக்கம்"],
  load: ["Training load (AU)", "පුහුණු බර (AU)", "பயிற்சிச் சுமை (AU)"],
  loadHelp: [
    "Session load is duration in minutes multiplied by perceived effort. Trends use visible observations and show missing days as gaps.",
    "සැසි බර යනු මිනිත්තු ගණන දැනුණු වෙහෙසෙන් ගුණ කිරීමයි. ප්‍රවණතා දෘශ්‍ය දත්ත භාවිත කරන අතර දත්ත නැති දින හිස්ව පෙන්වයි.",
    "அமர்வுச் சுமை என்பது நிமிடங்களையும் உணரப்பட்ட முயற்சியையும் பெருக்குவது. போக்குகள் கிடைக்கும் தரவுகளைப் பயன்படுத்தி, தரவில்லா நாட்களை இடைவெளிகளாகக் காட்டுகின்றன.",
  ],
  wellness: ["Wellness trend", "සුවතා ප්‍රවණතාව", "நலப் போக்கு"],
  wellnessHelp: [
    "The backend combines five ratings on a 0–100 scale. Higher scores indicate better self-reported wellness.",
    "සේවාදායකය අගයන් පහ 0–100 පරාසයකට එක් කරයි. ඉහළ අගයන් වඩා හොඳ ස්වයං වාර්තාගත සුවතාව දක්වයි.",
    "சேவையகம் ஐந்து மதிப்பீடுகளை 0–100 அளவில் இணைக்கிறது. அதிக மதிப்பெண் சிறந்த சுய அறிக்கை நலத்தைக் குறிக்கிறது.",
  ],
  compliance: ["Logging compliance", "සටහන් සම්පූර්ණතාව", "பதிவு நிறைவு"],
  complianceHelp: [
    "Session compliance counts completed assignments with a linked log. Wellness compliance counts check-ins on assigned days. A missing denominator means the rate is unavailable.",
    "සැසි සම්පූර්ණතාව සම්බන්ධිත සටහනක් සහිත අවසන් පැවරුම් ගණනය කරයි. සුවතා සම්පූර්ණතාව පැවරුම් ඇති දින පරීක්ෂණ ගණනය කරයි. හරයක් නොමැති විට අනුපාතය නොලැබේ.",
    "அமர்வு நிறைவு இணைக்கப்பட்ட பதிவு உள்ள முடிந்த ஒதுக்கீடுகளைக் கணக்கிடுகிறது. நல நிறைவு ஒதுக்கீடு உள்ள நாட்களின் பதிவுகளைக் கணக்கிடுகிறது. வகுக்கும் எண்ணிக்கை இல்லையெனில் விகிதம் கிடைக்காது.",
  ],
  readiness: [
    "Readiness distribution",
    "සූදානම් තත්ත්ව ව්‍යාප්තිය",
    "தயார்நிலைப் பகிர்வு",
  ],
  readinessDays: [
    "Counts represent athlete-days",
    "ගණන් ක්‍රීඩක-දින නියෝජනය කරයි",
    "எண்ணிக்கைகள் வீரர்-நாட்களைக் குறிக்கின்றன",
  ],
  reviews: ["Reviews", "සමාලෝචන", "மதிப்பாய்வுகள்"],
  acknowledgements: ["Acknowledgements", "පිළිගැනීම්", "பெறுதல் உறுதிகள்"],
  redAdjustments: [
    "Red alerts followed by an adjustment",
    "වෙනස්කමක් සිදු කළ රතු අවවාද",
    "மாற்றம் செய்யப்பட்ட சிவப்பு எச்சரிக்கைகள்",
  ],
  adjustmentsHelp: [
    "Recorded actions in the selected period. The alert rate counts visible red alerts followed by a recorded adjustment within seven days and within the report dates.",
    "තෝරාගත් දිනවල සටහන් කළ ක්‍රියා. දින හතක් තුළ සහ වාර්තා දින අතර වෙනස්කමක් සටහන් කළ දෘශ්‍ය රතු අවවාද ගණනය කරයි.",
    "தேர்ந்தெடுத்த காலத்தில் பதிவான நடவடிக்கைகள். ஏழு நாட்களுக்குள்ளும் அறிக்கைக் காலத்துக்குள்ளும் மாற்றம் செய்யப்பட்ட சிவப்பு எச்சரிக்கைகளை விகிதம் கணக்கிடுகிறது.",
  ],
  readinessHelp: [
    "Readiness reflects the available evidence and rules for the reported date. It does not establish medical clearance.",
    "සූදානම් තත්ත්වය වාර්තා දිනයට ඇති දත්ත හා නීති මත පදනම් වේ. එය වෛද්‍ය අවසරයක් නොවේ.",
    "தயார்நிலை அறிக்கைத் தேதிக்குக் கிடைக்கும் ஆதாரங்களையும் விதிகளையும் சார்ந்தது. இது மருத்துவ அனுமதி அல்ல.",
  ],
  adjustments: ["Coaching adjustments", "පුහුණු වෙනස්කම්", "பயிற்சியாளர் மாற்றங்கள்"],
  followUps: ["Follow-ups", "පසු විපරම්", "பின்தொடர்வுகள்"],
  heat: ["Heat advisory history", "උෂ්ණ උපදෙස් ඉතිහාසය", "வெப்ப ஆலோசனை வரலாறு"],
  heatHelp: [
    "Historical advisories are planning records. Estimates may differ from measured conditions.",
    "පෙර උපදෙස් සැලසුම් සටහන් වේ. ඇස්තමේන්තු මනින ලද තත්ත්වවලින් වෙනස් විය හැක.",
    "முந்தைய ஆலோசனைகள் திட்டமிடல் பதிவுகள். மதிப்பீடுகள் அளவிடப்பட்ட நிலைகளிலிருந்து மாறலாம்.",
  ],
  privacy: [
    "Squad reports include team-visible data only. Private and absent records are indistinguishable. Season reports apply the current roster and sharing rules.",
    "කණ්ඩායම් වාර්තා කණ්ඩායමට දෘශ්‍ය දත්ත පමණක් පෙන්වයි. පෞද්ගලික සහ නොමැති සටහන් වෙන් කළ නොහැක. වාර වාර්තාවලට වත්මන් කණ්ඩායම සහ බෙදාගැනීමේ නීති අදාළ වේ.",
    "அணி அறிக்கைகளில் அணிக்குத் தெரியும் தரவு மட்டுமே உள்ளது. தனிப்பட்ட பதிவையும் இல்லாத பதிவையும் வேறுபடுத்த முடியாது. பருவ அறிக்கைகளுக்கு தற்போதைய அணிப் பட்டியலும் பகிர்வு விதிகளும் பொருந்தும்.",
  ],
  missing: ["Unavailable", "ලබාගත නොහැක", "கிடைக்கவில்லை"],
  observed: ["Observed", "නිරීක්ෂිත", "பதிவானவை"],
  sessions: ["Training sessions", "පුහුණු සැසි", "பயிற்சி அமர்வுகள்"],
  checkIns: ["Wellness check-ins", "සුවතා සටහන්", "நலப் பதிவுகள்"],
  combined: ["Combined", "ඒකාබද්ධ", "ஒருங்கிணைந்தது"],
  athletes: ["Athletes", "ක්‍රීඩකයින්", "விளையாட்டு வீரர்கள்"],
  date: ["Date", "දිනය", "தேதி"],
  venue: ["Venue", "ස්ථානය", "இடம்"],
  recommendation: ["Recommendation", "නිර්දේශය", "பரிந்துரை"],
  estimate: [
    "Heat index estimate",
    "උෂ්ණ දර්ශක ඇස්තමේන්තුව",
    "வெப்பக் குறியீட்டு மதிப்பீடு",
  ],
} as const;

export const reportCopy = (locale: Locale) => featureCopy(messages, locale);

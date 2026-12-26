import type { Locale } from "@/i18n/config";
import { featureCopy } from "@/i18n/messages";

export const messages = {
  title: [
    "Heat safety advisor",
    "උෂ්ණත්ව ආරක්ෂණ උපදේශක",
    "வெப்பப் பாதுகாப்பு ஆலோசகர்",
  ],
  overview: ["Heat overview", "උෂ්ණත්ව දළ විශ්ලේෂණය", "வெப்பக் கண்ணோட்டம்"],
  open: ["Open heat advisor", "උෂ්ණත්ව උපදේශක විවෘත කරන්න", "வெப்ப ஆலோசகரைத் திற"],
  venue: ["Training venue", "පුහුණු ස්ථානය", "பயிற்சி இடம்"],
  date: ["Session date", "සැසිය පැවැත්වෙන දිනය", "அமர்வு தேதி"],
  time: ["Session time", "සැසිය පැවැත්වෙන වේලාව", "அமர்வு நேரம்"],
  assess: ["Check forecast", "අනාවැකිය බලන්න", "முன்னறிவிப்பைப் பார்"],
  noTeams: [
    "Add a team to use the heat advisor.",
    "උපදේශකය භාවිත කිරීමට කණ්ඩායමක් එක් කරන්න.",
    "ஆலோசகரைப் பயன்படுத்த ஓர் அணியைச் சேர்.",
  ],
  noVenues: [
    "Add a training venue to check the forecast.",
    "අනාවැකිය බැලීමට පුහුණු ස්ථානයක් එක් කරන්න.",
    "முன்னறிவிப்பைப் பார்க்க பயிற்சி இடத்தைச் சேர்.",
  ],
  manageVenues: ["Manage venues", "ස්ථාන කළමනාකරණය", "இடங்களை நிர்வகி"],
  badTime: [
    "Choose a valid date and time for this venue.",
    "මෙම ස්ථානය සඳහා වලංගු දිනයක් සහ වේලාවක් තෝරන්න.",
    "இந்த இடத்திற்குச் செல்லுபடியான தேதி, நேரத்தைத் தேர்ந்தெடு.",
  ],
  wrongTeam: [
    "This team is unavailable.",
    "මෙම කණ්ඩායම ලබා ගත නොහැක.",
    "இந்த அணி கிடைக்கவில்லை.",
  ],
  loadingError: [
    "Couldn’t load the heat advisor. Try again.",
    "උපදේශකය පූරණය කළ නොහැක. යළි උත්සාහ කරන්න.",
    "ஆலோசகரை ஏற்ற முடியவில்லை. மீண்டும் முயல்.",
  ],
  weather: ["Weather overview", "කාලගුණ දළ විශ්ලේෂණය", "வானிலைக் கண்ணோட்டம்"],
  temperature: ["Air temperature", "වායු උෂ්ණත්වය", "காற்று வெப்பநிலை"],
  humidity: ["Relative humidity", "සාපේක්ෂ ආර්ද්‍රතාවය", "சார்பு ஈரப்பதம்"],
  solar: ["Solar radiation", "සූර්ය විකිරණය", "சூரியக் கதிர்வீச்சு"],
  wind: ["Wind speed", "සුළං වේගය", "காற்றின் வேகம்"],
  heatIndex: [
    "Estimated shade heat index",
    "ඇස්තමේන්තුගත සෙවණේ තාප දර්ශකය",
    "மதிப்பிடப்பட்ட நிழல் வெப்பக் குறியீடு",
  ],
  measured: [
    "Measured on-site conditions",
    "ස්ථානයේ මැනූ තත්ත්වය",
    "இடத்திலேயே அளவிடப்பட்ட நிலை",
  ],
  noMeasured: [
    "No on-site measurement is available here.",
    "මෙහි ස්ථානයේ මිනුමක් නොමැත.",
    "இங்கு இடத்திலேயே அளந்த தரவு கிடைக்கவில்லை.",
  ],
  distinction: [
    "The estimate comes from forecast weather. Conditions measured at the venue can differ.",
    "ඇස්තමේන්තුව කාලගුණ අනාවැකිය මත පදනම් වේ. ස්ථානයේ මැනූ තත්ත්ව වෙනස් විය හැක.",
    "மதிப்பீடு வானிலை முன்னறிவிப்பிலிருந்து பெறப்படுகிறது. இடத்தில் நேரடியாக அளந்த நிலைகள் மாறுபடலாம்.",
  ],
  status: ["Heat recommendation", "උෂ්ණත්ව නිර්දේශය", "வெப்பப் பரிந்துரை"],
  GO: ["GO", "ඉදිරියට යන්න", "தொடரலாம்"],
  CAUTION: ["CAUTION", "ප්‍රවේශම් වන්න", "எச்சரிக்கை"],
  STOP: ["STOP", "නවත්වන්න", "நிறுத்து"],
  UNKNOWN: ["UNKNOWN", "නොදනී", "தெரியவில்லை"],
  unknownReason: [
    "No heat recommendation is available for this time.",
    "මෙම වේලාවට උෂ්ණත්ව නිර්දේශයක් නොමැත.",
    "இந்த நேரத்திற்கான வெப்பப் பரிந்துரை கிடைக்கவில்லை.",
  ],
  rules: ["Triggered heat rules", "සක්‍රිය වූ උෂ්ණත්ව නීති", "தூண்டப்பட்ட வெப்ப விதிகள்"],
  noRules: [
    "No triggered rules were reported.",
    "සක්‍රිය වූ නීති වාර්තා වී නැත.",
    "தூண்டப்பட்ட விதிகள் தெரிவிக்கப்படவில்லை.",
  ],
  ruleUnavailable: [
    "Rule details unavailable",
    "නීතියේ විස්තර නොමැත",
    "விதி விவரங்கள் கிடைக்கவில்லை",
  ],
  guidance: [
    "Reviewed hydration and rest guidance",
    "සමාලෝචිත ජලපාන සහ විවේක මඟපෙන්වීම",
    "மதிப்பாய்வு செய்யப்பட்ட நீரேற்றம் மற்றும் ஓய்வு வழிகாட்டுதல்",
  ],
  hydration: ["Hydration", "ජලපානය", "நீரேற்றம்"],
  rest: ["Rest breaks", "විවේක කාල", "ஓய்வு இடைவேளைகள்"],
  noGuidance: [
    "Reviewed guidance is unavailable for this assessment.",
    "මෙම ඇගයීමට සමාලෝචිත මඟපෙන්වීම ලබාගත නොහැක.",
    "இந்த மதிப்பீட்டுக்கு மதிப்பாய்வு செய்யப்பட்ட வழிகாட்டுதல் கிடைக்கவில்லை.",
  ],
  stale: [
    "This forecast is out of date. Refresh to check for current conditions.",
    "අනාවැකිය කල් ඉකුත් වී ඇත. යාවත්කාලීන වන තෙක් නිර්දේශය ලබාගත නොහැක.",
    "இந்த முன்னறிவிப்பு காலாவதியானது. புதுப்பிக்கும் வரை பரிந்துரை கிடைக்காது.",
  ],
  unavailable: [
    "Forecast unavailable for this venue and time.",
    "මෙම ස්ථානයට සහ වේලාවට අනාවැකිය ලබාගත නොහැක.",
    "இந்த இடத்திற்கும் நேரத்திற்கும் முன்னறிவிப்பு கிடைக்கவில்லை.",
  ],
  missing: ["Unavailable", "ලබාගත නොහැක", "கிடைக்கவில்லை"],
  synthetic: ["Synthetic demo", "කෘත්‍රිම ආදර්ශ දත්ත", "செயற்கை விளக்கத் தரவு"],
  source: ["Forecast source", "අනාවැකි මූලාශ්‍රය", "முன்னறிவிப்பு மூலம்"],
  updated: ["Last updated", "අවසන් යාවත්කාලීන කිරීම", "கடைசியாகப் புதுப்பித்தது"],
  selected: ["Selected session", "තෝරාගත් සැසිය", "தேர்ந்தெடுத்த அமர்வு"],
  threshold: ["Reviewed threshold", "සමාලෝචිත සීමාව", "மதிப்பாய்வு செய்யப்பட்ட வரம்பு"],
  retrieved: [
    "The timestamp shows when LoadLens retrieved the forecast.",
    "වේලාව පෙන්වන්නේ LoadLens අනාවැකිය ලබාගත් විටයි.",
    "LoadLens முன்னறிவிப்பைப் பெற்ற நேரம் காட்டப்படுகிறது.",
  ],
  checkSelection: [
    "Check the forecast for the new session time.",
    "නව සැසි වේලාව සඳහා අනාවැකිය බලන්න.",
    "புதிய அமர்வு நேரத்துக்கான முன்னறிவிப்பைப் பார்.",
  ],
  hourly: ["Hourly forecast", "පැයක අනාවැකිය", "மணிநேர முன்னறிவிப்பு"],
  metric: ["Forecast metric", "අනාවැකි මිනුම", "முன்னறிவிப்பு அளவு"],
  table: ["View hourly data", "පැයක දත්ත බලන්න", "மணிநேரத் தரவைப் பார்"],
  gaps: [
    "Gaps indicate unavailable values.",
    "හිස් තැන් දත්ත නොමැති බව පෙන්වයි.",
    "இடைவெளிகள் தரவு கிடைக்கவில்லை என்பதைக் குறிக்கின்றன.",
  ],
  alternatives: [
    "Compare training times",
    "පුහුණු වේලාවන් සසඳන්න",
    "பயிற்சி நேரங்களை ஒப்பிடு",
  ],
  policy: ["Reviewed policy", "සමාලෝචිත ප්‍රතිපත්තිය", "மதிப்பாய்வு செய்யப்பட்ட கொள்கை"],
  directive: ["School directive", "පාසල් උපදෙස්", "பள்ளி அறிவுறுத்தல்"],
  guidanceSource: [
    "NATA position statement",
    "NATA ප්‍රකාශය",
    "NATA நிலைப்பாட்டு அறிக்கை",
  ],
  method: [
    "NWS heat index for shade and light wind",
    "සෙවණ සහ සැහැල්ලු සුළඟ සඳහා NWS උෂ්ණත්ව දර්ශකය",
    "நிழல் மற்றும் மெல்லிய காற்றுக்கான NWS வெப்பக் குறியீடு",
  ],
  closure: [
    "An official closure applies at this time.",
    "මෙම වේලාවේ නිල වසා දැමීමක් අදාළ වේ.",
    "இந்த நேரத்தில் அதிகாரப்பூர்வ மூடல் அமலில் உள்ளது.",
  ],
  aboveStop: [
    "The estimate reached the reviewed stop threshold.",
    "ඇස්තමේන්තුව සමාලෝචිත නැවතුම් සීමාවට ළඟා විය.",
    "மதிப்பீடு மதிப்பாய்வு செய்யப்பட்ட நிறுத்த வரம்பை அடைந்தது.",
  ],
  aboveCaution: [
    "The estimate reached the reviewed caution threshold.",
    "ඇස්තමේන්තුව සමාලෝචිත ප්‍රවේශම් සීමාවට ළඟා විය.",
    "மதிப்பீடு மதிப்பாய்வு செய்யப்பட்ட எச்சரிக்கை வரம்பை அடைந்தது.",
  ],
  belowReviewed: [
    "The estimate is below the thresholds in the reviewed venue policy.",
    "ඇස්තමේන්තුව සමාලෝචිත ස්ථාන ප්‍රතිපත්තියේ සීමාවලට පහළින් ඇත.",
    "மதிப்பீடு அந்த இடத்தின் மதிப்பாய்வு செய்யப்பட்ட கொள்கை வரம்புகளுக்குக் கீழே உள்ளது.",
  ],
  policyUnavailable: [
    "A reviewed policy covering this venue and time is unavailable.",
    "මෙම ස්ථානය සහ වේලාව ආවරණය කරන සමාලෝචිත ප්‍රතිපත්තියක් නොමැත.",
    "இந்த இடத்திற்கும் நேரத்திற்குமான மதிப்பாய்வு செய்யப்பட்ட கொள்கை கிடைக்கவில்லை.",
  ],
  outsideRange: [
    "Conditions are outside the supported heat-index range.",
    "තත්ත්ව උෂ්ණත්ව දර්ශකයේ සහාය දක්වන පරාසයෙන් පිටතය.",
    "நிலைமைகள் வெப்பக் குறியீட்டின் ஆதரிக்கப்படும் வரம்புக்கு வெளியே உள்ளன.",
  ],
  goDisabled: [
    "The reviewed policy does not authorize a GO recommendation.",
    "සමාලෝචිත ප්‍රතිපත්තිය GO නිර්දේශයට අවසර නොදෙයි.",
    "மதிப்பாய்வு செய்யப்பட்ட கொள்கை GO பரிந்துரையை அனுமதிக்கவில்லை.",
  ],
  practicePassed: [
    "The selected start time has passed.",
    "තෝරාගත් ආරම්භ වේලාව ගත වී ඇත.",
    "தேர்ந்தெடுத்த தொடக்க நேரம் கடந்துவிட்டது.",
  ],
  incomplete: [
    "One or more forecast inputs are missing.",
    "අනාවැකියේ ආදාන එකක් හෝ කිහිපයක් අස්ථානගත වී ඇත.",
    "முன்னறிவிப்புக்கான ஒன்று அல்லது பல உள்ளீடுகள் இல்லை.",
  ],
  rateLimited: [
    "The weather provider is limiting requests. Try again later.",
    "කාලගුණ සැපයුම්කරු ඉල්ලීම් සීමා කරයි. පසුව යළි උත්සාහ කරන්න.",
    "வானிலை வழங்குநர் கோரிக்கைகளைக் கட்டுப்படுத்துகிறார். பின்னர் மீண்டும் முயல்.",
  ],
  shadedBreaks: [
    "Use shade or a designated cooling area for rest breaks.",
    "විවේක සඳහා සෙවණ හෝ නම් කළ සිසිලන ප්‍රදේශයක් භාවිත කරන්න.",
    "ஓய்வு இடைவேளைகளுக்கு நிழல் அல்லது நியமிக்கப்பட்ட குளிர்வுப் பகுதியைப் பயன்படுத்து.",
  ],
  timeToDrink: [
    "Allow enough break time for all athletes to drink fluids.",
    "සියලු ක්‍රීඩකයන්ට දියර පානය කිරීමට ප්‍රමාණවත් විවේක කාලයක් දෙන්න.",
    "அனைத்து வீரர்களும் திரவம் அருந்த இடைவேளையில் போதிய நேரம் கொடு.",
  ],
  noClearance: [
    "Use the estimate for planning. Follow official restrictions and check actual venue conditions.",
    "සැලසුම් සඳහා ඇස්තමේන්තුව භාවිත කරන්න. නිල සීමා අනුගමනය කර ස්ථානයේ සැබෑ තත්ත්ව පරීක්ෂා කරන්න.",
    "திட்டமிடலுக்கு மதிப்பீட்டைப் பயன்படுத்து. அதிகாரப்பூர்வ கட்டுப்பாடுகளைப் பின்பற்றி இடத்தின் உண்மை நிலையைச் சரிபார்.",
  ],
  noAlternatives: [
    "No other forecast times are available.",
    "වෙනත් අනාවැකි වේලාවන් නොමැත.",
    "வேறு முன்னறிவிப்பு நேரங்கள் கிடைக்கவில்லை.",
  ],
  useTime: ["Use this time", "මෙම වේලාව භාවිත කරන්න", "இந்த நேரத்தைப் பயன்படுத்து"],
} as const;

export function heatCopy(locale: Locale) {
  return featureCopy(messages, locale);
}

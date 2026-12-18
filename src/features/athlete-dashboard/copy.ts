import type { Locale } from "@/i18n/locale";

const messages = {
  hello: ["Hello", "ආයුබෝවන්", "வணக்கம்"],
  daily: ["Today", "අද", "இன்று"],
  loadError: [
    "Couldn’t load your dashboard.",
    "ඔබේ පුවරුව පූරණය කළ නොහැක.",
    "உங்கள் முகப்பை ஏற்ற முடியவில்லை.",
  ],
  wellnessUnavailable: [
    "Today’s check-in status is unavailable.",
    "අද සුවතා සටහන් තත්ත්වය ලබාගත නොහැක.",
    "இன்றைய நலப் பதிவு நிலை கிடைக்கவில்லை.",
  ],
  checkIn: ["Check in now", "දැන් සුවතා සටහන එක් කරන්න", "இப்போது நலனைப் பதிவு செய்"],
  analytics: [
    "View training analytics",
    "පුහුණු විශ්ලේෂණ බලන්න",
    "பயிற்சிப் பகுப்பாய்வைப் பார்",
  ],
  recent: ["Recent training", "මෑත පුහුණුව", "சமீபத்திய பயிற்சி"],
  noRecent: [
    "Your logged sessions will appear here.",
    "ඔබ සටහන් කළ සැසි මෙහි දිස්වනු ඇත.",
    "பதிவு செய்த அமர்வுகள் இங்கே தோன்றும்.",
  ],
  trainingHistory: [
    "View training history",
    "පුහුණු ඉතිහාසය බලන්න",
    "பயிற்சி வரலாற்றைப் பார்",
  ],
  plannedEstimate: [
    "Planned estimate",
    "සැලසුම් කළ ඇස්තමේන්තුව",
    "திட்டமிட்ட மதிப்பீடு",
  ],
  upcoming: ["Upcoming training", "ඉදිරි පුහුණුව", "வரவிருக்கும் பயிற்சி"],
  noUpcoming: [
    "No upcoming sessions are assigned.",
    "ඉදිරි සැසි පවරා නැත.",
    "வரவிருக்கும் அமர்வுகள் ஒதுக்கப்படவில்லை.",
  ],
  openTeam: ["Open team", "කණ්ඩායම විවෘත කරන්න", "அணியைத் திற"],
  noTeams: [
    "You haven’t joined a team yet.",
    "ඔබ තවම කණ්ඩායමකට එක් වී නැත.",
    "நீங்கள் இதுவரை ஓர் அணியில் சேரவில்லை.",
  ],
  secondsAgo: [
    "Refreshing dashboard",
    "පුවරුව යාවත්කාලීන වෙමින්",
    "முகப்பு புதுப்பிக்கப்படுகிறது",
  ],
  minutes: ["min", "මිනි", "நிமி"],
  sevenDays: ["Last 7 days", "පසුගිය දින 7", "கடந்த 7 நாட்கள்"],
  totalLoad: ["Weekly training load", "සතිපතා පුහුණු බර", "வாராந்திரப் பயிற்சிச் சுமை"],
  trainingCoverage: [
    "Training days recorded",
    "සටහන් කළ පුහුණු දින",
    "பதிவான பயிற்சி நாட்கள்",
  ],
  overallWellness: ["Overall wellness", "සමස්ත සුවතාව", "ஒட்டுமொத்த நலநிலை"],
  provisional: [
    "Today’s figures may change as you add logs.",
    "ඔබ සටහන් එකතු කරන විට අද අගයන් වෙනස් විය හැක.",
    "பதிவுகளைச் சேர்க்கும்போது இன்றைய மதிப்புகள் மாறலாம்.",
  ],
  dashboardDate: ["Dashboard date", "පුවරුවේ දිනය", "முகப்புத் தேதி"],
} as const;

export function dashboardCopy(locale: Locale) {
  const index = locale === "en" ? 0 : locale === "si" ? 1 : 2;
  return (key: keyof typeof messages) => messages[key][index];
}

import {
  Activity,
  Building2,
  ClipboardCheck,
  Settings2,
  ShieldCheck,
  FileClock,
  CalendarDays,
  HeartPulse,
  ClipboardList,
  ChartNoAxesCombined,
  LayoutDashboard,
  Users,
  ThermometerSun,
  UserRoundCog,
  type LucideIcon,
} from "lucide-react";
import type { Messages } from "@/i18n/en";

export type Role = "athlete" | "coach" | "admin";
export type NavItem = { label: keyof Messages; href: string; icon: LucideIcon };

export const navigation: Record<Role, NavItem[]> = {
  athlete: [
    { label: "dashboard", href: "/athlete", icon: LayoutDashboard },
    { label: "training", href: "/athlete/training", icon: Activity },
    { label: "recovery", href: "/athlete/recovery", icon: HeartPulse },
    { label: "painReports", href: "/athlete/pain", icon: ClipboardList },
    { label: "reports", href: "/athlete/reports", icon: ChartNoAxesCombined },
    { label: "myTeams", href: "/athlete/teams", icon: Users },
  ],
  coach: [
    { label: "dashboard", href: "/coach", icon: LayoutDashboard },
    { label: "team", href: "/coach/team", icon: Users },
    { label: "sessions", href: "/coach/sessions", icon: CalendarDays },
    { label: "heat", href: "/coach/heat", icon: ThermometerSun },
    { label: "painReports", href: "/coach/injuries", icon: ClipboardList },
    { label: "reports", href: "/coach/reports", icon: ChartNoAxesCombined },
  ],
  admin: [
    { label: "dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "users", href: "/admin/users", icon: UserRoundCog },
    { label: "adminCoaches", href: "/admin/coaches", icon: ClipboardCheck },
    {
      label: "adminInstitutions",
      href: "/admin/institutions",
      icon: Building2,
    },
    { label: "teams", href: "/admin/teams", icon: Users },
    { label: "adminLimits", href: "/admin/limits", icon: Settings2 },
    { label: "adminAudit", href: "/admin/audit", icon: FileClock },
    { label: "adminPrivacy", href: "/admin/privacy", icon: ShieldCheck },
  ],
};

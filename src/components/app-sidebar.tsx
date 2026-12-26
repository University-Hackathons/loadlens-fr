"use client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation, type Role } from "@/lib/navigation";
import { useLocale } from "@/i18n/locale";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
function AppLogo() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          render={<Link href="/" aria-label="LoadLens" />}
          className="hover:bg-transparent data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          <Avatar className="size-8 rounded-lg">
            <AvatarFallback className="rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              LL
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate text-lg font-bold text-sidebar-foreground">
              LoadLens
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function AppSidebar({ role }: { role: Role }) {
  const { copy } = useLocale();
  const { setOpenMobile } = useSidebar();
  const pathname = usePathname();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <AppLogo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{copy[role]}</SidebarGroupLabel>
          <SidebarMenu>
            {navigation[role].map(({ href, label, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  isActive={pathname === href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={() => setOpenMobile(false)}
                  tooltip={copy[label]}
                  render={
                    <Link
                      href={href}
                      prefetch={false}
                      className="flex items-center gap-2"
                    />
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{copy[label]}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={copy.settings}
              render={
                <Link
                  href="/settings"
                  prefetch={false}
                  onClick={() => setOpenMobile(false)}
                />
              }
            >
              <UserRound />
              <span className="font-medium">{copy.settings}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

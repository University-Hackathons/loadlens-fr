"use client";
import type { Messages } from "@/i18n/en";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Menu, X } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { landingSectionIds } from "@/components/landing/sections";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export const Navigation = ({
  copy,
  authHref,
  registerHref,
  homeHref,
}: {
  copy: Messages;
  authHref: string;
  registerHref: string;
  homeHref: string;
}) => {
  const navItems = [
    { name: copy.about, href: `#${landingSectionIds.overview}` },
    { name: copy.features, href: `#${landingSectionIds.workspaces}` },
    { name: copy.howItWorks, href: `#${landingSectionIds.trainingFlow}` },
    { name: copy.signUp, href: registerHref },
  ];
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();
  const { scrollY } = useScroll();
  const [activeSection, setActiveSection] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    const syncHash = () => setActiveSection(window.location.hash);
    checkMobile();
    syncHash();
    window.addEventListener("resize", checkMobile);
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("resize", checkMobile);
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, []);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 50) {
      setIsScrolled(true);
    } else {
      setIsScrolled(false);
    }
  });

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isScrolled ? 1 : 0 }}
        transition={{
          duration: 0.5,
          ease: "easeInOut",
        }}
        className="pointer-events-none fixed top-[var(--demo-banner-height,0px)] right-0 left-0 z-40 h-6 justify-center bg-gradient-to-b from-background to-transparent"
      />
      <header className="pointer-events-none fixed top-[var(--demo-banner-height,0px)] right-0 left-0 z-40 flex w-full justify-center px-0 py-4">
        <motion.nav
          layout
          initial={{
            width: "800px",
            backgroundColor: "rgba(0, 0, 0, 0)",
          }}
          animate={
            isMobile
              ? {
                  backgroundColor: isScrolled
                    ? "var(--background)"
                    : "rgba(0, 0, 0, 0)",
                  width: "95%",
                }
              : {
                  width: isScrolled ? "fit-content" : "1000px",
                  backgroundColor: isScrolled
                    ? "var(--background)"
                    : "rgba(0, 0, 0, 0)",
                }
          }
          transition={{
            duration: 0.5,
            ease: "easeInOut",
          }}
          className="pointer-events-auto relative flex w-full max-w-[95vw] items-center justify-between gap-6 rounded-full px-4 py-1 transition-colors sm:px-6 sm:pr-4 sm:backdrop-blur-md"
        >
          <Link
            href={homeHref}
            onNavigate={() => setActiveSection("")}
            className="font-title-lg flex items-center gap-2 text-title-lg font-bold"
          >
            LoadLens
          </Link>
          <ul className="font-body-md hidden gap-6 px-4 text-sm whitespace-nowrap lg:flex xl:px-16">
            {navItems.map((item) => {
              const href = item.href;
              const NavLink = href.startsWith("#") ? "a" : Link;
              const isActive = activeSection === href;
              return (
                <li
                  key={item.name}
                  className="group relative flex items-center"
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNav"
                      className="absolute -left-3 h-1.5 w-1.5 rounded-full bg-primary"
                      transition={{ duration: 0.3 }}
                    />
                  )}
                  <NavLink
                    className={`text-foreground transition-colors hover:text-primary ${
                      isActive ? "font-bold" : ""
                    }`}
                    href={href}
                    aria-current={
                      activeSection === href ? "location" : undefined
                    }
                  >
                    <span className="relative inline-flex overflow-hidden">
                      <span className="translate-y-0 skew-y-0 transform-gpu transition-transform duration-500 group-hover:-translate-y-[150%] group-hover:skew-y-12">
                        {item.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute translate-y-[150%] skew-y-12 transform-gpu transition-transform duration-500 group-hover:translate-y-0 group-hover:skew-y-0"
                      >
                        {item.name}
                      </span>
                    </span>
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-center gap-4">
            <ThemeToggle label={copy.toggleTheme} />
            <div className="hidden shrink-0 gap-4 lg:flex">
              <LanguageSwitcher className="min-w-28" />
              <Button
                className="shrink-0"
                onClick={() => router.push(authHref)}
              >
                {copy.login}
              </Button>
            </div>
            <Button
              variant="ghost"
              aria-label={copy.openMenu}
              aria-expanded={mobileMenuOpen}
              aria-haspopup="dialog"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 lg:hidden"
            >
              <Menu size={24} />
            </Button>
          </div>
        </motion.nav>
      </header>

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-72 overflow-y-auto border-border p-6"
        >
          <SheetTitle className="sr-only">LoadLens</SheetTitle>
          <SheetDescription className="sr-only">
            {copy.openMenu}
          </SheetDescription>
          <div className="flex items-center justify-between">
            <Link
              href={homeHref}
              onNavigate={() => setActiveSection("")}
              onClick={() => setMobileMenuOpen(false)}
              className="font-title-lg flex items-center gap-2 text-title-lg font-bold text-primary"
            >
              LoadLens
            </Link>
            <Button
              variant="ghost"
              aria-label={copy.closeMenu}
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 text-foreground"
            >
              <X size={24} />
            </Button>
          </div>

          <ul className="flex flex-col gap-4">
            {navItems.map((item) => {
              const href = item.href;
              const NavLink = href.startsWith("#") ? "a" : Link;
              return (
                <li key={item.name}>
                  <NavLink
                    href={href}
                    aria-current={
                      activeSection === href ? "location" : undefined
                    }
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-md block ${
                      activeSection === href
                        ? "font-bold text-primary"
                        : "text-foreground hover:text-primary"
                    }`}
                  >
                    {item.name}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex flex-col gap-4">
            <LanguageSwitcher className="min-w-28" />
            <Button
              className="flex w-full justify-center bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => router.push(authHref)}
            >
              {copy.login}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

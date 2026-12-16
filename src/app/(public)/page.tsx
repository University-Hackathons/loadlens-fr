"use client";
import { useLocale } from "@/i18n/locale";
import { Navigation } from "@/components/landing/Navigation";
import { Hero } from "@/components/landing/Hero";
import { Stat } from "@/components/landing/Stat";
import { Features } from "@/components/landing/Features";
import { TrainingFlow } from "@/components/landing/TrainingFlow";
import { Footer } from "@/components/landing/Footer";
import { landingSectionIds } from "@/components/landing/sections";

export default function HomePage() {
  const { copy } = useLocale();
  const authHref = "/login";
  const registerHref = "/register";
  const homeHref = "/";
  return (
    <div className="font-body-md flex min-h-screen flex-col">
      <Navigation
        copy={copy}
        authHref={authHref}
        registerHref={registerHref}
        homeHref={homeHref}
      />
      <main className="flex flex-grow flex-col gap-stack-lg pb-stack-lg">
        <Hero copy={copy} authHref={authHref} registerHref={registerHref} />
        {/* Platform overview */}
        <div
          id={landingSectionIds.overview}
          className="mx-auto w-full max-w-container-max scroll-mt-24 px-margin-mobile md:px-margin-desktop"
        >
          <Stat copy={copy} />
        </div>
        <section
          id={landingSectionIds.workspaces}
          className="w-full scroll-mt-24"
        >
          <Features copy={copy} />
        </section>
        <section
          id={landingSectionIds.trainingFlow}
          className="w-full scroll-mt-24"
        >
          <TrainingFlow copy={copy} />
        </section>
      </main>
      <Footer
        copy={copy}
        authHref={authHref}
        registerHref={registerHref}
        homeHref={homeHref}
      />
    </div>
  );
}

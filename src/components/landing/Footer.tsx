import type { Messages } from "@/i18n/en";
import Link from "next/link";
import { landingSectionIds } from "@/components/landing/sections";

export const Footer = ({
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
  return (
    <footer className="mt-auto w-full border-t border-outline-variant bg-surface-container-low py-stack-lg">
      <div className="mx-auto max-w-container-max px-margin-mobile md:px-margin-desktop">
        <div className="mb-stack-md grid grid-cols-1 gap-gutter md:grid-cols-4">
          <div className="flex flex-col gap-2">
            <Link
              href={homeHref}
              className="font-title-lg mb-2 flex items-center gap-2 text-title-lg font-bold"
            >
              LoadLens
            </Link>
            <p className="font-caption text-caption text-on-surface-variant">
              © {new Date().getFullYear()} LoadLens
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <h4 className="font-label-md mb-2 text-label-md font-semibold text-on-surface">
              {copy.platform}
            </h4>
            <Link
              href={`#${landingSectionIds.workspaces}`}
              className="font-caption text-caption text-on-surface-variant underline transition-all duration-200 hover:text-primary"
            >
              {copy.features}
            </Link>
            <Link
              href={`#${landingSectionIds.overview}`}
              className="font-caption text-caption text-on-surface-variant underline transition-all duration-200 hover:text-primary"
            >
              {copy.about}
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <h4 className="font-label-md mb-2 text-label-md font-semibold text-on-surface">
              {copy.resources}
            </h4>
            <Link
              href={registerHref}
              className="font-caption text-caption text-on-surface-variant underline transition-all duration-200 hover:text-primary"
            >
              {copy.getStarted}
            </Link>
            <Link
              href={`#${landingSectionIds.trainingFlow}`}
              className="font-caption text-caption text-on-surface-variant underline transition-all duration-200 hover:text-primary"
            >
              {copy.howItWorks}
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <h4 className="font-label-md mb-2 text-label-md font-semibold text-on-surface">
              {copy.access}
            </h4>
            <Link
              href={authHref}
              className="font-caption text-caption text-on-surface-variant underline transition-all duration-200 hover:text-primary"
            >
              {copy.login}
            </Link>
            <Link
              href={`#${landingSectionIds.trainingFlow}`}
              className="font-caption text-caption text-on-surface-variant underline transition-all duration-200 hover:text-primary"
            >
              {copy.learnMore}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { dictionaries, type MessageRow } from "./messages";
import { localeTags, locales, resolveLocale } from "./config";
import { messages as admin } from "@/features/admin/copy";
import { messages as analytics } from "@/features/analytics/copy";
import { messages as athlete } from "@/features/athlete-dashboard/copy";
import { messages as coach } from "@/features/coach-risk/copy";
import { messages as heat } from "@/features/heat/copy";
import { messages as injury } from "@/features/injury/copy";
import { messages as notifications } from "@/features/notifications/copy";
import { messages as offline } from "@/features/offline/copy";
import { messages as reports } from "@/features/reports/copy";
import { messages as readiness } from "@/features/readiness/copy";
import { messages as planner } from "@/features/session-planner/copy";
import {
  effortMessages,
  messages as training,
} from "@/features/training-log/copy";
import { messages as wellness } from "@/features/wellness/copy";

const features = {
  analytics,
  admin,
  athlete,
  coach,
  heat,
  injury,
  notifications,
  offline,
  readiness,
  reports,
  planner,
  training,
  wellness,
  effortMessages,
};

describe("translation coverage", () => {
  for (const locale of locales) {
    it(`supplies every shared message for ${locale}`, () => {
      expect(Object.keys(dictionaries[locale]).sort()).toEqual(
        Object.keys(dictionaries.en).sort(),
      );
      for (const [key, text] of Object.entries(dictionaries[locale])) {
        expect(text.trim(), `${locale}.${key}`).not.toBe("");
      }
    });

    it(`formats the ICU messages and uses Sri Lanka locale data for ${locale}`, () => {
      const t = createTranslator({
        locale: localeTags[locale],
        messages: dictionaries[locale],
      });
      expect(t("greeting", { name: "Asha" })).toContain("Asha");
      for (const count of [0, 1, 20]) {
        expect(t("durationMinutes", { count })).toContain(String(count));
        expect(t("sessionCount", { count })).toContain(String(count));
      }
      expect(
        new Intl.DateTimeFormat(localeTags[locale], {
          month: "long",
          timeZone: "Asia/Colombo",
        }).resolvedOptions().locale,
      ).toMatch(new RegExp("^" + locale));
    });
  }

  for (const [feature, messages] of Object.entries(features)) {
    it(`supplies all three translations for every ${feature} message`, () => {
      for (const [key, row] of Object.entries<MessageRow>(messages)) {
        expect(row, `${feature}.${key}`).toHaveLength(locales.length);
        for (const [index, value] of row.entries()) {
          expect(value.trim(), `${feature}.${key}.${locales[index]}`).not.toBe(
            "",
          );
        }
      }
    });
  }

  it("falls back for unsupported locales", () => {
    expect(resolveLocale("fr")).toBe("en");
    expect(resolveLocale(undefined)).toBe("en");
  });
});

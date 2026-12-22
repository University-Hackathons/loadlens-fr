import { en } from "./en";
import { si } from "./si";
import { ta } from "./ta";
import type { Locale } from "./config";

export const dictionaries = { en, si, ta };
export type MessageRow = readonly [
  english: string,
  sinhala: string,
  tamil: string,
];

const index = { en: 0, si: 1, ta: 2 } as const;

// Feature dictionaries keep translations adjacent for side-by-side review.
export function featureCopy<Key extends string>(
  messages: Record<Key, MessageRow>,
  locale: Locale,
) {
  return (key: Key) => messages[key][index[locale]];
}

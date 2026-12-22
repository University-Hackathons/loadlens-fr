import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { localeCookie, localeTags, resolveLocale } from "./config";
import { dictionaries } from "./messages";

export default getRequestConfig(async () => {
  const locale = resolveLocale((await cookies()).get(localeCookie)?.value);
  return {
    locale: localeTags[locale],
    messages: { common: dictionaries[locale] },
    timeZone: "Asia/Colombo",
  };
});

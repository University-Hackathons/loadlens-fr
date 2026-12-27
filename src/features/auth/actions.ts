"use server";

import { authRedirect } from "@/lib/deployment";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ApiError, apiRequest } from "@/services/api";
import { safeAuthReturnTo } from "@/components/auth/return-to";
import { forms, destination, type Mode, type Profile } from "./schema";
import { isLocale, localeCookie, localeCookieOptions } from "@/i18n/config";
import { supabase, profileRequest, handleFailure } from "./server";

async function finish(profile: Profile, returnTo?: unknown): Promise<never> {
  await rememberLanguage(profile.language);
  const target = safeAuthReturnTo(returnTo);
  if (profile.status === "active" && target?.split(/[/?#]/)[1] === profile.role)
    redirect(target);
  redirect(destination(profile));
}

async function rememberLanguage(language: Profile["language"]) {
  (await cookies()).set(localeCookie, language, localeCookieOptions);
}

export async function updateLanguagePreference(
  value: unknown,
): Promise<boolean> {
  if (!isLocale(value)) return false;
  const client = await supabase(true);
  try {
    if (client && (await client.auth.getSession()).data.session) {
      try {
        const profile = await profileRequest(client);
        if (profile.status === "active" && profile.language !== value) {
          await profileRequest(client, {
            path: "users/me",
            body: { language: value },
          });
        }
      } catch (error) {
        if (
          !(error instanceof ApiError) ||
          ![401, 404].includes(error.status ?? 0)
        )
          throw error;
      }
    }
    await rememberLanguage(value);
    return true;
  } catch {
    return false;
  }
}

export async function logout() {
  const client = await supabase(true);
  if (client) {
    const {
      data: { session },
    } = await client.auth.getSession();
    if (session) {
      await apiRequest("push-subscriptions/session", z.void(), {
        method: "DELETE",
        headers: { Authorization: "Bearer " + session.access_token },
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(2000),
      }).catch(() => undefined);
    }
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) redirect("/auth-error");
  }
  redirect("/login");
}

export async function submit(mode: Mode, raw: unknown, returnTo?: unknown) {
  if (!Object.hasOwn(forms, mode) || !forms[mode].safeParse(raw).success)
    return "invalid";
  const client = await supabase(true);
  if (!client) return "service";
  const { auth } = client;
  switch (mode) {
    case "register": {
      const { email, password, firstName, lastName, choice, language } =
        forms.register.parse(raw);
      const { data, error } = await auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: authRedirect("/auth/callback"),
          data: { display_name: firstName + " " + lastName, choice, language },
        },
      });
      if (error) return "signupError";
      await rememberLanguage(language);
      redirect(data.session ? "/onboarding" : "/verify");
    }
    case "resend": {
      const { email } = forms.resend.parse(raw);
      const { error } = await auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: authRedirect("/auth/callback") },
      });
      if (error && (!error.status || error.status >= 429)) return "service";
      redirect("/verify");
    }
    case "forgot": {
      const { email } = forms.forgot.parse(raw);
      const { error } = await auth.resetPasswordForEmail(email, {
        redirectTo: authRedirect("/reset-password"),
      });
      if (error && (!error.status || error.status >= 429)) return "service";
      redirect("/reset-password");
    }
    case "reset": {
      const { email, code, password } = forms.reset.parse(raw);
      const { error } = await auth.verifyOtp({
        email,
        token: code,
        type: "recovery",
      });
      if (error) return "badCode";
      const update = await auth.updateUser({ password });
      const signedOut = await auth.signOut();
      if (signedOut.error) return "service";
      if (update.error) return "resetError";
      redirect("/login?reset=1");
    }
    case "verify": {
      const { email, code } = forms.verify.parse(raw);
      const { error } = await auth.verifyOtp({
        email,
        token: code,
        type: "signup",
      });
      if (error) return "badCode";
      break;
    }
    case "login": {
      const { error } = await auth.signInWithPassword(forms.login.parse(raw));
      if (error)
        return error.code === "email_not_confirmed"
          ? "unverified"
          : error.status && error.status < 429
            ? "credentials"
            : "service";
      break;
    }
    case "settings": {
      const body = forms.settings.parse(raw);
      const profile = await profileRequest(client, {
        path: "users/me",
        body,
      }).catch(handleFailure);
      return finish(profile);
    }
    case "onboarding": {
      const { choice, age_band, display_name, language } =
        forms.onboarding.parse(raw);
      let profile: Profile;
      try {
        profile = await profileRequest(client, {
          path: "auth/bootstrap",
          body: {
            display_name,
            language,
            age_band,
            apply_for_coaching: choice === "coach",
            accepted_policy: "v1",
          },
        });
      } catch (error) {
        if (error instanceof ApiError && error.status === 422) return "invalid";
        handleFailure(error);
      }
      return finish(profile);
    }
  }
  const profile = await profileRequest(client).catch(handleFailure);
  return finish(profile, returnTo);
}

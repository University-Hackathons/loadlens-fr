import { expect, it } from "vitest";
import { authSwitchHref, safeAuthReturnTo } from "./return-to";

it.each([
  "/",
  "/athlete/training",
  "/coach/team?view=week#list",
  "/admin/users",
])("preserves a known local destination when changing forms: %s", (path) => {
  expect(authSwitchHref("/login", path)).toBe(
    "/login?returnTo=" + encodeURIComponent(path),
  );
});

it.each([
  undefined,
  ["/admin"],
  "https://example.com",
  "//example.com",
  "/\\example.com",
  "/auth?mode=register",
  "/login",
  "/register",
  "/products",
  "/coach/../auth",
])("drops unsupported form destinations: %s", (value) => {
  expect(safeAuthReturnTo(value)).toBeUndefined();
  expect(authSwitchHref("/register", value)).toBe("/register");
});

export const workerPath = "/sw.js";
export const workerOptions = {
  scope: "/",
  updateViaCache: "none",
} as const satisfies RegistrationOptions;

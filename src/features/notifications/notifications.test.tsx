import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale";
import { NotificationBell, NotificationInbox } from "./inbox";
import {
  noticeHref,
  noticeSchema,
  type Notice,
  type Preferences,
} from "./model";
import {
  browserPushState,
  enableBrowserPush,
  unsubscribeLocal,
} from "./browser";

const {
  push,
  getInbox,
  markNotice,
  markAll,
  getPreferences,
  listDevices,
  updatePreferences,
} = vi.hoisted(() => ({
  push: vi.fn(),
  getInbox: vi.fn(),
  markNotice: vi.fn(),
  markAll: vi.fn(),
  getPreferences: vi.fn(),
  listDevices: vi.fn(),
  updatePreferences: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("./actions", () => ({
  getInbox,
  markNotice,
  markAll,
  getPreferences,
  listDevices,
  updatePreferences,
  registerDevice: vi.fn(),
  removeDevice: vi.fn(),
  removeCurrentSession: vi.fn(),
}));
vi.mock("./config", () => ({
  firebaseConfig: () => ({ options: { apiKey: "test" }, vapidKey: "test" }),
}));
const firebase = vi.hoisted(() => ({
  getToken: vi.fn(),
  initializeApp: vi.fn(),
  getMessaging: vi.fn(),
}));
vi.mock("@firebase/app", () => ({
  getApps: () => [],
  initializeApp: firebase.initializeApp,
}));
vi.mock("@firebase/messaging", () => ({
  isSupported: async () => true,
  getMessaging: firebase.getMessaging,
  getToken: firebase.getToken,
  onMessage: vi.fn(),
}));
const id = "3d68d4b4-2c65-4a1e-8c50-4a850eb75661";
const notice: Notice = {
  id,
  kind: "wellness_reminder",
  team_id: null,
  plan_id: null,
  local_day: "2026-12-18",
  session_count: null,
  created_at: "2026-12-18T00:00:00Z",
  read_at: null,
};
let items: Notice[];
let prefs: Preferences;
function mount(view: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <LocaleProvider initialLocale="en">{view}</LocaleProvider>
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.clearAllMocks();
  items = [{ ...notice }];
  prefs = { enabled: true, push_enabled: false, muted: [], wellness_hour: 8 };
  getInbox.mockImplementation(async (unread: boolean) => {
    const visible = unread ? items.filter((item) => !item.read_at) : items;
    return {
      items: visible,
      unread_count: items.filter((item) => !item.read_at).length,
      total: visible.length,
      has_more: false,
      offset: 0,
      limit: 25,
    };
  });
  markNotice.mockImplementation(async (_id: string, read: boolean) => {
    items = [{ ...notice, read_at: read ? notice.created_at : null }];
    return items[0];
  });
  markAll.mockImplementation(async () => {
    items = items.map((item) => ({ ...item, read_at: item.created_at }));
    return { unread_count: 0 };
  });
  getPreferences.mockImplementation(async () => prefs);
  listDevices.mockResolvedValue([]);
  updatePreferences.mockImplementation(
    async (patch: Partial<Preferences>) => (prefs = { ...prefs, ...patch }),
  );
});
afterEach(() => vi.unstubAllGlobals());

it("maps notification destinations exclusively to relevant protected routes", () => {
  expect(noticeSchema.parse(notice)).toEqual(notice);
  expect(noticeHref(notice, "athlete")).toBe("/athlete/recovery");
  expect(noticeHref(notice, "coach")).toBeNull();
  const privateNotice = {
    ...notice,
    kind: "pain_report" as const,
    team_id: id,
  };
  expect(noticeHref(privateNotice, "coach")).toBe("/coach/injuries?team=" + id);
  expect(noticeHref(privateNotice, "athlete")).toBeNull();
  expect(
    noticeHref({ ...privateNotice, team_id: "//example.com" }, "coach"),
  ).toBeNull();
});
it("opens the dropdown, navigates and updates the unread badge", async () => {
  mount(<NotificationBell accountId={id} role="athlete" />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Notifications · 1 Unread" }),
  );
  expect(screen.getByRole("link", { name: "Open inbox" })).toHaveAttribute(
    "href",
    "/notifications",
  );
  fireEvent.click(
    screen.getByRole("link", { name: "Daily wellness reminder" }),
  );
  await waitFor(() => expect(push).toHaveBeenCalledWith("/athlete/recovery"));
  await screen.findByRole("button", { name: "Notifications · 0 Unread" });
});
it("marks read and unread, marks all, and saves reminder time", async () => {
  mount(
    <NotificationInbox accountId={id} role="athlete" timezone="Asia/Colombo" />,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Mark as read" }));
  fireEvent.click(
    await screen.findByRole("button", { name: "Mark as unread" }),
  );
  fireEvent.click(
    await screen.findByRole("button", { name: "Mark all as read" }),
  );
  await screen.findByRole("button", { name: "Mark as unread" });
  fireEvent.click(screen.getByRole("button", { name: "Unread" }));
  expect(await screen.findByText("You're all caught up.")).toBeVisible();
  fireEvent.change(await screen.findByLabelText("Daily reminder time"), {
    target: { value: "19" },
  });
  await waitFor(() =>
    expect(updatePreferences).toHaveBeenCalledWith({ wellness_hour: 19 }),
  );
  expect(await screen.findByText("Preferences saved.")).toBeVisible();
});
it("leaves the in-app inbox usable when push is unsupported", async () => {
  vi.stubGlobal("PushManager", undefined);
  delete (window as unknown as Record<string, unknown>).PushManager;
  mount(
    <NotificationInbox accountId={id} role="athlete" timezone="Asia/Colombo" />,
  );
  expect(
    await screen.findByText("Browser push is unsupported on this device."),
  ).toBeVisible();
  expect(
    await screen.findByRole("button", { name: "Enable on this browser" }),
  ).toBeDisabled();
  expect(
    screen.getByRole("link", { name: "Daily wellness reminder" }),
  ).toBeVisible();
});
it("requests permission only through the explicit enable action and handles denial", async () => {
  const requestPermission = vi.fn().mockImplementation(async () => {
    Object.assign(Notification, { permission: "denied" });
    return "denied";
  });
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("Notification", { permission: "default", requestPermission });
  vi.stubGlobal("PushManager", class {});
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: {},
  });
  expect(browserPushState()).toBe("default");
  expect(requestPermission).not.toHaveBeenCalled();
  mount(
    <NotificationInbox accountId={id} role="athlete" timezone="Asia/Colombo" />,
  );
  const button = await screen.findByRole("button", {
    name: "Enable on this browser",
  });
  expect(requestPermission).not.toHaveBeenCalled();
  fireEvent.click(button);
  expect(
    await screen.findByText(/Browser notifications are blocked/),
  ).toBeVisible();
  expect(requestPermission).toHaveBeenCalledOnce();
  expect(button).toBeDisabled();
  expect(await enableBrowserPush()).toEqual({ state: "denied" });
  delete (navigator as unknown as Record<string, unknown>).serviceWorker;
});

it("registers Firebase on the shared root worker only after explicit permission and removes the local subscription", async () => {
  const unsubscribe = vi.fn().mockResolvedValue(true);
  const registration = {
    scope: "https://loadlens.test/",
    active: { scriptURL: "https://loadlens.test/sw.js" },
    pushManager: { getSubscription: async () => ({ unsubscribe }) },
  };
  const register = vi.fn().mockResolvedValue(registration);
  const getRegistration = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockResolvedValue(registration);
  const requestPermission = vi.fn().mockImplementation(async () => {
    Object.assign(Notification, { permission: "granted" });
    return "granted";
  });
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("Notification", { permission: "default", requestPermission });
  vi.stubGlobal("PushManager", class {});
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { register, getRegistration, ready: Promise.resolve(registration) },
  });
  firebase.getToken.mockResolvedValue("valid-test-token");
  expect(register).not.toHaveBeenCalled();
  expect(await enableBrowserPush()).toEqual({
    state: "granted",
    token: "valid-test-token",
  });
  expect(requestPermission).toHaveBeenCalledOnce();
  expect(register).toHaveBeenCalledWith("/sw.js", {
    scope: "/",
    updateViaCache: "none",
  });
  expect(firebase.getToken).toHaveBeenCalledWith(undefined, {
    vapidKey: "test",
    serviceWorkerRegistration: registration,
  });
  await unsubscribeLocal();
  expect(unsubscribe).toHaveBeenCalledOnce();
  delete (navigator as unknown as Record<string, unknown>).serviceWorker;
});

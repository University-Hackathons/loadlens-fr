import { useQuery } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { useTheme } from "next-themes";
import { expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { AppProviders } from "./app-providers";

function Probe() {
  const { theme } = useTheme();
  const { data } = useQuery({
    queryKey: ["probe"],
    queryFn: async () => "Ready",
  });
  return (
    <Button>
      {data} ({theme})
    </Button>
  );
}

it("supplies a stable query cache and system theme to client components", async () => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: false,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  const { rerender } = render(
    <AppProviders>
      <Probe />
    </AppProviders>,
  );
  expect(
    await screen.findByRole("button", { name: "Ready (system)" }),
  ).toBeVisible();
  rerender(
    <AppProviders>
      <Probe />
    </AppProviders>,
  );
  expect(screen.getByRole("button", { name: "Ready (system)" })).toBeVisible();
});

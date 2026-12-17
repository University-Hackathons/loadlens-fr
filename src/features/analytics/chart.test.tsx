import { render, within, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LocaleProvider } from "@/i18n/locale";
import { AnalyticsChart } from "./chart";

it("lists a real zero separately from missing, insufficient and undefined values", () => {
  render(
    <LocaleProvider initialLocale="en">
      <TooltipProvider>
        <AnalyticsChart
          title="Test chart"
          help="Metric definition"
          series={[{ key: "load", label: "Load", color: "var(--primary)" }]}
          rows={[
            {
              date: "2026-01-01",
              cells: { load: { value: 0, status: "" } },
              status: "Confirmed rest",
            },
            {
              date: "2026-01-02",
              cells: { load: { value: null, status: "Missing data" } },
            },
            {
              date: "2026-01-03",
              cells: { load: { value: null, status: "Insufficient history" } },
            },
            {
              date: "2026-01-04",
              cells: { load: { value: null, status: "Undefined" } },
            },
          ]}
        />
      </TooltipProvider>
    </LocaleProvider>,
  );
  const table = within(screen.getByRole("table", { hidden: true }));
  expect(table.getByText("0")).toBeInTheDocument();
  for (const state of [
    "Confirmed rest",
    "Missing data",
    "Insufficient history",
    "Undefined",
  ])
    expect(table.getByText(state)).toBeInTheDocument();
});

it("summarizes unavailable data above the optional table", () => {
  render(
    <LocaleProvider initialLocale="en">
      <TooltipProvider>
        <AnalyticsChart
          title="ACWR"
          help="Ratio definition"
          series={[{ key: "ratio", label: "Ratio", color: "var(--primary)" }]}
          rows={[
            {
              date: "2026-01-01",
              cells: { ratio: { value: null, status: "Undefined" } },
            },
          ]}
        />
      </TooltipProvider>
    </LocaleProvider>,
  );
  expect(screen.getByText("View data table")).toBeVisible();
  expect(
    screen.getAllByText("Undefined").some((node) => node.closest("p")),
  ).toBe(true);
});

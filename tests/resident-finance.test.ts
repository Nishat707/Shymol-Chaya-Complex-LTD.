import { describe, expect, it } from "vitest";
import { residentDashboardMetrics, residentFinancialMetrics } from "../lib/resident-finance";

describe("resident dashboard financial metrics", () => {
  it("summarizes cumulative and current-month net charges and paid expenses", () => {
    expect(
      residentDashboardMetrics(
        [
          { month: "2026-10", amount: 3000, waived: 500, allocations: [] },
          { month: "2026-11", amount: 3500, waived: 0, allocations: [] },
        ],
        [
          { expenseDate: "2026-10-25", amount: 1200 },
          { expenseDate: "2026-11-02", amount: 800 },
        ],
        "2026-11",
      ),
    ).toEqual({
      serviceChargesToDate: 6000,
      currentMonthServiceCharge: 3500,
      expensesToDate: 2000,
      currentMonthExpenses: 800,
    });
  });

  it("returns zero for months with no charges or expenses", () => {
    expect(residentDashboardMetrics([], [], "2026-11")).toEqual({
      serviceChargesToDate: 0,
      currentMonthServiceCharge: 0,
      expensesToDate: 0,
      currentMonthExpenses: 0,
    });
  });
});

describe("resident financial summary", () => {
  it("calculates current charge and outstanding balance from unvoided allocations", () => {
    const metrics = residentFinancialMetrics(
      [
        {
          month: "2026-10",
          amount: 3000,
          waived: 500,
          allocations: [{ amount: 1000 }],
        },
        {
          month: "2026-11",
          amount: 3500,
          waived: 0,
          allocations: [{ amount: 3500 }],
        },
      ],
      4500,
      "2026-11",
      true,
    );

    expect(metrics).toEqual({
      currentCharge: 3500,
      outstanding: 1500,
      totalPaid: 4500,
      latestPaymentStatus: "Recorded",
    });
  });

  it("shows zero when no charge or payment exists", () => {
    expect(residentFinancialMetrics([], 0, "2026-11", false)).toEqual({
      currentCharge: 0,
      outstanding: 0,
      totalPaid: 0,
      latestPaymentStatus: "No payment",
    });
  });
});

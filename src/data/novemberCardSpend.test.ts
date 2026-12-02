import { describe, expect, it } from "vitest";
import { dashboardThroughOctober, initialDashboardData } from "./aiCostData";
import { appendNovemberCardSpend } from "./novemberCardSpend";
import report from "./novemberCardSpendSnapshot.json";

describe("November card purchase reconciliation", () => {
  it("adds the 40 purchased November transactions as actual cost", () => {
    expect(initialDashboardData.monthlyActuals[initialDashboardData.monthlyActuals.length - 1]).toEqual({
      month: "2026-11", label: "11월", amount: 7_377_048, transactions: 40,
    });
    expect(initialDashboardData.sourceMeta).toMatchObject({
      period: "2026년 1월 - 11월", totalActual: 77_193_957, recordCount: 552,
    });
    expect(report.transactions).toHaveLength(44);
    expect(new Set(report.transactions.map(row => row.sourceRow)).size).toBe(44);
    expect(report.transactions.every(row => row.date.startsWith("2026-11-"))).toBe(true);
  });

  it("keeps pending approval amounts out of actual cost and preserves the supplied GH allocation", () => {
    const pending = report.transactions.filter(row => row.purchaseStatus === "미매입");
    expect(pending).toHaveLength(4);
    expect(pending.reduce((sum, row) => sum + row.approvalAmount, 0)).toBe(627_164);
    expect(pending.every(row => row.amount === 0 && row.purchaseDate === null)).toBe(true);
    expect(report.transactions.reduce((sum, row) => sum + row.amount, 0)).toBe(7_377_048);
    expect(report.transactions.reduce((sum, row) => sum + row.approvalAmount, 0)).toBe(7_912_661);
    const gh = report.transactions.filter(row => row.ghProject);
    expect(gh).toHaveLength(21);
    expect(gh.reduce((sum, row) => sum + row.amount, 0)).toBe(723_961);
    expect(gh.reduce((sum, row) => sum + row.approvalAmount, 0)).toBe(714_745);
    expect(report.transactions.every(row => row.status === "정상" && row.salesCancellationAmount === 0)).toBe(true);
    expect(initialDashboardData.sourceMeta.costBasisNotes?.join(" ")).toContain("627,164");
    expect(initialDashboardData.sourceMeta.costBasisNotes?.join(" ")).toContain("723,961");
  });

  it("preserves all earlier actuals and forecast adjustments while reconciling category and department rollups", () => {
    expect(initialDashboardData.monthlyActuals.slice(0,10)).toEqual(dashboardThroughOctober.monthlyActuals);
    expect(initialDashboardData.forecastAdjustments).toEqual(dashboardThroughOctober.forecastAdjustments);
    const previous = new Map(dashboardThroughOctober.categoryCosts.map(row => [row.name, row.amount]));
    expect(Object.fromEntries(initialDashboardData.categoryCosts.map(row => [row.name,row.amount - (previous.get(row.name) ?? 0)])))
      .toEqual({"Claude/Anthropic":4_414_455, "ChatGPT/OpenAI":2_392_583, "Google/Gemini":108_033,
        Genspark:299_814, Gamma:34_270, "미분류":127_893, Perplexity:0, Ollama:0});
    expect(initialDashboardData.monthlyActuals.reduce((sum,row) => sum + row.amount,0)).toBe(77_193_957);
    expect(initialDashboardData.categoryCosts.reduce((sum,row) => sum + row.amount,0)).toBe(77_193_957);
    expect(initialDashboardData.departmentCosts.reduce((sum,row) => sum + row.total,0)).toBe(77_193_957);
    expect(initialDashboardData.departmentCosts.find(row => row.sourceName === "부서 미지정"))
      .toMatchObject({total:32_901_558, transactions:359, monthly:{"2026-11":7_377_048}});
    expect(() => appendNovemberCardSpend(initialDashboardData)).toThrow("한 번만");
  });
});

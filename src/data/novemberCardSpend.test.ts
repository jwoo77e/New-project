import { describe, expect, it } from "vitest";
import { dashboardThroughOctober, initialDashboardData } from "./aiCostData";
import { appendNovemberCardSpend, reportedNovemberCardAmount } from "./novemberCardSpend";
import report from "./novemberCardSpendSnapshot.json";

describe("November card purchase reconciliation", () => {
  it("includes the four pending approvals once alongside the forty purchased transactions", () => {
    expect(initialDashboardData.monthlyActuals[initialDashboardData.monthlyActuals.length - 1]).toEqual({
      month: "2026-11", label: "11월", amount: 8_004_212, transactions: 44,
      pendingAmount: 627_164, pendingTransactions: 4,
    });
    expect(initialDashboardData.sourceMeta).toMatchObject({
      period: "2026년 1월 - 11월", totalActual: 77_821_121, recordCount: 556,
    });
    expect(report.transactions).toHaveLength(44);
    expect(new Set(report.transactions.map(row => row.sourceRow)).size).toBe(44);
    expect(report.transactions.every(row => row.date.startsWith("2026-11-"))).toBe(true);
  });

  it("preserves the raw pending state and GH allocation while disclosing the mixed cost basis", () => {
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
    expect(initialDashboardData.sourceMeta.costBasisNotes?.join(" ")).toContain("8,004,212");
    expect(initialDashboardData.sourceMeta.costBasisNotes?.join(" ")).not.toContain("실적에서 제외");
  });

  it("replaces the approval fallback with the settled amount without counting both", () => {
    const pending = report.transactions.find(row => row.purchaseStatus === "미매입")!;
    expect(reportedNovemberCardAmount(pending)).toBe(pending.approvalAmount);
    expect(reportedNovemberCardAmount({...pending,purchaseStatus:"매입",amount:30_100})).toBe(30_100);
    expect(reportedNovemberCardAmount({...pending,status:"취소"})).toBe(0);
    expect(reportedNovemberCardAmount({...pending,purchaseStatus:"매입",amount:0})).toBe(0);
  });

  it("preserves all earlier actuals and forecast adjustments while reconciling category and department rollups", () => {
    expect(initialDashboardData.monthlyActuals.slice(0,10)).toEqual(dashboardThroughOctober.monthlyActuals);
    expect(initialDashboardData.forecastAdjustments).toEqual(dashboardThroughOctober.forecastAdjustments);
    const previous = new Map(dashboardThroughOctober.categoryCosts.map(row => [row.name, row.amount]));
    expect(Object.fromEntries(initialDashboardData.categoryCosts.map(row => [row.name,row.amount - (previous.get(row.name) ?? 0)])))
      .toEqual({"Claude/Anthropic":4_927_196, "ChatGPT/OpenAI":2_392_583, "Google/Gemini":108_033,
        Genspark:299_814, Gamma:34_270, "미분류":242_316, Perplexity:0, Ollama:0});
    expect(initialDashboardData.monthlyActuals.reduce((sum,row) => sum + row.amount,0)).toBe(77_821_121);
    expect(initialDashboardData.categoryCosts.reduce((sum,row) => sum + row.amount,0)).toBe(77_821_121);
    expect(initialDashboardData.departmentCosts.reduce((sum,row) => sum + row.total,0)).toBe(77_821_121);
    expect(initialDashboardData.departmentCosts.find(row => row.sourceName === "부서 미지정"))
      .toMatchObject({total:33_528_722, transactions:363, monthly:{"2026-11":8_004_212}});
    expect(() => appendNovemberCardSpend(initialDashboardData)).toThrow("한 번만");
  });
});

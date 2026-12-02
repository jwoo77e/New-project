import { describe, expect, it } from "vitest";
import { isCurrentEmployee } from "./activeRoster";
import { claudeCodeLinesForMonth, claudeMonthlyCoverage, individualMonthlyRange, individualUtilizationData, isConfirmedClaudeNonUsage, isIndividualPeriodMeasured } from "./individualUtilizationData";
import monthlySpendSnapshot from "./individualMonthlySpendSnapshot.json";
import { codexUsageForRange, combinedAiUsage } from "./codexUsageData";
import { gitlabCommittedCodeRatio, gitlabSummaryForRange, gitlabUserMetricsForRange } from "./gitlabActivityData";

const sumBy = <T,>(items: T[], selector: (item: T) => number) =>
  items.reduce((sum, item) => sum + selector(item), 0);

describe("individualUtilizationData", () => {
  it("reconciles week three while keeping missing marketing accepted lines out of measured output", () => {
    const week = individualUtilizationData.weeklyUsage["2026-11-W3"];
    expect(week).toMatchObject({startDate: "2026-11-12", endDate: "2026-11-18", coverage: "partial",
      source: {currentSpendRows: 140, codePeriod: "2026-11-12 ~ 2026-11-18",
        codeMethod: "current_cumulative_minus_previous_cumulative"},
      totals: {requests: 83363, totalTokens: 20941724495, codeLines: 451463 - 266511, netSpendUsd: 2.29}});
    expect(week.users["bigone@riskzero.kr"].codeLines).toBe(25338 - 12494);
    expect(week.users["jaewoo.kim@riskzero.kr"].codeLines).toBe(19666 - 7714);
    expect(week.users["sblim0519@riskzero.kr"]).toMatchObject({
      totalTokens: 183959743, codeLinesCollected: false, coverage: "partial",
    });
    const active = Object.entries(week.users).filter(([email]) => isCurrentEmployee(email)).map(([, usage]) => usage);
    expect(sumBy(active, usage => usage.totalTokens)).toBe(20486223886);
    expect(sumBy(active, usage => usage.requests)).toBe(81418);
    const combined = individualUtilizationData.users.map(user => {
      const usage = week.users[user.email];
      return combinedAiUsage(usage?.totalTokens ?? null,
        usage?.codeLinesCollected === false ? null : usage?.codeLines ?? null,
        codexUsageForRange(user.email, week.startDate, week.endDate));
    });
    expect(sumBy(combined, usage => usage.tokens ?? 0)).toBe(23557359503);
    expect(sumBy(combined, usage => usage.codeLines ?? 0)).toBe(212216);
    expect(combinedAiUsage(183959743, null,
      codexUsageForRange("sblim0519@riskzero.kr", week.startDate, week.endDate)).partial).toBe(true);
  });
  it("uses the closed November exports once and fills the marketing monthly accepted lines", () => {
    const month = individualUtilizationData.monthlySpend["2026-11"]!;
    expect(month.weeklyRollup).toBeUndefined();
    expect(month.period).toBe("2026-11-01 ~ 2026-11-30");
    expect(month.coverage).toBe("complete");
    expect(individualMonthlyRange("2026-11")).toEqual({startDate: "2026-11-01", endDate: "2026-11-30"});
    expect(claudeCodeLinesForMonth("bigone@riskzero.kr", "2026-11")).toBe(39045);
    expect(claudeCodeLinesForMonth("jaewoo.kim@riskzero.kr", "2026-11")).toBe(33904);
    expect(claudeCodeLinesForMonth("sblim0519@riskzero.kr", "2026-11")).toBe(324);
    expect(claudeCodeLinesForMonth("jyjo@riskzero.kr", "2026-11")).toBe(0);
    expect(claudeMonthlyCoverage("bigone@riskzero.kr", "2026-11")).toEqual({
      spendPeriod: "2026-11-01 ~ 2026-11-30", codePeriod: "2026-11-01 ~ 2026-11-30", complete: true,
    });
    const codex = codexUsageForRange("jaewoo.kim@riskzero.kr", "2026-11-01", "2026-11-11");
    expect(codex).toMatchObject({collected: true, complete: true, periodAligned: true, overlapping: false});
    expect(gitlabSummaryForRange("2026-11-01", "2026-11-11")).toMatchObject({commitCount: 712, mergeCommitCount: 151});
    expect(individualMonthlyRange("2026-10")).toEqual({startDate: "2026-10-01", endDate: "2026-10-31"});
    expect(individualMonthlyRange("2026-05")).toEqual({startDate: "2026-05-01", endDate: "2026-05-31"});
    const combined = individualUtilizationData.users.map(user => combinedAiUsage(
      month.users[user.email]?.totalTokens ?? (isConfirmedClaudeNonUsage(user.email, "2026-11-30", month.users[user.email]) ? 0 : null),
      claudeCodeLinesForMonth(user.email, "2026-11"),
      codexUsageForRange(user.email, "2026-11-01", "2026-11-30"),
      claudeMonthlyCoverage(user.email, "2026-11").complete,
    ));
    expect(sumBy(combined, usage => usage.tokens ?? 0)).toBe(94819855460);
    expect(sumBy(combined, usage => usage.codeLines ?? 0)).toBe(878193);
    expect(individualUtilizationData.weeklyUsage["2026-11-W2"].totals.codeLines).toBe(119097);
  });
  it("reconciles November week two using cumulative accepted-line differences and aligned GitLab activity", () => {
    const week = individualUtilizationData.weeklyUsage["2026-11-W2"];
    expect(week).toMatchObject({startDate: "2026-11-05", endDate: "2026-11-11", coverage: "complete",
      source: {currentSpendRows: 125, codePeriod: "2026-11-05 ~ 2026-11-11",
        codeMethod: "current_cumulative_minus_previous_cumulative"},
      totals: {requests: 74161, totalTokens: 18877356142, codeLines: 266511 - 147414, netSpendUsd: 0}});
    expect(week.users["bigone@riskzero.kr"].codeLines).toBe(12494 - 4151);
    expect(week.users["jaewoo.kim@riskzero.kr"].codeLines).toBe(7714 + 0 - 3985);
    expect(week.users["kys0392@riskzero.kr"].codeLines).toBe(60343 - 23564);
    const active = Object.entries(week.users).filter(([email]) => isCurrentEmployee(email)).map(([, usage]) => usage);
    expect(sumBy(active, usage => usage.totalTokens)).toBe(18636312204);
    expect(sumBy(active, usage => usage.requests)).toBe(73246);
    const combined = individualUtilizationData.users.map(user => combinedAiUsage(
      week.users[user.email]?.totalTokens ?? null,
      isIndividualPeriodMeasured(user, week.users[user.email]) ? week.users[user.email]?.codeLines ?? null : null,
      codexUsageForRange(user.email, week.startDate, week.endDate),
    ));
    expect(sumBy(combined, usage => usage.tokens ?? 0)).toBe(21669730365);
    expect(sumBy(combined, usage => usage.codeLines ?? 0)).toBe(154686);
    expect(gitlabSummaryForRange(week.startDate, week.endDate)).toMatchObject({commitCount: 468, mergeCommitCount: 108});
    const november = individualUtilizationData.monthlySpend["2026-11"]!;
    expect(november.coverage).toBe("complete");
    expect(november.weeklyRollup).toBeUndefined();
    expect(november.users["bigone@riskzero.kr"].sourcePeriod).toBe("2026-11-01 ~ 2026-11-30");
    expect(november.users["bigone@riskzero.kr"].codeLines).toBe(39045);
  });
  it("uses the cross-month first November week and exposes new individual marketing observations", () => {
    const week = individualUtilizationData.weeklyUsage["2026-11-W1"];
    expect(week).toMatchObject({startDate: "2026-10-29", endDate: "2026-11-04", coverage: "complete",
      totals: {requests: 74028, totalTokens: 18846856800, codeLines: 208090, netSpendUsd: 409.61}});
    expect(week.users["wody@riskzero.kr"].codeLines).toBe(155735 - 116052 + 52385);
    expect(week.users["bigone@riskzero.kr"].codeLines).toBe((42627 - 41565) + 4151 + (309 - 309));
    for (const email of ["sblim0519@riskzero.kr", "jyjo@riskzero.kr"]) {
      const user = individualUtilizationData.users.find(user => user.email === email)!;
      expect(isIndividualPeriodMeasured(user, week.users[email])).toBe(true);
      expect(isIndividualPeriodMeasured(user, individualUtilizationData.monthlySpend["2026-10"]?.users[email])).toBe(false);
    }
    expect(individualUtilizationData.monthlySpend["2026-11"]!.weeklyRollup).toBeUndefined();
    const active = Object.entries(week.users).filter(([email]) => isCurrentEmployee(email)).map(([, usage]) => usage);
    expect(sumBy(active, usage => usage.totalTokens)).toBe(18784977437);
    expect(sumBy(active, usage => usage.requests)).toBe(73856);
    const combined = individualUtilizationData.users.map(user => combinedAiUsage(
      week.users[user.email]?.totalTokens ?? null,
      isIndividualPeriodMeasured(user, week.users[user.email]) ? week.users[user.email]?.codeLines ?? null : null,
      codexUsageForRange(user.email, week.startDate, week.endDate),
    ));
    expect(sumBy(combined, usage => usage.tokens ?? 0)).toBe(22434660588);
    expect(sumBy(combined, usage => usage.codeLines ?? 0)).toBe(272801);
  });
  it("reconciles the full October exports across workspaces and resolves unsynced identities", () => {
    const month = monthlySpendSnapshot.months.find(item => item.month === "2026-10")!;
    const users = individualUtilizationData.monthlySpend["2026-10"]!.users;
    expect(Object.keys(users)).toHaveLength(38);
    expect(month.rowCount).toBe(253);
    expect(users["(unsynced user)"]).toBeUndefined();
    expect(users["jsc@riskzero.kr"]).toMatchObject({requests: 631, totalTokens: 66750312});
    expect(users["bigone@riskzero.kr"]).toMatchObject({requests: 11197, totalTokens: 2934250336});
    expect(claudeCodeLinesForMonth("bigone@riskzero.kr", "2026-10")).toBe(309 + 42627);
    const active = Object.entries(users).filter(([email]) => isCurrentEmployee(email)).map(([, usage]) => usage);
    expect(sumBy(active, usage => usage.requests)).toBe(229548);
    expect(sumBy(active, usage => usage.totalTokens)).toBe(60059386331);
    expect(sumBy(active, usage => usage.netSpendUsd)).toBeCloseTo(3631.56, 2);
    expect(individualUtilizationData.weeklyUsage["2026-10-W5"]).toBeUndefined();
  });
  it("reconciles all October week-four exports, including both Kim Daeil workspaces and Kim Daeyoung's first activity", () => {
    const week = individualUtilizationData.weeklyUsage["2026-10-W4"];
    expect(week).toMatchObject({
      startDate: "2026-10-22", endDate: "2026-10-28", coverage: "complete",
      source: {currentSpendRows: 137, codePeriod: "2026-10-22 ~ 2026-10-28", spendMethod: "period_total",
        codeMethod: "current_cumulative_minus_previous_cumulative"},
      totals: {activeUsers: 36, requests: 56682, promptTokens: 15464926257, completionTokens: 52127995,
        totalTokens: 15517054252, netSpendUsd: 1232.05, codeLines: 144956},
    });
    for (const [email, requests, totalTokens, codeLines] of [
      ["bigone@riskzero.kr", 2166, 530298301, (41565 - 31727) + 309],
      ["yspark@riskzero.kr", 1072, 259214373, 0],
      ["lbh0902@riskzero.kr", 202, 85195546, 0],
      ["airyoubi77@riskzero.kr", 109, 39126843, 0],
      ["loadedwin@riskzero.kr", 246, 46870308, 0],
    ] as const) {
      expect(week.users[email]).toMatchObject({requests, totalTokens, codeLines, netSpendUsd: 0});
    }
    expect(claudeCodeLinesForMonth("bigone@riskzero.kr", "2026-10")).toBe(42936);
    const active = Object.entries(week.users).filter(([email]) => isCurrentEmployee(email)).map(([, usage]) => usage);
    expect(sumBy(active, usage => usage.totalTokens)).toBe(15503625287);
    expect(sumBy(active, usage => usage.requests)).toBe(56607);
    expect(sumBy(active, usage => usage.codeLines)).toBe(144956);
    expect(individualUtilizationData.users.find(user => user.email === "loadedwin@riskzero.kr"))
      .toMatchObject({displayName: "김대영 과장", totalTokens: 0, firstObservedMonth: "2026-10"});
  });
  it("treats confirmed Claude non-use as zero while preserving historical observations and unknown accounts", () => {
    const email = "sjpark@riskzero.kr";
    expect(individualUtilizationData.monthlySpend["2026-10"]?.users[email]).toBeUndefined();
    expect(isConfirmedClaudeNonUsage(email, "2026-11-23", null)).toBe(true);
    expect(isConfirmedClaudeNonUsage(email, "2026-11-24", null)).toBe(false);
    expect(claudeCodeLinesForMonth(email, "2026-10")).toBe(0);
    expect(claudeMonthlyCoverage(email, "2026-10")).toEqual({
      spendPeriod: "2026-10-01 ~ 2026-10-31", codePeriod: "2026-10-01 ~ 2026-10-31", complete: true,
    });
    expect(combinedAiUsage(0, 0, codexUsageForRange(email, "2026-10-01", "2026-10-21")))
      .toEqual({tokens: 7139913, codeLines: 0, partial: false});
    const historical = individualUtilizationData.monthlySpend["2026-08"]!.users[email];
    expect(historical.totalTokens).toBeGreaterThan(0);
    expect(isConfirmedClaudeNonUsage(email, "2026-08-31", historical)).toBe(false);
    expect(isConfirmedClaudeNonUsage(email, "2026-10-31", {codeLines: 1})).toBe(false);
    expect(isConfirmedClaudeNonUsage("khoon@riskzero.kr", "2026-10-31", null)).toBe(false);
    expect(claudeCodeLinesForMonth("khoon@riskzero.kr", "2026-10")).toBeNull();
  });

  it("uses the authoritative full October month once with aligned Claude, Codex and GitLab coverage", () => {
    const data = individualUtilizationData;
    expect(data.months).toContain("2026-10");
    expect(data.months[data.months.length - 1]).toBe("2026-11");
    const month = data.monthlySpend["2026-10"]!;
    expect(month).toMatchObject({
      period: "2026-10-01 ~ 2026-10-31", coverage: "complete",
      totals: {requests: 230267, promptTokens: 59921196281, completionTokens: 209627993, totalTokens: 60130824274, netSpendUsd: 3631.56},
    });
    expect(month.weeklyRollup).toBeUndefined();
    const range = individualMonthlyRange("2026-10");
    expect(range).toEqual({startDate: "2026-10-01", endDate: "2026-10-31"});
    const combined = data.users.map(user => combinedAiUsage(month.users[user.email]?.totalTokens ?? null,
      claudeCodeLinesForMonth(user.email, "2026-10"), codexUsageForRange(user.email, range.startDate, range.endDate),
      claudeMonthlyCoverage(user.email, "2026-10").complete));
    expect(sumBy(combined, usage => usage.tokens ?? 0)).toBe(74171428670);
    expect(sumBy(combined, usage => usage.codeLines ?? 0)).toBe(877043);
    expect(codexUsageForRange("wody@riskzero.kr", "2026-10-22", "2026-10-28"))
      .toMatchObject({collected: true, present: true, complete: true});
    expect(combinedAiUsage(month.users["wody@riskzero.kr"].totalTokens,
      claudeCodeLinesForMonth("wody@riskzero.kr", "2026-10"),
      codexUsageForRange("wody@riskzero.kr", range.startDate, range.endDate))).toMatchObject({partial: false});
    expect(gitlabSummaryForRange(range.startDate, range.endDate)).toMatchObject({commitCount: 1620, mergeCommitCount: 396, additions: 1388693});
    const email = "wody@riskzero.kr";
    expect(data.users.find(user => user.email === email)?.monthEvaluations["2026-10"].codeLines).toBe(155735);
    expect(claudeMonthlyCoverage(email, "2026-10")).toEqual({
      spendPeriod: month.period, codePeriod: month.period, complete: true,
    });
    expect(gitlabCommittedCodeRatio(239933, gitlabUserMetricsForRange(email, range.startDate, range.endDate).additions))
      .toBeCloseTo(391168 / (155735 + 84198) * 100);
    for (const [email, totalTokens, requests] of [
      ["day@riskzero.kr", 13789658, 80],
      ["woals1329@riskzero.kr", 7918755, 76],
    ] as const) {
      expect(month.users[email]).toMatchObject({
        totalTokens, requests, netSpendUsd: 0, coverage: "complete", sourcePeriod: month.period,
      });
      expect(claudeCodeLinesForMonth(email, "2026-10")).toBe(0);
      expect(claudeMonthlyCoverage(email, "2026-10")).toEqual({
        spendPeriod: month.period, codePeriod: month.period, complete: true,
      });
    }
    expect(month.users["khoon@riskzero.kr"]).toBeUndefined();
    expect(claudeCodeLinesForMonth("khoon@riskzero.kr", "2026-10")).toBeNull();
    expect(data.monthlySpend["2026-09"]).toEqual(monthlySpendSnapshot.months.find(period => period.month === "2026-09"));
    expect(individualMonthlyRange("2026-09")).toEqual({startDate: "2026-09-01", endDate: "2026-09-30"});
  });

  it("reconciles the complete August monthly sources", () => {
    const data = individualUtilizationData;

    expect(data.source.spend.rowCount).toBe(138);
    expect(data.users).toHaveLength(40);
    expect(data.users.filter((user) => user.measurementStatus === "measured")).toHaveLength(37);
    expect(data.users.some((user) => user.email === "jisub1221@riskzero.kr")).toBe(false);
    expect(data.users.some((user) => user.email === "songinna@riskzero.kr")).toBe(false);
    expect(data.users.some((user) => user.email === "hchbae1001@riskzero.kr")).toBe(false);
    expect(data.totals.requests).toBe(161582);
    expect(data.totals.totalTokens).toBe(37099774050);
    expect(data.totals.netSpendUsd).toBeCloseTo(414.44, 2);
    expect(data.source.codeLines).toHaveLength(7);
    expect(sumBy(data.source.codeLines, (item) => item.totalLines)).toBe(2457213 + 730220);
    expect(sumBy(data.users, (user) => user.totalCodeLines)).toBe(2189411 + 730220 - 324);
  });

  it("keeps activity metrics behind an explicit HR evidence gate", () => {
    expect(individualUtilizationData.methodology.productivity).toContain("합산 Code Lines ÷ 합산 토큰 × 1M");
    expect(individualUtilizationData.methodology.productivity).toContain("GitLab 추가 라인 ÷ Claude + Codex 합산 Code Lines × 100");
    expect(individualUtilizationData.methodology.productivity).toContain("개인 고과에 직접 사용하지 않음");
    expect(individualUtilizationData.methodology.evaluationGate).toContain("최종 승인");
    expect(individualUtilizationData.methodology.evaluationGate).toContain("재사용");
  });

  it("keeps only accounts without individual source data unmeasured", () => {
    const sharedAccountUsers = individualUtilizationData.users.filter(
      (user) => user.measurementStatus === "shared-account-unmeasured",
    );

    expect(sharedAccountUsers.map((user) => user.displayName)).toEqual([
      "임성범 부장",
      "조주연 부장",
    ]);
    expect(sharedAccountUsers.map((user) => user.displayAccount)).toEqual([
      "sblim0519@riskzero.kr",
      "jyjo@riskzero.kr",
    ]);
    expect(sharedAccountUsers.every((user) => user.usageScopeOverride === null)).toBe(true);
    expect(sharedAccountUsers.every((user) => user.products.length === 0)).toBe(true);
    expect(
      sharedAccountUsers.every((user) =>
        Object.values(user.monthEvaluations).every(
          (evaluation) => evaluation.productivityScore === null && evaluation.codeLines === null,
        ),
      ),
    ).toBe(true);
  });

  it("retains Lee Donghun's August baseline and links newly collected September usage", () => {
    const user = individualUtilizationData.users.find(
      (item) => item.email === "dhlee@riskzero.kr",
    );

    expect(user).toMatchObject({
      displayName: "이동훈 부장",
      measurementStatus: "measured",
      displayAccount: "dhlee@riskzero.kr",
      usageScopeOverride: null,
      requests: 0,
      totalTokens: 0,
      totalCodeLines: 0,
    });
    expect(individualUtilizationData.weeklyUsage["2026-09-W3"].users[user!.email])
      .toMatchObject({requests: 35, totalTokens: 3225504, netSpendUsd: 7.51});
  });

  it("keeps measured Park Sujin visible while excluding departed Song Inna", () => {
    const users = individualUtilizationData.users.filter((user) =>
      ["sjpark@riskzero.kr", "songinna@riskzero.kr"].includes(user.email),
    );

    expect(users).toEqual([
      expect.objectContaining({
        displayName: "박수진 과장",
        displayAccount: "sjpark@riskzero.kr",
        measurementStatus: "measured",
        usageScopeOverride: null,
        products: ["Cowork"],
        models: ["claude-haiku-4-5-20251001", "claude-sonnet-5"],
        requests: 13,
        totalTokens: 786254,
        totalCodeLines: 0,
      }),
    ]);
    expect(users.every((user) => user.totalCodeLines === 0)).toBe(true);
  });

  it("maps the requested users to company email addresses", () => {
    const expectedAccounts = new Map([
      ["최지숙 과장", "jsc@riskzero.kr"],
      ["최종윤 이사", "drager72@riskzero.kr"],
      ["최용호 대리", "use0505@riskzero.kr"],
      ["조욱상 이사", "airyoubi77@riskzero.kr"],
      ["강훈 부장", "khoon@riskzero.kr"],
      ["강재민 사원", "woals1329@riskzero.kr"],
      ["김도율 차장", "doyul@riskzero.kr"],
      ["김진희 과장", "kjh17@riskzero.kr"],
      ["고원상 대리", "day@riskzero.kr"],
      ["이병현 이사", "lbh0902@riskzero.kr"],
      ["이창섭 부장", "cslee@riskzero.kr"],
      ["이진욱 부장", "pentasix@riskzero.kr"],
      ["박명수 과장", "pms0805@riskzero.kr"],
      ["윤종호 부장", "jhyun@riskzero.kr"],
      ["조주연 부장", "jyjo@riskzero.kr"],
      ["김대일 상무", "bigone@riskzero.kr"],
      ["이형배 상무", "hb777lee@riskzero.kr"],
      ["임성범 부장", "sblim0519@riskzero.kr"],
      ["박연석 전무", "yspark@riskzero.kr"],
    ]);
    const users = individualUtilizationData.users.filter((user) =>
      expectedAccounts.has(user.displayName),
    );

    expect(users).toHaveLength(expectedAccounts.size);
    expect(users.every((user) =>
      user.email === expectedAccounts.get(user.displayName) &&
      user.displayAccount === expectedAccounts.get(user.displayName),
    )).toBe(true);
    expect(users.find((user) => user.email === "airyoubi77@riskzero.kr")?.measurementStatus).toBe("measured");
    expect(users.find((user) => user.email === "doyul@riskzero.kr")?.measurementStatus).toBe("measured");
  });

  it("keeps Kang Hoon in the activity roster as unpaid", () => {
    expect(
      individualUtilizationData.users.find((user) => user.email === "khoon@riskzero.kr"),
    ).toMatchObject({
      displayName: "강훈 부장",
      allocationStatus: "unpaid",
      measurementStatus: "source-uncollected",
      totalTokens: 0,
      totalCodeLines: 0,
    });
  });

  it("keeps timestamp-backed weekly activity separate from monthly Code Lines", () => {
    const data = individualUtilizationData;

    expect(data.weeks[0]).toBe("2026-05-11");
    expect(data.weeks[data.weeks.length - 1]).toBe("2026-08-03");
    expect(sumBy(data.weeklyTrend, (item) => item.conversations)).toBe(108);
    expect(sumBy(data.weeklyTrend, (item) => item.humanPrompts)).toBe(906);
    expect(data.weeklyTrend.every((item) => item.codeLines === null)).toBe(true);
    expect(
      data.users.every((user) =>
        Object.values(user.weekEvaluations).every(
          (evaluation) => evaluation.codeLines === null && evaluation.productivityScore === null,
        ),
      ),
    ).toBe(true);
  });

  it("publishes the provided period files as filterable weekly totals", () => {
    const data = individualUtilizationData;
    const firstWeek = data.weeklyUsage["2026-08-W1"];
    const secondWeek = data.weeklyUsage["2026-08-W2"];
    const thirdWeek = data.weeklyUsage["2026-08-W3"];
    const fourthWeek = data.weeklyUsage["2026-08-W4"];
    const fifthWeek = data.weeklyUsage["2026-08-W5"];

    expect(data.usageWeeks).toEqual([
      "2026-08-W1",
      "2026-08-W2",
      "2026-08-W3",
      "2026-08-W4",
      "2026-08-W5",
      "2026-09-W1",
      "2026-09-W2",
      "2026-09-W3",
      "2026-09-W4",
      "2026-10-W1",
      "2026-10-W2",
      "2026-10-W3",
      "2026-10-W4",
      "2026-11-W1",
      "2026-11-W2",
      "2026-11-W3",
    ]);
    const octoberThirdWeek = data.weeklyUsage["2026-10-W3"];
    expect(octoberThirdWeek).toMatchObject({
      startDate: "2026-10-15", endDate: "2026-10-21", coverage: "complete",
      source: {codePeriod: "2026-10-15 ~ 2026-10-21", codeMethod: "current_cumulative_minus_previous_cumulative", spendMethod: "period_total"},
      totals: {activeUsers: 31, requests: 59003, promptTokens: 15864332018, completionTokens: 51175030,
        totalTokens: 15915507048, netSpendUsd: 1394.22, codeLines: 125967},
    });
    for (const [email, requests, totalTokens, codeLines] of [
      ["bigone@riskzero.kr", 2366, 664956367, 31727 - 24779],
      ["yspark@riskzero.kr", 500, 94974463, 0],
      ["lbh0902@riskzero.kr", 806, 171610082, 0],
      ["airyoubi77@riskzero.kr", 63, 15304121, 0],
    ] as const) {
      expect(octoberThirdWeek.users[email]).toMatchObject({requests, totalTokens, codeLines, netSpendUsd: 0, coverage: "complete"});
      expect(claudeMonthlyCoverage(email, "2026-10").complete).toBe(true);
    }
    expect(octoberThirdWeek.users["loadedwin@riskzero.kr"]).toBeUndefined();
    expect(octoberThirdWeek.users["wody@riskzero.kr"].codeLines).toBe(72925 - 34601);
    expect(sumBy(Object.values(octoberThirdWeek.users), user => user.codeLines)).toBe(125967);
    expect(sumBy(Object.values(octoberThirdWeek.users), user => user.totalTokens)).toBe(15915507048);
    expect(firstWeek).toMatchObject({
      label: "8월 1주차",
      startDate: "2026-08-01",
      endDate: "2026-08-05",
      totals: {
        activeUsers: 18,
        requests: 20148,
        totalTokens: 5203366729,
        netSpendUsd: 0,
        codeLines: 64530,
      },
    });
    expect(secondWeek).toMatchObject({
      label: "8월 2주차",
      startDate: "2026-08-06",
      endDate: "2026-08-12",
      totals: {
        activeUsers: 18,
        requests: 30376,
        promptTokens: 7323296308,
        completionTokens: 27552333,
        totalTokens: 7350848641,
        netSpendUsd: 34.93,
        codeLines: 102199,
      },
    });
    expect(secondWeek.users["woosung.jeon@riskzero.kr"]).toMatchObject({
      requests: 5929,
      totalTokens: 1570580922,
      codeLines: 32418,
    });
    expect(thirdWeek).toMatchObject({
      label: "8월 3주차",
      startDate: "2026-08-13",
      endDate: "2026-08-19",
      totals: {
        activeUsers: 19,
        requests: 20976,
        totalTokens: 4391243968,
        netSpendUsd: 72.36,
        codeLines: 70943,
      },
    });
    expect(thirdWeek.users["wody@riskzero.kr"]).toMatchObject({
      requests: 3348,
      totalTokens: 677485181,
      codeLines: 17990,
    });
    expect(fourthWeek).toMatchObject({
      label: "8월 4주차",
      startDate: "2026-08-20",
      endDate: "2026-08-26",
      totals: {
        activeUsers: 27,
        requests: 48522,
        promptTokens: 10109922417,
        completionTokens: 39655598,
        totalTokens: 10149578015,
        netSpendUsd: 226.32,
        codeLines: 143511,
      },
    });
    expect(fourthWeek.users["wody@riskzero.kr"]).toMatchObject({
      requests: 8786,
      totalTokens: 1436716785,
      codeLines: 46515,
    });
    expect(fourthWeek.users["airyoubi77@riskzero.kr"]).toMatchObject({
      requests: 456,
      totalTokens: 49106500,
      products: ["Chat", "Office Agents"],
    });
    expect(fourthWeek.users["yspark@riskzero.kr"]).toMatchObject({
      requests: 689,
      totalTokens: 151448571,
      models: ["claude-fable-5", "claude-haiku-4-5-20251001", "claude-opus-5", "claude-sonnet-5"],
    });
    expect(
      Object.values(fourthWeek.users).every(
        (usage) => usage.requests >= 0 && usage.totalTokens >= 0 && usage.codeLines >= 0,
      ),
    ).toBe(true);
    expect(fifthWeek).toMatchObject({
      label: "8월 5주차",
      startDate: "2026-08-27",
      endDate: "2026-09-02",
      coverage: "complete",
      source: {
        currentSpendFile: "2026-09-03-spend-report.csv + spend-report-17711e80-a5e7-427c-b20e-230325bbae9f-2026-08-27-to-2026-09-02.csv + spend-report-f5ff68f8-ab8f-4101-aa65-a766ac49a78e-2026-08-27-to-2026-09-02.csv",
        currentSpendRows: 106,
        previousCodeFile: "2026-08-27-claude_code.csv",
        currentCodeFile: "claude_code_team_2026_08_01_to_2026_08_31.csv + 2026-09-03-claude_code.csv + claude_code_team_2026_09_01_to_2026_09_30.csv",
        codePeriod: "2026-08-27 ~ 2026-09-02",
        spendMethod: "period_total",
        codeMethod: "current_cumulative_minus_previous_cumulative",
      },
      totals: {
        activeUsers: 28,
        requests: 58113,
        promptTokens: 13725100861,
        completionTokens: 46704623,
        totalTokens: 13771805484,
        netSpendUsd: 151.34,
        codeLines: 126549,
      },
    });
    expect(fifthWeek.users["woosung.jeon@riskzero.kr"]).toMatchObject({
      requests: 8767,
      totalTokens: 2764004879,
      codeLines: 15108,
      products: ["Claude Code", "Cowork"],
    });
    expect(fifthWeek.users["yspark@riskzero.kr"]).toMatchObject({
      requests: 1240,
      totalTokens: 255296324,
      codeLines: 0,
    });
    expect(fifthWeek.users["bigone@riskzero.kr"]).toMatchObject({
      requests: 759,
      totalTokens: 182378494,
      codeLines: 5538,
    });
    expect(fifthWeek.users["airyoubi77@riskzero.kr"]).toMatchObject({
      requests: 103,
      totalTokens: 18485100,
      codeLines: 0,
      products: ["Chat"],
      models: ["claude-opus-5"],
    });
    expect(fifthWeek.notes).toContain(
      "Code Lines는 2026-08-27 ~ 2026-09-02 누적 순증입니다.",
    );
    const augustThroughFourthWeek = data.usageWeeks.slice(0, 4).map((week) => data.weeklyUsage[week]);
    expect(sumBy(augustThroughFourthWeek, (week) => week.totals.requests)).toBe(120022);
    expect(sumBy(augustThroughFourthWeek, (week) => week.totals.totalTokens)).toBe(27095037353);
    expect(sumBy(augustThroughFourthWeek, (week) => week.totals.codeLines)).toBe(381183);
    expect(data.monthlySpend["2026-08"]?.totals.requests).toBeGreaterThan(
      sumBy(augustThroughFourthWeek, (week) => week.totals.requests),
    );
    expect(data.weeklyUsageTrend).toHaveLength(16);
  });

  it("produces bounded peer-comparison scores for every user and period", () => {
    const data = individualUtilizationData;
    const scores = data.users.flatMap((user) => [
      user.overallActivityScore,
      user.overallProductivityScore,
      ...Object.values(user.monthEvaluations).flatMap((evaluation) => [
        evaluation.activityScore,
        evaluation.productivityScore ?? 0,
      ]),
      ...Object.values(user.weekEvaluations).map((evaluation) => evaluation.activityScore),
    ]);

    expect(scores.every((score) => Number.isFinite(score) && score >= 0 && score <= 100)).toBe(true);
    const augustLeader = [...data.users].sort(
      (a, b) => b.monthEvaluations["2026-08"].productivityScore! - a.monthEvaluations["2026-08"].productivityScore!,
    )[0];
    expect(augustLeader.email).toBe("woosung.jeon@riskzero.kr");
    expect(data.source.notes).toContain("Code Lines는 월 누적 스냅샷의 최신 파일을 월 누적값으로 사용하고 주차 값은 스냅샷 간 순증으로 계산합니다.");
  });

  it("does not treat missing Claude Code prompt details as zero activity", () => {
    const augustCodeUsersWithoutChatPrompts = individualUtilizationData.users.filter((user) => {
      const evaluation = user.monthEvaluations["2026-08"];
      return (evaluation.codeLines ?? 0) > 0 && evaluation.humanPrompts === 0;
    });

    expect(augustCodeUsersWithoutChatPrompts).toHaveLength(15);
    expect(
      augustCodeUsersWithoutChatPrompts.every(
        (user) => user.monthEvaluations["2026-08"].codeActivityDetailsMissing,
      ),
    ).toBe(true);
    expect(
      augustCodeUsersWithoutChatPrompts.every(
        (user) => user.monthEvaluations["2026-08"].evidence.includes("수집중"),
      ),
    ).toBe(true);
  });

  it("uses monthly Spend reports for monthly request and token totals", () => {
    const data = individualUtilizationData;

    expect(data.monthlySpend["2026-05"]?.totals).toMatchObject({
      requests: 30856,
      totalTokens: 4151596632,
    });
    expect(data.monthlySpend["2026-05"]?.coverage).toBe("partial");
    expect(data.monthlySpend["2026-05"]?.period).toBe("2026-05-14 ~ 2026-05-31");
    expect(data.monthlySpend["2026-06"]?.totals).toMatchObject({
      requests: 91857,
      totalTokens: 18193157446,
    });
    expect(data.monthlySpend["2026-06"]?.coverage).toBe("complete");
    expect(data.monthlySpend["2026-07"]?.totals).toMatchObject({
      requests: 117300,
      totalTokens: 23991487530,
    });
    expect(data.monthlySpend["2026-07"]?.coverage).toBe("complete");
    expect(data.monthlySpend["2026-07"]?.users["ykchj1011@riskzero.kr"]).toMatchObject({
      requests: 1512,
      totalTokens: 91698060,
      products: ["Chat", "Claude Code", "Cowork"],
      models: ["claude-haiku-4-5-20251001", "claude-sonnet-5"],
    });
    expect(data.monthlySpend["2026-08"]?.totals).toMatchObject({
      requests: 161582,
      promptTokens: 36963541520,
      completionTokens: 136232530,
      totalTokens: 37099774050,
    });
    expect(data.monthlySpend["2026-08"]?.coverage).toBe("complete");
    expect(data.monthlySpend["2026-08"]?.period).toBe("2026-08-01 ~ 2026-08-31");
    expect(data.monthlySpend["2026-08"]?.users["woosung.jeon@riskzero.kr"]).toMatchObject({
      requests: 30141,
      totalTokens: 8486318779,
    });
    expect(data.monthlySpend["2026-08"]?.users["jungyr98@riskzero.kr"]).toMatchObject({
      requests: 6530,
      totalTokens: 992766909,
    });
    expect(data.monthlySpend["2026-08"]?.users["airyoubi77@riskzero.kr"]).toMatchObject({
      requests: 627,
      totalTokens: 69416249,
      products: ["Chat", "Cowork", "Office Agents"],
    });
    expect(data.monthlySpend["2026-08"]?.users["yspark@riskzero.kr"]).toMatchObject({
      requests: 966,
      totalTokens: 188206187,
      models: ["claude-fable-5", "claude-haiku-4-5-20251001", "claude-opus-5", "claude-sonnet-4-6", "claude-sonnet-5"],
    });
    expect(
      Object.values(data.monthlySpend["2026-08"]?.users ?? {}).every(
        (usage) => usage.requests >= 0 && usage.totalTokens >= 0,
      ),
    ).toBe(true);
    expect(data.monthlySpendSource.missingMonths).toHaveLength(0);
    expect(data.monthlySpend["2026-09"]).toMatchObject({
      fileName: "spend-report-2026-09-01-to-2026-09-30.csv + Clevel/spend-report-2026-09-01-to-2026-09-30.csv + 조욱상이사님/spend-report-2026-09-01-to-2026-09-30.csv + 이병현이사님/spend-report-2026-09-01-to-2026-09-30.csv",
      period: "2026-09-01 ~ 2026-09-30",
      coverage: "complete",
      rowCount: 232,
      totals: {
        requests: 250396,
        totalTokens: 59955688923,
        netSpendUsd: 1500.76,
      },
    });
    expect(data.monthlySpend["2026-09"]?.users["woosung.jeon@riskzero.kr"]).toMatchObject({
      requests: 30977,
      totalTokens: 9086469525,
      sourcePeriod: "2026-09-01 ~ 2026-09-30",
      coverage: "complete",
    });
    expect(data.monthlySpend["2026-09"]?.users["yspark@riskzero.kr"]).toMatchObject({
      requests: 7352,
      totalTokens: 1202457119,
    });
    expect(data.monthlySpend["2026-09"]?.users["bigone@riskzero.kr"]).toMatchObject({
      requests: 12994,
      totalTokens: 1924732152,
    });
    expect(data.monthlySpend["2026-09"]?.users["airyoubi77@riskzero.kr"]).toMatchObject({
      requests: 556,
      totalTokens: 101534276,
      products: ["Chat", "Office Agents"],
      models: ["claude-fable-5-1", "claude-haiku-4-5-20251001", "claude-opus-5", "claude-opus-5-5"],
    });
    expect(data.source.codeLines.find((item) => item.month === "2026-09")).toMatchObject({
      fileName: "claude_code_team_2026_09_01_to_2026_09_30.csv + Clevel/claude_code_team_2026_09_01_to_2026_09_30.csv",
      period: "2026-09-01 ~ 2026-09-30",
      rowCount: 23,
      totalLines: 504735,
    });
  });

  it("adds September 3-9 without double-counting the monthly code baseline", () => {
    const data = individualUtilizationData;
    const week = data.weeklyUsage["2026-09-W1"];
    expect(week).toMatchObject({
      label: "9월 1주차", startDate: "2026-09-03", endDate: "2026-09-09",
      source: {spendMethod: "period_total", codeMethod: "current_cumulative_minus_previous_cumulative"},
      totals: {activeUsers: 30, requests: 58222, totalTokens: 13107080575, codeLines: 120678, netSpendUsd: 162.58},
    });
    expect(week.users["wody@riskzero.kr"]).toMatchObject({codeLines: 32922 - 14628, totalTokens: 1399874957});
    expect(week.users["woosung.jeon@riskzero.kr"]).toMatchObject({codeLines: 21343 - 5520, totalTokens: 3249355895});
    expect(sumBy(Object.values(week.users), (user) => user.codeLines)).toBe(week.totals.codeLines);
    expect(sumBy(Object.values(week.users), (user) => user.totalTokens)).toBe(week.totals.totalTokens);
    const weekTwo = data.weeklyUsage["2026-09-W2"];
    expect(weekTwo.totals).toMatchObject({requests: 65305, totalTokens: 14328556131, codeLines: 106913, netSpendUsd: 731.2});
    expect(weekTwo.users["airyoubi77@riskzero.kr"]).toMatchObject({requests: 184, totalTokens: 41491119, products: ["Chat", "Office Agents"]});
    expect(weekTwo.users["bigone@riskzero.kr"]).toMatchObject({requests: 3553, totalTokens: 669901092, codeLines: 32311 - 18177});
    expect(weekTwo.users["yspark@riskzero.kr"]).toMatchObject({requests: 3277, totalTokens: 374923239, codeLines: 0});
    expect(weekTwo.users["wody@riskzero.kr"].codeLines).toBe(53497 - 32922);
    expect(sumBy(Object.values(weekTwo.users), user => user.codeLines)).toBe(106913);
    expect(sumBy(Object.values(weekTwo.users), user => user.totalTokens)).toBe(14328556131);
    const weekThree = data.weeklyUsage["2026-09-W3"];
    const weekFour = data.weeklyUsage["2026-09-W4"];
    const supplementalBaseline = monthlySpendSnapshot.months.find(month => month.month === "2026-09")!.monthClose!.spendBaselineOverrides["lbh0902@riskzero.kr"];
    expect(supplementalBaseline).toMatchObject({
      fileName: "이병현이사님/spend-report-2026-09-01-to-2026-09-27.csv", rowCount: 7, period: "2026-09-01 ~ 2026-09-27",
      usage: {requests: 785, totalTokens: 85603470, netSpendUsd: 0},
      previouslyUncollectedPeriods: ["2026-09-01 ~ 2026-09-16"], previouslyUncollectedUsage: {requests: 611, totalTokens: 49227826, netSpendUsd: 0},
    });
    expect(data.monthlySpend["2026-09"]?.totals.totalTokens).toBe(5230992572 + week.totals.totalTokens + weekTwo.totals.totalTokens + weekThree.totals.totalTokens + weekFour.totals.totalTokens + supplementalBaseline.previouslyUncollectedUsage.totalTokens);
    expect(data.source.codeLines.find((source) => source.month === "2026-09")?.totalLines).toBe(65601 + week.totals.codeLines + weekTwo.totals.codeLines + weekThree.totals.codeLines + weekFour.totals.codeLines);
    expect(weekThree).toMatchObject({
      startDate: "2026-09-17", endDate: "2026-09-27", coverage: "complete",
      source: {
        currentSpendRows: 137,
        currentSpendFile: "spend-report-2026-09-17-to-2026-09-27.csv + Clevel/spend-report-2026-09-17-to-2026-09-27.csv + 이병현이사님/spend-report-2026-09-17-to-2026-09-27.csv + 조욱상이사님/spend-report-f5ff68f8-ab8f-4101-aa65-a766ac49a78e-2026-09-17-to-2026-09-27.csv",
        currentCodeFile: "claude_code_team_2026_09_28.csv + Clevel/claude_code_team_2026_09_28.csv",
        spendMethod: "period_total", codeMethod: "current_cumulative_minus_previous_cumulative",
      },
      totals: {activeUsers: 32, requests: 60755, totalTokens: 16959178375, netSpendUsd: 465.14, codeLines: 125836},
    });
    expect(sumBy(Object.values(weekThree.users), user => user.netSpendUsd)).toBeCloseTo(465.14, 2);
    expect(sumBy(Object.values(weekThree.users), user => user.codeLines)).toBe(125836);
    expect(weekThree.users["bigone@riskzero.kr"]).toMatchObject({
      totalTokens: 410957094, netSpendUsd: 0, codeLines: 45858 - 32311,
    });
    expect(weekThree.users["yspark@riskzero.kr"]).toMatchObject({
      totalTokens: 214645125, netSpendUsd: 0, codeLines: 0,
    });
    expect(weekThree.users["lbh0902@riskzero.kr"]).toMatchObject({
      requests: 174, totalTokens: 36375644, netSpendUsd: 0,
    });
    expect(weekThree.users["airyoubi77@riskzero.kr"]).toMatchObject({
      requests: 139, totalTokens: 25668335, netSpendUsd: 0,
    });
    for (const email of ["pms0805@riskzero.kr", "kjh17@riskzero.kr", "pentasix@riskzero.kr", "kh.kim@riskzero.kr"]) {
      expect(data.users.find((user) => user.email === email)?.measurementStatus).toBe("measured");
      expect(week.users[email].totalTokens).toBeGreaterThan(0);
    }
    expect(data.users.find((user) => user.email === "kh.kim@riskzero.kr")?.displayName).toBe("김기환 대리");
    expect(week.users["bigone@riskzero.kr"]).toMatchObject({totalTokens: 410414395, codeLines: 18177 - 5538, products: ["Cowork"]});
    expect(week.users["yspark@riskzero.kr"]).toMatchObject({totalTokens: 206450728, codeLines: 0, products: ["Chat", "Cowork"]});
    expect(week.users["airyoubi77@riskzero.kr"]).toMatchObject({requests: 85, totalTokens: 10349710, products: ["Chat"], models: ["claude-fable-5-1", "claude-opus-5"]});
    expect(data.users.find((user) => user.email === "bigone@riskzero.kr")?.monthlyCodeLines["2026-09"]).toBe(50830);
  });

  it("reconciles the September monthly export and complete fourth-week personal-account usage", () => {
    const data = individualUtilizationData;
    const month = data.monthlySpend["2026-09"]!;
    const updated = Object.values(month.users).filter(user => user.coverage === "complete");
    expect(updated).toHaveLength(36);
    expect(sumBy(updated, user => user.requests)).toBe(250396);
    expect(sumBy(updated, user => user.totalTokens)).toBe(59955688923);
    expect(sumBy(updated, user => user.netSpendUsd)).toBeCloseTo(1500.76, 2);
    expect(month.preservedAccounts).toEqual([]);
    expect(claudeMonthlyCoverage("wody@riskzero.kr", "2026-09")).toEqual({
      complete: true, spendPeriod: "2026-09-01 ~ 2026-09-30", codePeriod: "2026-09-01 ~ 2026-09-30",
    });
    expect(claudeMonthlyCoverage("bigone@riskzero.kr", "2026-09")).toEqual({
      complete: true, spendPeriod: "2026-09-01 ~ 2026-09-30", codePeriod: "2026-09-01 ~ 2026-09-30",
    });
    expect(month.users["lbh0902@riskzero.kr"]).toMatchObject({requests: 885, promptTokens: 103186035, completionTokens: 802182, totalTokens: 103988217, netSpendUsd: 0, sourcePeriod: "2026-09-01 ~ 2026-09-30", coverage: "complete"});
    expect(claudeMonthlyCoverage("lbh0902@riskzero.kr", "2026-09").complete).toBe(true);
    expect(claudeMonthlyCoverage("airyoubi77@riskzero.kr", "2026-09").complete).toBe(true);
    const week = data.weeklyUsage["2026-09-W4"];
    expect(week.source).toMatchObject({previousCodeFile: "claude_code_team_2026_09_28.csv + Clevel/claude_code_team_2026_09_28.csv", currentCodeFile: "claude_code_team_2026_09_01_to_2026_09_30.csv + Clevel/claude_code_team_2026_09_01_to_2026_09_30.csv", codePeriod: "2026-09-28 ~ 2026-09-30"});
    expect(week.totals).toMatchObject({requests: 41943, totalTokens: 10280653444, netSpendUsd: 71.34, codeLines: 504735 - 419028, activeUsers: 33});
    expect(week.coverage).toBe("complete");
    expect(week.users["airyoubi77@riskzero.kr"]).toMatchObject({requests: 109, promptTokens: 18691935, completionTokens: 152245, totalTokens: 18844180, netSpendUsd: 0, codeLines: 0, coverage: "complete"});
    expect(week.users["lbh0902@riskzero.kr"]).toMatchObject({requests: 100, promptTokens: 18259351, completionTokens: 125396, totalTokens: 18384747, netSpendUsd: 0, codeLines: 0, coverage: "complete"});
    expect(week.unallocatedUsage).toEqual({});
    expect(sumBy(Object.values(week.users), usage => usage.totalTokens)).toBe(week.totals.totalTokens);
    expect(week.users["bigone@riskzero.kr"]).toMatchObject({requests: 1421, totalTokens: 251081077, codeLines: 50830 - 45858, netSpendUsd: 0, coverage: "complete"});
    expect(week.users["yspark@riskzero.kr"]).toMatchObject({requests: 741, totalTokens: 234778420, codeLines: 33, netSpendUsd: 0, coverage: "complete"});
    expect(data.users.find(user => user.email === "yspark@riskzero.kr")?.monthlyCodeLines["2026-09"]).toBe(33);
    expect(week.users["wody@riskzero.kr"]).toMatchObject({codeLines: 91039 - 66702, totalTokens: 2262622007});
    expect(week.users["ykchj1011@riskzero.kr"].netSpendUsd).toBe(-0.01);
    expect(week.users["crow326@riskzero.kr"].netSpendUsd).toBe(-0.01);
    expect(month.totals.netSpendUsd).toBeCloseTo(1429.42 + week.totals.netSpendUsd, 2);
  });

  it("uses October 1–7 source totals directly for the first October week", () => {
    const data = individualUtilizationData;
    const week = data.weeklyUsage["2026-10-W1"];

    expect(week).toMatchObject({
      label: "10월 1주차",
      startDate: "2026-10-01",
      endDate: "2026-10-07",
      coverage: "complete",
      source: {
        previousSpendFile: null,
        currentSpendFile: "spend-report-10-01-to-2026-10-07.csv + Clevel/spend-report-2026-10-01-to-2026-10-07.csv + 조욱상이사님/spend-report-2026-10-01-to-2026-10-07.csv + 이병현이사님/spend-report-2026-10-01-to-2026-10-07.csv",
        currentSpendRows: 117,
        previousCodeFile: null,
        currentCodeFile: "claude_code_team_2026_10_01_to_2026_10_07.csv + Clevel/claude_code_team_2026_10_01_to_2026_10_07.csv",
        codePeriod: "2026-10-01 ~ 2026-10-07",
        spendMethod: "period_total",
        codeMethod: "period_total",
      },
      totals: {
        activeUsers: 33,
        requests: 40968,
        promptTokens: 9101404109,
        completionTokens: 36407897,
        totalTokens: 9137812006,
        netSpendUsd: 473.39,
        codeLines: 191660,
      },
    });
    expect(Object.keys(week.users)).toHaveLength(33);
    expect(Object.keys(week.users).filter(isCurrentEmployee).every(email =>
      data.users.some(user => user.email === email && user.measurementStatus === "measured"),
    )).toBe(true);
    expect(week.users["kys0392@riskzero.kr"]).toMatchObject({
      requests: 8631, totalTokens: 1703235135, codeLines: 72811, netSpendUsd: 400.48,
    });
    expect(week.users["wody@riskzero.kr"]).toMatchObject({
      requests: 6327, totalTokens: 1623066701, codeLines: 27884, netSpendUsd: 72.91,
    });
    expect(week.users["mjlee0828@riskzero.kr"].codeLines).toBe(44672);
    expect(week.users["jsc@riskzero.kr"]).toMatchObject({
      requests: 410, totalTokens: 40948273, codeLines: 0, netSpendUsd: 0,
    });
    expect(week.users["bigone@riskzero.kr"]).toMatchObject({
      requests: 2813, totalTokens: 645088997, codeLines: 10321, netSpendUsd: 0,
    });
    expect(week.users["yspark@riskzero.kr"]).toMatchObject({
      requests: 609, totalTokens: 118894096, codeLines: 0, netSpendUsd: 0,
    });
    expect(week.users["airyoubi77@riskzero.kr"]).toMatchObject({
      requests: 115, totalTokens: 17500004, codeLines: 0, netSpendUsd: 0,
    });
    expect(week.users["lbh0902@riskzero.kr"]).toMatchObject({
      requests: 12, totalTokens: 820294, codeLines: 0, netSpendUsd: 0,
    });
    for (const metric of ["requests", "promptTokens", "completionTokens", "totalTokens", "codeLines"] as const) {
      expect(sumBy(Object.values(week.users), user => user[metric])).toBe(week.totals[metric]);
    }
    expect(sumBy(Object.values(week.users), user => user.netSpendUsd)).toBeCloseTo(473.39, 2);
  });

  it("combines October week two team, Clevel and individual spend with cumulative code differences", () => {
    const week = individualUtilizationData.weeklyUsage["2026-10-W2"];
    expect(week).toMatchObject({
      label: "10월 2주차", startDate: "2026-10-08", endDate: "2026-10-14", coverage: "complete",
      source: {
        currentSpendFile: "spend-report-2026-10-08-to-2026-10-14.csv + Clevel/spend-report-2026-10-08-to-2026-10-14.csv + 조욱상이사님/spend-report-2026-10-08-to-2026-10-14.csv (airyoubi77@riskzero.kr overlay) + 이병현이사님/spend-report-2026-10-08-to-2026-10-14.csv (lbh0902@riskzero.kr overlay)",
        previousSpendRows: 0, currentSpendRows: 116,
        previousCodeFile: "claude_code_team_2026_10_01_to_2026_10_07.csv + Clevel/claude_code_team_2026_10_01_to_2026_10_07.csv",
        currentCodeFile: "claude_code_team_2026_10_01_to_2026_10_14.csv + Clevel/claude_code_team_2026_10_01_to_2026_10_14.csv",
        codePeriod: "2026-10-08 ~ 2026-10-14",
        spendMethod: "period_total", codeMethod: "current_cumulative_minus_previous_cumulative",
      },
      totals: {
        activeUsers: 31, requests: 43942, promptTokens: 11624206117, completionTokens: 41514537,
        totalTokens: 11665720654, netSpendUsd: 121.84, codeLines: 139541,
      },
    });
    expect(Object.keys(week.users)).toHaveLength(33);
    expect(week.users["bigone@riskzero.kr"]).toMatchObject({
      requests: 3009, totalTokens: 992770020, codeLines: 24779 - 10321, netSpendUsd: 0,
    });
    expect(week.users["yspark@riskzero.kr"]).toMatchObject({
      requests: 2562, totalTokens: 543918847, codeLines: 0, netSpendUsd: 0,
    });
    expect(week.users["mjlee0828@riskzero.kr"].codeLines).toBe(107353 - 44672);
    expect(week.users["wody@riskzero.kr"]).toMatchObject({totalTokens: 531278699, codeLines: 6717});
    expect(week.users["hchbae1001@riskzero.kr"]).toMatchObject({totalTokens: 0, codeLines: 0});
    expect(week.users["airyoubi77@riskzero.kr"]).toMatchObject({
      requests: 78, totalTokens: 13278593, netSpendUsd: 0, codeLines: 0,
    });
    expect(week.users["lbh0902@riskzero.kr"]).toMatchObject({
      requests: 145, totalTokens: 48206468, netSpendUsd: 0, codeLines: 0,
    });
    for (const metric of ["requests", "promptTokens", "completionTokens", "totalTokens", "codeLines"] as const) {
      expect(sumBy(Object.values(week.users), user => user[metric])).toBe(week.totals[metric]);
    }
    expect(sumBy(Object.values(week.users), user => user.netSpendUsd)).toBeCloseTo(121.84, 2);
  });

  it("reconciles the provided May through July Code Lines files", () => {
    const data = individualUtilizationData;

    expect(data.source.codeLines.filter((item) => item.month <= "2026-07")).toEqual([
      expect.objectContaining({ month: "2026-05", rowCount: 11, totalLines: 125684 }),
      expect.objectContaining({ month: "2026-06", rowCount: 14, totalLines: 344036 }),
      expect.objectContaining({ month: "2026-07", rowCount: 17, totalLines: 377827 }),
    ]);
    expect(
      data.users.find((user) => user.email === "ykchj1011@riskzero.kr")?.monthlyCodeLines["2026-07"],
    ).toBe(864);
  });
});

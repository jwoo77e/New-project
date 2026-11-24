import { describe, expect, it } from "vitest";
import { buildSessionMonthlyInsights } from "./drive-session-insights.mjs";

const session = "김재우/Claude세션아카이브/2026-11-23/0815_ab12_IRIS-일일점검";
const file = (id, name, folderPath = session) => ({ id, name, folderPath });

describe("dated session evidence", () => {
  it("groups by archive month, counts unique prompt files and separates outputs from support files", () => {
    const input = [
      file("1", "프롬프트.txt"), file("1", "프롬프트.txt"), file("2", "세션기록.md"),
      file("3", "IRIS_R_and_D_20261123.xlsx", session + "/산출물"),
      file("4", "build.py", session + "/산출물/_work"),
      file("5", "프롬프트.txt", session.replace("2026-11", "2026-12")),
      file("6", "프롬프트.txt", session.replace("Claude세션아카이브", "복사본")),
      file("7", "프롬프트.txt", session.replace("IRIS-일일점검", "새로운-민감한제목")),
      file("8", "내부문서.pdf", session + "/산출물"),
      file("9", "프롬프트.txt", session.replace("2026-11", "2026-10")),
    ];
    const result = buildSessionMonthlyInsights(input, "2026-11-24");
    expect(Object.keys(result)).toEqual(["2026-10", "2026-11"]);
    expect(result["2026-11"].outputMetricValue).toBe(3);
    expect(result["2026-11"].promptTopics.map(topic => topic.count)).toEqual([1, 1]);
    expect(result["2026-11"].highlights.map(item => item.result)).toEqual([
      "IRIS_R_and_D_20261123.xlsx", "2026-11-23 산출물 폴더 · PDF 문서",
    ]);
    expect(JSON.stringify(result)).not.toMatch(/민감한제목|내부문서|build\.py/);
    expect(buildSessionMonthlyInsights([...input].reverse(), "2026-11-24")).toEqual(result);
  });

  it("tracks topics and highlights independently when only one type of evidence exists", () => {
    expect(buildSessionMonthlyInsights([file("1", "프롬프트.txt")], "2026-11-24")["2026-11"].highlights).toEqual([]);
    const output = file("2", "주간리포트-2026-11-23.md", session + "/산출물");
    expect(buildSessionMonthlyInsights([output], "2026-11-24")["2026-11"].promptTopics).toEqual([]);
  });
});

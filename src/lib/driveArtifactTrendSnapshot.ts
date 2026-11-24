import type { IndividualProfileMonthlyInsight } from "../data/individualProfileData";

export type DriveArtifactTrendSnapshot = {
  version: 1;
  source: {
    name: string;
    status: "정상";
    collectedAt: string;
    generatedAt: string;
    period: string;
    schedule: string;
    note: string;
  };
  repositories: Array<{
    owner: string;
    folderId: string;
    folderUrl: string;
    artifacts: [];
    monthlyInsights?: Record<string, IndividualProfileMonthlyInsight>;
    inventory: {
      fileCount: number;
      directFileCount: number;
      nestedFileCount: number;
      folderCount: number;
      maxDepth: number;
      metadataDateAnomalyCount: number;
      dailyCounts: Array<{ date: string; count: number }>;
    };
  }>;
  totals: {
    files: number;
    directFiles: number;
    nestedFiles: number;
    folders: number;
    metadataDateAnomalies: number;
  };
};

function isGeneratedMonthlyInsight(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<IndividualProfileMonthlyInsight>;
  return typeof data.topicTitle === "string" && typeof data.topicBasisLabel === "string" &&
    typeof data.outputMetricLabel === "string" && typeof data.outputMetricDetail === "string" &&
    Number.isSafeInteger(data.outputMetricValue) && Number(data.outputMetricValue) >= 0 &&
    Array.isArray(data.promptTopics) && data.promptTopics.every(topic =>
      topic && typeof topic.label === "string" && typeof topic.color === "string" &&
      Number.isSafeInteger(topic.count) && topic.count > 0 && typeof topic.description === "string" &&
      Array.isArray(topic.examples) && topic.examples.every(example => typeof example === "string")) &&
    Array.isArray(data.highlights) && data.highlights.every(item => item &&
      [item.title, item.category, item.summary, item.result].every(field => typeof field === "string"));
}

export function isDriveArtifactTrendSnapshot(value: unknown): value is DriveArtifactTrendSnapshot {
  if (!value || typeof value !== "object") return false;
  const snapshot = value as Partial<DriveArtifactTrendSnapshot>;
  if (snapshot.version !== 1 || snapshot.source?.status !== "정상") return false;
  if (!snapshot.source.period || !snapshot.source.generatedAt) return false;
  if (!Array.isArray(snapshot.repositories) || snapshot.repositories.length === 0) return false;
  if (!snapshot.totals || !Number.isFinite(snapshot.totals.files)) return false;

  let repositoryFiles = 0;
  for (const repository of snapshot.repositories) {
    if (!repository?.owner || !repository.inventory) return false;
    const insights = repository.monthlyInsights;
    if (insights !== undefined && (!insights || typeof insights !== "object" || Array.isArray(insights) ||
      !Object.entries(insights).every(([month, insight]) => /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && isGeneratedMonthlyInsight(insight)))) return false;
    const inventory = repository.inventory;
    if (!Array.isArray(inventory.dailyCounts)) return false;
    if (
      !Number.isFinite(inventory.fileCount) ||
      !Number.isFinite(inventory.metadataDateAnomalyCount)
    ) {
      return false;
    }
    const datedFiles = inventory.dailyCounts.reduce((sum, item) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !Number.isFinite(item.count)) {
        return Number.NaN;
      }
      return sum + item.count;
    }, 0);
    if (!Number.isFinite(datedFiles)) return false;
    if (datedFiles + inventory.metadataDateAnomalyCount !== inventory.fileCount) return false;
    repositoryFiles += inventory.fileCount;
  }

  return repositoryFiles === snapshot.totals.files;
}

export function selectPreferredDriveArtifactTrendSnapshot(
  current: DriveArtifactTrendSnapshot | null,
  candidate: DriveArtifactTrendSnapshot,
) {
  if (!current) return candidate;
  return Date.parse(candidate.source.generatedAt) > Date.parse(current.source.generatedAt)
    ? candidate
    : current;
}

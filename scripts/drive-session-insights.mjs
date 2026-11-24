// Only aggregate the dated session archive. Drive creation dates also include reuploads.
const topicRules = [
  [/^IRIS/i, "IRIS 연구개발 공고", "#c58612", "IRIS 공고의 접수 현황과 검토 대상을 조사한 세션입니다."],
  [/^AI[ -]?트렌드/i, "AI 트렌드·산업안전 조사", "#0f8b8d", "AI 기술 동향과 산업안전 적용 사례를 조사한 세션입니다."],
  [/^(AX메일|메일수집)/i, "업무 메일 점검", "#6f7fd8", "업무 메일의 신규 수집과 처리 상태를 확인한 세션입니다."],
  [/^(세션|위키|소급적재)/, "세션 보관·위키 운영", "#476a6f", "세션 백업·소급 적재와 사내 위키 운영을 점검한 세션입니다."],
  [/^GitLab/i, "GitLab 활동·노트 동기화", "#5067ad", "GitLab 변경 기록과 활동 노트의 동기화를 확인한 세션입니다."],
  [/공모분석|제안서(?:작성|hwp)/i, "사업 공모·제안서", "#956245", "공모 요건을 분석하거나 제안서를 준비한 세션입니다."],
  [/^(Code|CLI|Way\s?2|ZeroBy|포크재사용)/i, "개발 도구·제품 작업", "#e85d4f", "개발 도구 실행과 제품 기능 수정·점검을 다룬 세션입니다."],
];
const otherTopic = "기타·미분류";

// Recognizable, bounded file names are safe to display in the deployable trend snapshot.
// Keep raw session titles, prompts, arbitrary file names and file identifiers out of it.
const outputTypes = [
  [/^IRIS_R_and_D_\d{8}\.xlsx$/i, "IRIS 연구개발 공고 목록"],
  [/^\d{4}-\d{2}-\d{2} AI 기술 트렌드와 산업안전 적용 인사이트\.md$/, "AI 기술 트렌드와 산업안전 적용 인사이트"],
  [/^주간리포트-\d{4}-\d{2}-\d{2}\.md$/, "위키 주간 리포트"],
  [/^다이제스트-\d{4}-\d{2}-\d{2}\.md$/, "GitLab 활동 다이제스트"],
  [/^tbm-mobile-after\.png$/, "TBM 모바일 화면 점검"],
  [/^zeroby-dev-SKILL\.md$/, "ZeroBy 개발 스킬 문서"],
  [/^proposal_spec\.json$/, "제안서 작성 명세"],
];

const documentFormats = {
  pdf: "PDF 문서", docx: "Word 문서", hwpx: "한글 문서", hwp: "한글 문서",
  pptx: "발표 자료", xlsx: "스프레드시트", md: "Markdown 문서",
};

export function buildSessionMonthlyInsights(files, throughDate) {
  const months = new Map();
  const seenFiles = new Set();
  for (const file of files) {
    const [, archive, date, session, outputFolder, ...subfolders] = (file.folderPath ?? "").split("/");
    if (archive !== "Claude세션아카이브" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date > throughDate) continue;
    const title = session?.match(/^\d{4}_[a-f0-9]+_(.+)$/i)?.[1];
    if (!title || seenFiles.has(file.id)) continue;
    const isPrompt = !outputFolder && file.name === "프롬프트.txt";
    if (!isPrompt && outputFolder !== "산출물") continue;
    seenFiles.add(file.id);
    const month = date.slice(0, 7);
    if (!months.has(month)) months.set(month, { topics: new Map(), samples: new Map(), outputs: 0, lastDate: date });
    const entry = months.get(month);
    if (date > entry.lastDate) entry.lastDate = date;
    const rule = topicRules.find(([pattern]) => pattern.test(title));
    const label = rule?.[1] ?? otherTopic;
    if (isPrompt) {
      const topic = entry.topics.get(label) ?? {
        label, count: 0, color: rule?.[2] ?? "#747c80",
        description: rule?.[3] ?? "현재 분류 기준과 일치하지 않는 세션의 프롬프트 파일",
        examples: [],
      };
      topic.count++;
      entry.topics.set(label, topic);
      continue;
    }

    entry.outputs++;
    if (subfolders.length) continue;
    const type = outputTypes.find(([pattern]) => pattern.test(file.name));
    const extension = file.name.split(".").pop()?.toLowerCase();
    const format = Object.hasOwn(documentFormats, extension) ? documentFormats[extension] : undefined;
    if (!type && !format) continue;
    const titleLabel = type?.[1] ?? `${label} · ${format}`;
    const name = type ? file.name : `${date} 산출물 폴더 · ${format}`;
    const sample = entry.samples.get(titleLabel);
    if (!sample || date > sample.date || (date === sample.date && name < sample.name)) {
      entry.samples.set(titleLabel, { date, name, category: label, named: Boolean(type) });
    }
  }

  return Object.fromEntries([...months].sort(([a], [b]) => a.localeCompare(b)).map(([month, entry]) => {
    const promptTopics = [...entry.topics.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "ko"));
    const prompts = promptTopics.reduce((sum, topic) => sum + topic.count, 0);
    const highlights = [...entry.samples].sort(([at, a], [bt, b]) => Number(b.named) - Number(a.named) || b.date.localeCompare(a.date) || at.localeCompare(bt, "ko"))
      .slice(0, 5).map(([title, sample]) => ({
        title, category: sample.category, result: sample.name,
        summary: `${sample.date} 세션의 산출물 폴더에서 확인한 파일`,
      }));
    const monthLabel = `${Number(month.slice(5))}월`;
    return [month, {
      topicTitle: `${monthLabel} 대화·프롬프트 업무 영역`,
      topicBasisLabel: `${entry.lastDate} 세션까지 · 프롬프트 파일 ${prompts}개 · 제목 기준 자동 분류`,
      outputMetricLabel: `${monthLabel} 결과·지원 파일`, outputMetricValue: entry.outputs,
      outputMetricDetail: `날짜별 세션의 산출물 폴더 기준 · 하위 폴더와 지원 파일 포함`,
      promptTopics, highlights,
    }];
  }));
}

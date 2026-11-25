export type AiToolApprovalRecord = {
  no: number;
  category: "ChatGPT" | "Claude" | "Gemini" | "Genspark" | "Gamma" | "AI API";
  tool: string;
  account: string;
  owner: string;
  department: string;
  monthlyUsd: number;
  monthlyKrw: number;
  billingCurrency?: "USD" | "KRW";
  startMonth?: string;
  pricingEffectiveMonth?: string;
  previousMonthlyUsd?: number;
  previousMonthlyKrw?: number;
  priceHistory?: Array<{
    effectiveMonth: string;
    tool?: string;
    monthlyUsd: number;
    monthlyKrw: number;
  }>;
  paymentMethod: string;
  note: string;
};

export type AiToolApprovalSummary = {
  key: string;
  count: number;
  monthlyUsd: number;
  monthlyKrw: number;
  share: number;
};

export type AiToolApprovalPersonCost = {
  name: string;
  departments: string[];
  itemCount: number;
  tools: string[];
  monthlyUsd: number;
  monthlyKrw: number;
};

export type AiToolApprovalPersonCostSummary = {
  people: AiToolApprovalPersonCost[];
  personCount: number;
  personalMonthlyUsd: number;
  personalMonthlyKrw: number;
  averageMonthlyKrw: number;
  sharedMonthlyUsd: number;
  sharedMonthlyKrw: number;
};

export type AiToolApprovalData = {
  source: {
    name: string;
    fileName: string;
    sheetName: string;
    collectedAt: string;
    period: string;
    note: string;
  };
  exchangeRate: number;
  totalAccounts: number;
  totalMonthlyUsd: number;
  totalMonthlyKrw: number;
  aiDedicatedCardAccounts: number;
  aiDedicatedCardKrw: number;
  namedCorporateCardAccounts: number;
  namedCorporateCardKrw: number;
  toolSummary: AiToolApprovalSummary[];
  categorySummary: AiToolApprovalSummary[];
  paymentSummary: AiToolApprovalSummary[];
  departmentSummary: AiToolApprovalSummary[];
  records: AiToolApprovalRecord[];
  historicalRecords?: Array<AiToolApprovalRecord & { throughMonth: string }>;
  insights: string[];
};

const exchangeRate = 1485;

const records: AiToolApprovalRecord[] = [
  {
    no: 2,
    category: "ChatGPT",
    tool: "chatGPT Pro(20배)",
    account: "yspark@riskzero.kr",
    owner: "박연석 전무 / 전략실",
    department: "전략실",
    monthlyUsd: 220,
    monthlyKrw: 326700,
    priceHistory: [
      { effectiveMonth: "2026-01", tool: "chatGPT Pro(20배)", monthlyUsd: 220, monthlyKrw: 326700 },
      { effectiveMonth: "2026-09", tool: "chatGPT Business Plan Premium", monthlyUsd: 125, monthlyKrw: 185625 },
      { effectiveMonth: "2026-11", tool: "chatGPT Pro(20배)", monthlyUsd: 220, monthlyKrw: 326700 },
    ],
    paymentMethod: "AI 전용 카드",
    note: "2026-11-12 사용자 요청: 11월부터 chatGPT Pro(20배) 적용 · 기존 대시보드 예산 기준 월 $220",
  },
  {
    no: 3,
    category: "ChatGPT",
    tool: "chatGPT Pro(20배)",
    account: "bigone@riskzero.kr",
    owner: "김대일 상무 / 기술연구소",
    department: "기술연구소",
    monthlyUsd: 220,
    monthlyKrw: 326700,
    startMonth: "2026-08",
    priceHistory: [
      { effectiveMonth: "2026-08", tool: "chatGPT Pro(20배)", monthlyUsd: 220, monthlyKrw: 326700 },
      { effectiveMonth: "2026-09", tool: "chatGPT Business Plan Premium", monthlyUsd: 125, monthlyKrw: 185625 },
      { effectiveMonth: "2026-11", tool: "chatGPT Pro(20배)", monthlyUsd: 220, monthlyKrw: 326700 },
    ],
    paymentMethod: "AI 전용 카드",
    note: "2026-11-12 사용자 요청: 11월부터 chatGPT Pro(20배) 적용 · 기존 대시보드 예산 기준 월 $220",
  },
  {
    no: 3,
    category: "ChatGPT",
    tool: "chatGPT Business Plan Premium",
    account: "jaewoo.kim@riskzero.kr",
    owner: "김재우 부장 / 기술연구소",
    department: "기술연구소",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    priceHistory: [
      { effectiveMonth: "2026-01", monthlyUsd: 110, monthlyKrw: 163350 },
      { effectiveMonth: "2026-08", monthlyUsd: 25, monthlyKrw: 37125 },
      { effectiveMonth: "2026-09", monthlyUsd: 125, monthlyKrw: 185625 },
    ],
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 4,
    category: "ChatGPT",
    tool: "chatGPT Business Plan Premium",
    account: "wody@riskzero.kr",
    owner: "정재요 차장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    startMonth: "2026-08",
    priceHistory: [
      { effectiveMonth: "2026-08", monthlyUsd: 25, monthlyKrw: 37125 },
      { effectiveMonth: "2026-09", monthlyUsd: 125, monthlyKrw: 185625 },
    ],
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 4,
    category: "ChatGPT",
    tool: "chatGPT Business Plan Standard",
    account: "hb777lee@riskzero.kr",
    owner: "이형배 상무 / 기술연구소",
    department: "기술연구소",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    startMonth: "2026-08",
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  ...([
    ["chatGPT Business Plan Premium", "kys0392@riskzero.kr", "김영산 과장 / 플랫폼개발", "플랫폼개발", 125, 185625],
    ["chatGPT Business Plan Premium", "woosung.jeon@riskzero.kr", "전우성 부장 / 플랫폼개발", "플랫폼개발", 125, 185625],
    ["chatGPT Business Plan Standard", "hhlee0227@riskzero.kr", "이한호 대리 / 플랫폼개발", "플랫폼개발", 25, 37125],
    ["chatGPT Business Plan Standard", "mjlee0828@riskzero.kr", "이민재 부장 / 플랫폼개발", "플랫폼개발", 25, 37125],
    ["chatGPT Business Plan Standard", "dhlee@riskzero.kr", "이동훈 부장 / 플랫폼개발", "플랫폼개발", 25, 37125],
    ["chatGPT Business Plan Standard", "huizhen0227@riskzero.kr", "김혜진 과장 / 플랫폼개발", "플랫폼개발", 25, 37125],
    ["chatGPT Business Plan Premium", "mjkim1122@riskzero.kr", "김민정 차장 / 플랫폼개발", "플랫폼개발", 125, 185625],
    ["chatGPT Business Plan Premium", "sieghaft@riskzero.kr", "김성진 부장 / 플랫폼개발", "플랫폼개발", 125, 185625],
    ["chatGPT Business Plan Premium", "mygu@riskzero.kr", "구문영 사원 / 플랫폼개발", "플랫폼개발", 125, 185625],
    ["chatGPT Business Plan Premium", "staycurious@riskzero.kr", "김하나 과장 / 플랫폼개발", "플랫폼개발", 125, 185625, [
      { effectiveMonth: "2026-09", tool: "chatGPT Business Plan Standard", monthlyUsd: 25, monthlyKrw: 37125 },
      { effectiveMonth: "2026-11", tool: "chatGPT Business Plan Premium", monthlyUsd: 125, monthlyKrw: 185625 },
    ]],
    ["chatGPT Business Plan Premium", "ykchj1011@riskzero.kr", "윤영관 과장 / 플랫폼개발", "플랫폼개발", 125, 185625],
    ["chatGPT Business Plan Standard", "crow326@riskzero.kr", "박정원 차장 / 플랫폼개발", "플랫폼개발", 25, 37125],
    ["chatGPT Business Plan Standard", "sjpark@riskzero.kr", "박수진 과장 / 플랫폼개발", "플랫폼개발", 25, 37125],
  ] as const).map(([tool, account, owner, department, monthlyUsd, monthlyKrw, priceHistory]) => ({
    no: 4,
    category: "ChatGPT" as const,
    tool,
    account,
    owner,
    department,
    monthlyUsd,
    monthlyKrw,
    ...(priceHistory && { priceHistory: [...priceHistory] }),
    startMonth: "2026-09",
    paymentMethod: "AI 전용 카드",
    note: "",
  })),
  ...([
    ["sblim0519@riskzero.kr", "임성범 부장 / 전략사업팀", "전략사업팀"],
    ["jyjo@riskzero.kr", "조주연 부장 / 전략사업팀", "전략사업팀"],
    ["doyul@riskzero.kr", "김도율 차장 / 스마트서비스", "스마트서비스"],
    ["jsc@riskzero.kr", "최지숙 과장 / 전략사업팀", "전략사업팀"],
  ] as const).map(([account, owner, department]) => ({
    no: 4,
    category: "ChatGPT" as const,
    tool: "chatGPT Business Plan Standard",
    account,
    owner,
    department,
    monthlyUsd: 25,
    monthlyKrw: 37125,
    startMonth: "2026-10",
    paymentMethod: "AI 전용 카드",
    note: "2026-10-21 사용자 요청: Codex Standard 할당 · 10월부터 월 고정비 예산 반영",
  })),
  {
    no: 4,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "airyoubi77@riskzero.kr",
    owner: "조욱상 이사 / 경영혁신팀",
    department: "경영혁신팀",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    priceHistory: [
      { effectiveMonth: "2026-01", tool: "Claude Team Plan Premium", monthlyUsd: 110, monthlyKrw: 163350 },
      { effectiveMonth: "2026-08", tool: "Claude Team Plan Premium", monthlyUsd: 125, monthlyKrw: 185625 },
      { effectiveMonth: "2026-11", tool: "Claude Team Plan Standard", monthlyUsd: 25, monthlyKrw: 37125 },
    ],
    paymentMethod: "AI 전용 카드",
    note: "2026-11-12 사용자 요청: 11월부터 Claude Team Plan Standard 적용",
  },
  {
    no: 5,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "loadedwin@riskzero.kr",
    owner: "김대영 과장 / 경영혁신팀",
    department: "경영혁신팀",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    startMonth: "2026-10",
    paymentMethod: "AI 전용 카드",
    note: "2026-10-14 사용자 확인: Claude Team Plan Standard 할당 · 10월부터 월 고정비 예산 반영",
  },
  {
    no: 5,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "lbh0902@riskzero.kr",
    owner: "이병현 이사 / 자금회계팀",
    department: "자금회계팀",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    priceHistory: [
      { effectiveMonth: "2026-01", tool: "Claude Team Plan Premium", monthlyUsd: 110, monthlyKrw: 163350 },
      { effectiveMonth: "2026-08", tool: "Claude Team Plan Premium", monthlyUsd: 125, monthlyKrw: 185625 },
      { effectiveMonth: "2026-11", tool: "Claude Team Plan Standard", monthlyUsd: 25, monthlyKrw: 37125 },
    ],
    paymentMethod: "AI 전용 카드",
    note: "2026-11-12 사용자 요청: 11월부터 Claude Team Plan Standard 적용",
  },
  {
    no: 6,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "hb777lee@riskzero.kr",
    owner: "이형배 상무 / 기술연구소",
    department: "기술연구소",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    pricingEffectiveMonth: "2026-08",
    previousMonthlyUsd: 110,
    previousMonthlyKrw: 163350,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 7,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "sblim0519@riskzero.kr",
    owner: "임성범 부장 / 전략사업팀",
    department: "전략사업팀",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    pricingEffectiveMonth: "2026-08",
    previousMonthlyUsd: 220,
    previousMonthlyKrw: 326700,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 9,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "yspark@riskzero.kr",
    owner: "박연석 전무 / 전략실",
    department: "전략실",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    pricingEffectiveMonth: "2026-08",
    previousMonthlyUsd: 220,
    previousMonthlyKrw: 326700,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 10,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "bigone@riskzero.kr",
    owner: "김대일 상무 / 기술연구소",
    department: "기술연구소",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    pricingEffectiveMonth: "2026-08",
    previousMonthlyUsd: 220,
    previousMonthlyKrw: 326700,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 11,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "jaewoo.kim@riskzero.kr",
    owner: "김재우 부장 / 기술연구소",
    department: "기술연구소",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 12,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "sieghaft@riskzero.kr",
    owner: "김성진 부장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    pricingEffectiveMonth: "2026-09",
    previousMonthlyUsd: 25,
    previousMonthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 13,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "sjlim@riskzero.kr",
    owner: "임성진 부장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 14,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "wody@riskzero.kr",
    owner: "정재요 차장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 15,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "mjkim1122@riskzero.kr",
    owner: "김민정 차장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 16,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "huizhen0227@riskzero.kr",
    owner: "김혜진 과장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 17,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "hhlee0227@riskzero.kr",
    owner: "이한호 대리 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 18,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "rkgmf1230@riskzero.kr",
    owner: "김가홀 대리 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 19,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "jungyr98@riskzero.kr",
    owner: "정유라 사원 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 20,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "mygu@riskzero.kr",
    owner: "구문영 사원 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 22,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "staycurious@riskzero.kr",
    owner: "김하나 과장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    priceHistory: [
      { effectiveMonth: "2026-01", tool: "Claude Team Plan Premium", monthlyUsd: 125, monthlyKrw: 185625 },
      { effectiveMonth: "2026-11", tool: "Claude Team Plan Standard", monthlyUsd: 25, monthlyKrw: 37125 },
    ],
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 23,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "woosung.jeon@riskzero.kr",
    owner: "전우성 부장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 24,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "kys0392@riskzero.kr",
    owner: "김영산 과장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    priceHistory: [
      { effectiveMonth: "2026-01", monthlyUsd: 25, monthlyKrw: 37125 },
      { effectiveMonth: "2026-08", monthlyUsd: 125, monthlyKrw: 185625 },
      { effectiveMonth: "2026-09", monthlyUsd: 25, monthlyKrw: 37125 },
      { effectiveMonth: "2026-10", monthlyUsd: 125, monthlyKrw: 185625 },
    ],
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 25,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "jhpark@riskzero.kr",
    owner: "박재현 상무 / 플랫폼 개발",
    department: "플랫폼 개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 26,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "ykchj1011@riskzero.kr",
    owner: "윤영관 과장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    pricingEffectiveMonth: "2026-09",
    previousMonthlyUsd: 25,
    previousMonthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 27,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "crow326@riskzero.kr",
    owner: "박정원 차장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    pricingEffectiveMonth: "2026-10",
    previousMonthlyUsd: 25,
    previousMonthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 29,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "mjlee0828@riskzero.kr",
    owner: "이민재 부장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    pricingEffectiveMonth: "2026-10",
    previousMonthlyUsd: 25,
    previousMonthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 30,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "dhlee@riskzero.kr",
    owner: "이동훈 부장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 33,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "jsc@riskzero.kr",
    owner: "최지숙 과장 / 전략사업팀",
    department: "전략사업팀",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    startMonth: "2026-09",
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 33,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "kh.kim@riskzero.kr",
    owner: "김기환 대리 / 스마트서비스",
    department: "스마트서비스",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    startMonth: "2026-09",
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  ...[
    ["Claude Team Plan Standard", "jyjo@riskzero.kr", "조주연 부장 / 전략사업팀", "전략사업팀", 25, 37125],
    ["Claude Team Plan Standard", "doyul@riskzero.kr", "김도율 차장 / 스마트서비스", "스마트서비스", 25, 37125],
    ["Claude Team Plan Standard", "drager72@riskzero.kr", "최종윤 이사 / 플랫폼개발", "플랫폼개발", 25, 37125],
    ["Claude Team Plan Standard", "use0505@riskzero.kr", "최용호 대리 / 스마트서비스", "스마트서비스", 25, 37125],
    ["Claude Team Plan Standard", "woals1329@riskzero.kr", "강재민 사원 / 스마트서비스", "스마트서비스", 25, 37125],
    ["Claude Team Plan Standard", "kjh17@riskzero.kr", "김진희 과장 / 스마트서비스", "스마트서비스", 25, 37125],
    ["Claude Team Plan Standard", "day@riskzero.kr", "고원상 대리 / 스마트서비스", "스마트서비스", 25, 37125],
    ["Claude Team Plan Standard", "cslee@riskzero.kr", "이창섭 부장 / 플랫폼개발", "플랫폼개발", 25, 37125],
    ["Claude Team Plan Standard", "pentasix@riskzero.kr", "이진욱 부장 / 스마트서비스", "스마트서비스", 25, 37125],
    ["Claude Team Plan Standard", "pms0805@riskzero.kr", "박명수 과장 / 스마트서비스", "스마트서비스", 25, 37125],
    ["Claude Team Plan Standard", "jhyun@riskzero.kr", "윤종호 부장 / 플랫폼개발", "플랫폼개발", 25, 37125],
  ].map(([tool, account, owner, department, monthlyUsd, monthlyKrw], index) => ({
    no: 33 + index,
    category: "Claude" as const,
    tool: tool as string,
    account: account as string,
    owner: owner as string,
    department: department as string,
    monthlyUsd: monthlyUsd as number,
    monthlyKrw: monthlyKrw as number,
    startMonth: "2026-08",
    paymentMethod: "AI 전용 카드",
    note: "",
  })),
  {
    no: 33,
    category: "Gemini",
    tool: "Gemini(Google Workspace)",
    account: "james@riskzero.kr",
    owner: "대표님",
    department: "대표님",
    monthlyUsd: 15.12,
    monthlyKrw: 22453.2,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 33,
    category: "Gemini",
    tool: "Gemini(Google Workspace)",
    account: "bigone@riskzero.kr",
    owner: "김대일 상무 / 기술연구소",
    department: "기술연구소",
    monthlyUsd: 15.12,
    monthlyKrw: 22453.2,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 34,
    category: "Gemini",
    tool: "Gemini(Google Workspace)",
    account: "riskzero@riskzero.kr",
    owner: "회사대표계정",
    department: "회사대표계정",
    monthlyUsd: 15.12,
    monthlyKrw: 22453.2,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 35,
    category: "Gemini",
    tool: "Gemini(Google Workspace)",
    account: "yspark@riskzero.kr",
    owner: "박연석 전무 / 전략실",
    department: "전략실",
    monthlyUsd: 15.12,
    monthlyKrw: 22453.2,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 36,
    category: "Gemini",
    tool: "Gemini(Google Workspace)",
    account: "ai.smartservice@riskzero.kr",
    owner: "김도율 차장 / 스마트서비스",
    department: "스마트서비스",
    monthlyUsd: 15.12,
    monthlyKrw: 22453.2,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 37,
    category: "Genspark",
    tool: "Genspark Pro",
    account: "riskzero.marketing@gmail.com",
    owner: "임성범 부장 / 전략사업팀",
    department: "전략사업팀",
    monthlyUsd: 274.99,
    monthlyKrw: 408360.15,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 38,
    category: "Gamma",
    tool: "Gamma AI Pro",
    account: "riskzero.marketing@gmail.com",
    owner: "조주연 부장 / 전략사업팀",
    department: "전략사업팀",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 39,
    category: "AI API",
    tool: "GH AI Agent AI API 서비스",
    account: "GH AI Agent 개발",
    owner: "GH AI Agent 개발 / 플랫폼개발팀",
    department: "플랫폼개발",
    monthlyUsd: 0,
    monthlyKrw: 1_500_000,
    billingCurrency: "KRW",
    startMonth: "2026-08",
    paymentMethod: "AI 전용 카드",
    note: "",
  },
  {
    no: 40,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "sjpark@riskzero.kr",
    owner: "박수진 과장 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    startMonth: "2026-11",
    paymentMethod: "AI 전용 카드",
    note: "2026-11-24 사내 대시보드 좌석 배정 · 11월부터 월 고정비 예산에 반영",
  },
];

// The seat remains in past plan comparisons, but is absent from the current approval sheet.
const historicalRecords: Array<AiToolApprovalRecord & { throughMonth: string }> = [
  {
    no: 21,
    category: "Claude",
    tool: "Claude Team Plan Premium",
    account: "hchbae1001@riskzero.kr",
    owner: "배현철 사원 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 125,
    monthlyKrw: 185625,
    throughMonth: "2026-09",
    paymentMethod: "AI 전용 카드",
    note: "2026-10-21 퇴사 확인 · 10월 운영 예산부터 제외 · 9월까지 과거 계획 비교용",
  },
  {
    no: 32,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "songinna@riskzero.kr",
    owner: "송인나 대리 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    startMonth: "2026-08",
    throughMonth: "2026-09",
    paymentMethod: "AI 전용 카드",
    note: "퇴사에 따라 2026년 10월 운영 예산부터 제외 · 8~9월 계획 비교용",
  },
  {
    no: 28,
    category: "Claude",
    tool: "Claude Team Plan Standard",
    account: "jisub1221@riskzero.kr",
    owner: "심지섭 대리 / 플랫폼개발",
    department: "플랫폼개발",
    monthlyUsd: 25,
    monthlyKrw: 37125,
    paymentMethod: "AI 전용 카드",
    note: "과거 계획 비교용 · 현재 결재 원장 제외",
    throughMonth: "2026-08",
  },
];

const normalizedRecords = records.map((record, index) => ({ ...record, no: index + 1 }));
const totalMonthlyUsd = sum(records, "monthlyUsd");
const totalMonthlyKrw = sum(records, "monthlyKrw");
const paymentSummary = summarize(records, "paymentMethod", totalMonthlyKrw);
const toolSummary = summarize(records, "tool", totalMonthlyKrw);
const categorySummary = summarize(records, "category", totalMonthlyKrw);
const departmentSummary = summarize(records, "department", totalMonthlyKrw);
const aiDedicatedCard = paymentSummary.find((item) => item.key === "AI 전용 카드");
const namedCorporateCard = paymentSummary.find((item) => item.key === "공용 법인 카드");
const claudeCategory = categorySummary.find((item) => item.key === "Claude");
const apiFixedCategory = categorySummary.find((item) => item.key === "AI API");

export const initialAiToolApprovalData: AiToolApprovalData = {
  source: {
    name: "사내 AI도구 결재 현황",
    fileName: "사내 AI도구 현황조사표_V3.0.xlsx",
    sheetName: "전사 AI도구 현황조사표",
    collectedAt: "2026-11-25",
    period: "2026년 11월 월 고정비 기준 · USD 1 = 1,485원",
    note: "계정 ID, 주사용자/부서, 구독료, 결재수단과 적용 시작월을 반영했습니다. 11월 25일 김하나 과장의 11월 구독 예산에 ChatGPT Business Premium과 Claude Team Standard를 적용했습니다. 2026년 11월 12일 사용자 요청에 따라 이병현·조욱상 이사의 Claude는 11월부터 Team Plan Standard로, 김대일 상무·박연석 전무의 ChatGPT는 Pro(20배)로 변경했습니다. Pro(20배)는 기존 원장의 월 $220 예산 기준을 유지합니다. 2026년 10월 21일에는 임성범 부장·조주연 부장·김도율 차장·최지숙 과장의 Codex Standard 할당을, 10월 14일에는 김대영 과장의 Claude Standard 할당을 추가했습니다. 퇴사자 심지섭 대리·송인나 대리의 Claude Standard 좌석과 배현철 사원의 Claude Premium 좌석은 현재 운영 예산에서 제외했으며, 실제 청구 중단 여부는 별도 확인이 필요합니다. Claude Team Plan, ChatGPT Pro(20배)·Business Premium·Standard와 플랫폼개발팀 GH AI Agent 개발용 AI API 서비스 고정비 150만원을 포함합니다.",
  },
  exchangeRate,
  totalAccounts: records.length,
  totalMonthlyUsd,
  totalMonthlyKrw,
  aiDedicatedCardAccounts: aiDedicatedCard?.count ?? 0,
  aiDedicatedCardKrw: aiDedicatedCard?.monthlyKrw ?? 0,
  namedCorporateCardAccounts: namedCorporateCard?.count ?? 0,
  namedCorporateCardKrw: namedCorporateCard?.monthlyKrw ?? 0,
  toolSummary,
  categorySummary,
  paymentSummary,
  departmentSummary,
  records: normalizedRecords,
  historicalRecords,
  insights: [
    "11월 24일 박수진 과장의 구독 예산에 Claude Team Plan Premium 1석을 추가했습니다. 월 예산은 $125(185,625원) 증가합니다.",
    "2026년 11월 변경 반영: 이병현 이사·조욱상 이사의 Claude를 Team Plan Standard로, 김대일 상무·박연석 전무의 ChatGPT를 Pro(20배)로 변경했습니다. 기존 원장 단가 기준 월 고정비 합계는 $10·14,850원 감소했으며 이전 월 요금 이력은 유지합니다.",
    `등록된 AI 도구 결재 항목은 ${records.length}개이며 11월 월 고정비 합계는 ${formatKrw(totalMonthlyKrw)}입니다. USD 결재 항목 합계는 ${formatUsd(totalMonthlyUsd)}입니다.`,
    `AI 전용 카드 결재가 ${aiDedicatedCard?.count ?? 0}개 항목, ${formatKrw(aiDedicatedCard?.monthlyKrw ?? 0)}으로 전체 월액의 ${(aiDedicatedCard?.share ?? 0).toFixed(1)}%를 차지합니다.`,
    `2026년 8월부터 플랫폼개발팀 GH AI Agent 개발용 AI API 서비스 고정비 ${formatKrw(apiFixedCategory?.monthlyKrw ?? 0)}을 매월 반영합니다.`,
    "기존 공용 법인 카드 2개 항목은 모두 AI 전용 카드로 전환했습니다.",
    `Claude 계열은 ${claudeCategory?.count ?? 0}개 계정, ${formatKrw(claudeCategory?.monthlyKrw ?? 0)}으로 수량과 비용 모두 가장 큰 결재 묶음입니다.`,
    "변경 반영: 임성범 부장·조주연 부장·김도율 차장·최지숙 과장에게 Codex Standard(ChatGPT Business Plan Standard)를 2026년 10월부터 추가했습니다. 월 고정비 예산은 $100·148,500원 증가했습니다.",
    "변경 반영: 퇴사자 배현철 사원의 Claude Team Plan Premium 1좌석($125·185,625원)을 2026년 10월부터 운영 예산에서 제외했습니다. 9월까지의 계획 비교에는 기존 할당을 유지합니다.",
    "변경 반영: 경영혁신팀 김대영 과장(loadedwin@riskzero.kr)에게 Claude Team Plan Standard를 2026년 10월부터 할당했습니다. 월 고정비 예산은 $25·37,125원 증가했습니다.",
    "변경 반영: 2026년 10월부터 이민재 부장·박정원 차장·김영산 과장의 Claude Team Plan을 Standard에서 Premium으로 변경했습니다. 월 고정비 예산은 $300·445,500원 증가했습니다.",
    "이전 변경 이력: 김하나 과장과 전우성 부장의 Claude Team Plan을 Standard에서 Premium으로 변경했습니다.",
    "변경 반영: 2026년 9월 17일 Claude 회원 명단 기준으로 김영산 과장의 Claude Team Plan을 9월부터 Standard로 정정하고 김기환 대리의 Standard 좌석을 추가했습니다.",
    "변경 반영: 구문영 사원의 Claude Team Plan을 Standard에서 Premium으로 변경하고 월 고정비 예산을 조정했습니다.",
    "변경 반영: 이동훈 부장에게 Claude Team Plan Standard를 할당하고 월 고정비 예산을 조정했습니다.",
    "변경 반영: 이동훈 부장에게 ChatGPT Business Plan Standard를 2026년 9월부터 추가하고 기존 Claude 좌석은 유지했습니다.",
    "변경 반영: 퇴사자 송인나 대리의 Claude Team Plan Standard 1좌석($25·37,125원)을 2026년 10월부터 운영 예산에서 제외했습니다. 8~9월 계획 비교에는 기존 할당을 유지합니다.",
    "과거 변경 이력: 기존 전사 공용 chatGPT Pro(20배) 계정은 사용 종료로 결재 원장에서 제거했습니다.",
    "변경 반영: 2026년 9월부터 박연석 전무와 김대일 상무의 ChatGPT Pro(20배)를 Business Plan Premium으로 변경했습니다.",
    "변경 반영: 2026년 9월부터 이민재 부장에게 ChatGPT Business Plan Standard를 추가하고 김성진 부장의 Premium, 이한호 대리의 Standard는 유지했습니다.",
    "변경 반영: 이형배 상무의 ChatGPT 좌석을 Business Plan Standard로 표기했습니다.",
    "변경 반영: 김재우 부장·정재요 차장·김영산 과장·전우성 부장에게 ChatGPT Business Plan Premium을 반영했습니다.",
    "2026년 9월 변경 이력: 박정원 차장과 박수진 과장에게 ChatGPT Business Plan Standard를 반영하고, 박수진 과장의 Claude 좌석은 교체 제거했습니다.",
    "변경 반영: 윤영관 과장의 ChatGPT Business 좌석을 Standard에서 Premium으로 변경했습니다.",
    "변경 반영: 구문영 사원의 ChatGPT Business 좌석을 Standard에서 Premium으로 변경했습니다.",
    "변경 반영: 2026년 9월부터 김민정 차장의 ChatGPT Business 좌석을 Premium으로 변경하고 김성진 부장에게 Premium 좌석을 추가했습니다.",
    "변경 반영: 김성진 부장의 Claude Team Plan을 2026년 9월부터 Standard에서 Premium으로 변경했습니다.",
    "변경 반영: 윤영관 과장의 Claude Team Plan을 2026년 9월부터 Standard에서 Premium으로 변경했습니다.",
    "변경 반영: 전략사업팀 최지숙 과장에게 Claude Team Plan Standard를 2026년 9월부터 할당했습니다.",
    "2026년 8월 변경 이력: 임성범 부장과 이형배 상무는 Claude Team Plan Standard로, 박연석 전무·김대일 상무·이병현 이사·조욱상 이사는 Premium으로 전환했습니다.",
    "변경 반영: 대표님의 Claude Team Plan Premium과 AI 도구를 사용하지 않는 강훈 부장의 Claude Team Plan Standard를 결재 원장에서 제거했습니다.",
    "변경 반영: 퇴사자 심지섭 대리의 Claude Team Plan Standard 1좌석($25·37,125원)을 현재 월 고정비 예산에서 제외했습니다. 실제 청구 중단 여부는 별도 확인이 필요합니다.",
  ],
};

export function approvalMonthlyTotalsForMonth(
  approvalData: AiToolApprovalData,
  month: string,
) {
  const activeRecords = [
    ...approvalData.records.filter((record) => !record.startMonth || record.startMonth <= month),
    ...(approvalData.historicalRecords ?? []).filter(
      (record) => (!record.startMonth || record.startMonth <= month) && month <= record.throughMonth,
    ),
  ];

  const pricedRecords = activeRecords.map((record) => {
    if (record.priceHistory?.length) {
      const applicablePrices = [...record.priceHistory]
        .sort((a, b) => a.effectiveMonth.localeCompare(b.effectiveMonth))
        .filter((item) => item.effectiveMonth <= month);
      const price = applicablePrices[applicablePrices.length - 1];

      if (price) {
        return {
          ...record,
          tool: price.tool ?? record.tool,
          monthlyUsd: price.monthlyUsd,
          monthlyKrw: price.monthlyKrw,
        };
      }
    }

    if (
      record.pricingEffectiveMonth &&
      month < record.pricingEffectiveMonth &&
      record.previousMonthlyUsd !== undefined &&
      record.previousMonthlyKrw !== undefined
    ) {
      return {
        ...record,
        monthlyUsd: record.previousMonthlyUsd,
        monthlyKrw: record.previousMonthlyKrw,
      };
    }

    return record;
  });

  return {
    records: pricedRecords,
    count: activeRecords.length,
    monthlyUsd: sum(pricedRecords, "monthlyUsd"),
    monthlyKrw: sum(pricedRecords, "monthlyKrw"),
  };
}

export function buildApprovalPersonCostSummary(
  recordsToSummarize: AiToolApprovalRecord[],
): AiToolApprovalPersonCostSummary {
  const people = new Map<
    string,
    Omit<AiToolApprovalPersonCost, "departments" | "tools"> & {
      departments: Set<string>;
      tools: Set<string>;
    }
  >();
  const sharedRecords: AiToolApprovalRecord[] = [];

  for (const record of recordsToSummarize) {
    if (isSharedApprovalRecord(record)) {
      sharedRecords.push(record);
      continue;
    }

    const name = record.owner.split("/")[0]?.trim() || record.owner;
    const current = people.get(name) ?? {
      name,
      departments: new Set<string>(),
      itemCount: 0,
      tools: new Set<string>(),
      monthlyUsd: 0,
      monthlyKrw: 0,
    };

    current.departments.add(record.department);
    current.itemCount += 1;
    current.tools.add(record.tool);
    current.monthlyUsd += record.monthlyUsd;
    current.monthlyKrw += record.monthlyKrw;
    people.set(name, current);
  }

  const personCosts = [...people.values()]
    .map((person) => ({
      ...person,
      departments: [...person.departments].sort((a, b) => a.localeCompare(b, "ko")),
      tools: [...person.tools],
      monthlyUsd: roundMoney(person.monthlyUsd),
      monthlyKrw: roundMoney(person.monthlyKrw),
    }))
    .sort((a, b) => b.monthlyKrw - a.monthlyKrw || a.name.localeCompare(b.name, "ko"));
  const personalMonthlyUsd = roundMoney(personCosts.reduce((total, person) => total + person.monthlyUsd, 0));
  const personalMonthlyKrw = roundMoney(personCosts.reduce((total, person) => total + person.monthlyKrw, 0));

  return {
    people: personCosts,
    personCount: personCosts.length,
    personalMonthlyUsd,
    personalMonthlyKrw,
    averageMonthlyKrw: personCosts.length ? roundMoney(personalMonthlyKrw / personCosts.length) : 0,
    sharedMonthlyUsd: sum(sharedRecords, "monthlyUsd"),
    sharedMonthlyKrw: sum(sharedRecords, "monthlyKrw"),
  };
}

function isSharedApprovalRecord(record: AiToolApprovalRecord) {
  return (
    record.owner === "전사" ||
    record.owner === "회사대표계정" ||
    record.owner.startsWith("GH AI Agent 개발")
  );
}

function summarize(recordsToSummarize: AiToolApprovalRecord[], key: keyof AiToolApprovalRecord, denominatorKrw: number) {
  const summary = new Map<string, AiToolApprovalSummary>();

  for (const record of recordsToSummarize) {
    const summaryKey = String(record[key] || "미기재");
    const current = summary.get(summaryKey) ?? {
      key: summaryKey,
      count: 0,
      monthlyUsd: 0,
      monthlyKrw: 0,
      share: 0,
    };
    current.count += 1;
    current.monthlyUsd += record.monthlyUsd;
    current.monthlyKrw += record.monthlyKrw;
    summary.set(summaryKey, current);
  }

  return [...summary.values()]
    .map((item) => ({
      ...item,
      monthlyUsd: roundMoney(item.monthlyUsd),
      monthlyKrw: roundMoney(item.monthlyKrw),
      share: denominatorKrw ? (item.monthlyKrw / denominatorKrw) * 100 : 0,
    }))
    .sort((a, b) => b.monthlyKrw - a.monthlyKrw);
}

function sum(recordsToSum: AiToolApprovalRecord[], field: "monthlyUsd" | "monthlyKrw") {
  return roundMoney(recordsToSum.reduce((total, record) => total + record[field], 0));
}

function formatUsd(value: number) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatKrw(value: number) {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

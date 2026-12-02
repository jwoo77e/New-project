import type { DashboardData, TransactionCost } from "./aiCostData";
import report from "./novemberCardSpendSnapshot.json";

const vendorMapping: Record<string, {name: string; category: string}> = {
  "ANTHROPIC, PBC": {name:"Anthropic PBC",category:"Claude/Anthropic"},
  "OPENAI OPCO, LLC": {name:"OPENAI OPCO",category:"ChatGPT/OpenAI"},
  CHATGPT: {name:"OpenAI ChatGPT Subscription",category:"ChatGPT/OpenAI"},
  "구글클라우드코리아_TOSS": {name:"구글클라우드코리아_TOSS",category:"Google/Gemini"},
  "GOOGLE SERVICES": {name:"GOOGLE SERVICES",category:"Google/Gemini"},
  "MAINFUNC PTE. LTD.": {name:"MAINFUNC PTE. LTD.",category:"Genspark"},
  GAMMA: {name:"GAMMA",category:"Gamma"},
};

export function reportedNovemberCardAmount(row: {
  status: string; purchaseStatus: string; amount: number; approvalAmount: number;
}) {
  if (row.status !== "정상") return 0;
  if (row.purchaseStatus === "매입") return row.amount;
  return row.purchaseStatus === "미매입" ? row.approvalAmount : 0;
}

export function appendNovemberCardSpend(base: DashboardData): DashboardData {
  if (base.monthlyActuals[base.monthlyActuals.length - 1]?.month !== "2026-10") {
    throw new Error("11월 카드 비용은 10월까지의 자료에 한 번만 추가할 수 있습니다.");
  }
  const department = "카드 공용(부서 미지정)";
  const transactions: TransactionCost[] = report.transactions
    .map(row => ({
      date:row.date, department, item:row.purpose || row.vendor,
      vendor:vendorMapping[row.vendor]?.name ?? row.vendor,
      category:vendorMapping[row.vendor]?.category ?? "미분류", amount:reportedNovemberCardAmount(row),
    })).filter(row => row.amount > 0);
  const amount = transactions.reduce((sum,row) => sum + row.amount,0);
  const categoryAmounts = new Map<string,number>();
  const vendorAmounts = new Map<string,number>();
  for (const row of transactions) {
    categoryAmounts.set(row.category,(categoryAmounts.get(row.category) ?? 0) + row.amount);
    vendorAmounts.set(row.vendor,(vendorAmounts.get(row.vendor) ?? 0) + row.amount);
  }
  return {
    ...base,
    sourceMeta: {
      ...base.sourceMeta,
      fileName:`${base.sourceMeta.fileName} + ${report.fileName}`,
      period:"2026년 1월 - 11월",
      recordCount:base.sourceMeta.recordCount + transactions.length,
      totalActual:base.sourceMeta.totalActual + amount,
      costBasisNotes:[
        ...(base.sourceMeta.costBasisNotes ?? []),
        `11월: ${report.fileName}의 정상 거래 ${transactions.length}건, 집계 합계 ${amount.toLocaleString("ko-KR")}원(매입 ${report.purchasedRowCount}건 ${report.totalAmount.toLocaleString("ko-KR")}원 + 미매입 ${report.pendingRowCount}건 ${report.pendingApprovalAmount.toLocaleString("ko-KR")}원).`,
        `11월 미매입 ${report.pendingRowCount}건은 승인금액 기준으로 포함했습니다. 매입분은 매입금액만 적용하며 승인금액·부가세를 중복 가산하지 않습니다. 미매입분은 추후 확정된 매입금액으로 대체합니다. 원본에 취소 내역은 없습니다.`,
        `GH AI Agent 고도화 사업 표시 ${report.ghProjectRowCount}건 ${report.ghProjectAmount.toLocaleString("ko-KR")}원은 위 실적에 포함되어 있습니다. 사업 표시를 별도 예측 차감으로 적용하지 않고 기존 예측 보정 기준을 유지합니다.`,
        "11월 부서 정보는 없어 카드 공용(부서 미지정)으로 집계합니다. DNS 서버 AWS 127,893원과 HIGGSFIELD 미매입 승인 114,423원은 기존 분류 체계의 미분류에 포함합니다.",
      ],
      vendorCostNote:"1~8월 상위 10개 거래처에 연결된 동일 거래처의 9~11월 금액을 합산한 목록입니다. 그 외 거래처도 월별·분류별 비용에는 포함됩니다.",
    },
    monthlyActuals:[...base.monthlyActuals,{month:report.month,label:"11월",amount,transactions:transactions.length,
      pendingAmount:report.pendingApprovalAmount,pendingTransactions:report.pendingRowCount}],
    departmentCosts:base.departmentCosts.map(row => row.name === department ? {
      ...row, ownerNote:"9~11월 카드 내역에는 부서 정보가 없어 소속 부서를 배정하지 않음",
      total:row.total + amount, transactions:row.transactions + transactions.length,
      monthly:{...row.monthly,[report.month]:amount},
    } : row),
    categoryCosts:base.categoryCosts.map(row => ({...row,amount:row.amount + (categoryAmounts.get(row.name) ?? 0)}))
      .sort((a,b) => b.amount - a.amount),
    vendorCosts:base.vendorCosts.map(row => ({...row,amount:row.amount + (vendorAmounts.get(row.name) ?? 0)}))
      .sort((a,b) => b.amount - a.amount),
    topTransactions:[...base.topTransactions,...transactions].sort((a,b) => b.amount - a.amount).slice(0,12),
  };
}

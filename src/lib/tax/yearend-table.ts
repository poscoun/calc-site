import { localIncomeTax } from "./income-tax";
import { cardTableRow, singleWorker } from "./card-table";
import { estimateYearend } from "./yearend";

/**
 * 총급여별 연말정산 예시표 (2026년 귀속, 본인 1명, 부양가족·자녀 없음).
 * 기납부세액은 간이세액표 100%(월급 = 총급여/12, 비과세 없음) 가정 — singleWorker와 같다.
 * 연금저축 세액공제: 납입 600만 원 한도, 총급여 5,500만 원 이하 15%·초과 12% (소득세법 제59조의3).
 * 카드: 총급여 25%까지 신용카드, 이후 체크카드로 기본한도까지 (card-table.ts).
 */
const MAN = 10_000;
export const PENSION_SAVINGS = 600 * MAN;

export type YearendTableRow = {
  salaryMan: number;
  /** 1년간 월급에서 뗀 소득세 + 지방소득세 */
  prepaidWithLocal: number;
  /** 공제 없이 정산했을 때 실제 세금 (결정세액 + 지방소득세) */
  taxWithLocal: number;
  /** 양수 환급, 음수 추가 납부 (지방소득세 포함) */
  refundNone: number;
  /** 연금저축 600만 원 납입 시 */
  refundPension: number;
  /** 연금저축 600만 원 + 카드 공제 기본한도 */
  refundPensionCard: number;
};

export function yearendTableRow(salaryMan: number): YearendTableRow {
  const base = singleWorker(salaryMan * MAN);
  const none = estimateYearend(base);
  const pension = { ...base, pension: { savings: PENSION_SAVINGS } };
  const card = cardTableRow(salaryMan);
  const both = estimateYearend({
    ...pension,
    card: { credit: card.threshold, debitCash: card.spendToLimitDebit - card.threshold },
  });
  return {
    salaryMan,
    prepaidWithLocal: base.prepaidTax + localIncomeTax(base.prepaidTax),
    taxWithLocal: none.chosen.determinedTax + none.localTax,
    refundNone: none.refund,
    refundPension: estimateYearend(pension).refund,
    refundPensionCard: both.refund,
  };
}

export function yearendTable(fromMan: number, toMan: number, stepMan: number): YearendTableRow[] {
  if (![fromMan, toMan, stepMan].every((n) => Number.isInteger(n) && n > 0) || fromMan > toMan) {
    throw new RangeError("총급여 범위가 올바르지 않습니다.");
  }
  const rows: YearendTableRow[] = [];
  for (let s = fromMan; s <= toMan; s += stepMan) rows.push(yearendTableRow(s));
  return rows;
}

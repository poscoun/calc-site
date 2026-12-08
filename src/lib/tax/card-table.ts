import { employeeInsurance, taxTableAmount } from "../payroll/net-salary";
import { estimateYearend, type YearendInput } from "./yearend";

/**
 * 총급여별 신용카드 등 소득공제 표 (본인 1명, 자녀 없음, 다른 공제 없음).
 * 최저사용금액 25%, 공제율(신용 15%·체크 30%), 기본한도(7천만 이하 300만·초과 250만)는
 * 조세특례제한법 제126조의2. 계산은 cardDeduction·estimateYearend와 같은 식을 쓴다.
 * 기납부세액·4대보험은 월급 = 총급여/12, 간이세액표 100% 원천징수로 가정한다.
 */
const MAN = 10_000;

export type CardTableRow = {
  /** 총급여 (만 원) */
  salaryMan: number;
  /** 공제가 시작되는 사용액 = 총급여 25% */
  threshold: number;
  /** 기본한도 */
  limit: number;
  /** 문턱까지 신용카드, 이후 체크카드로 쓸 때 한도를 채우는 총 사용액 */
  spendToLimitDebit: number;
  /** 전부 신용카드로 쓸 때 한도를 채우는 총 사용액 */
  spendToLimitCredit: number;
  /** 문턱을 넘긴 뒤 체크카드 100만 원을 더 쓰면 늘어나는 환급액 (지방세 포함) */
  refundPer100Debit: number;
  /** 한도까지 공제받을 때 늘어나는 환급액 (지방세 포함) */
  refundAtLimit: number;
};

/** 총급여만 아는 1인 근로자의 연말정산 기본 입력 */
export function singleWorker(totalSalary: number): YearendInput {
  if (!Number.isInteger(totalSalary) || totalSalary <= 0) throw new RangeError("총급여는 양의 정수여야 합니다.");
  const monthly = Math.floor(totalSalary / 12);
  const ins = employeeInsurance(monthly);
  return {
    totalSalary,
    prepaidTax: taxTableAmount(monthly, 1) * 12,
    persons: { basic: 1 },
    nationalPension: ins.nationalPension * 12,
    healthEmploymentInsurance: (ins.health + ins.longTermCare + ins.employment) * 12,
  };
}

export function cardTableRow(salaryMan: number): CardTableRow {
  const base = singleWorker(salaryMan * MAN);
  const salary = base.totalSalary;
  const threshold = Math.ceil(salary * 0.25);
  const limit = (salary <= 7_000 * MAN ? 300 : 250) * MAN;
  const debitToLimit = Math.ceil(limit / 0.3);
  const refund = (credit: number, debitCash: number) => estimateYearend({ ...base, card: { credit, debitCash } }).refund;
  const zero = refund(0, 0);
  return {
    salaryMan,
    threshold,
    limit,
    spendToLimitDebit: threshold + debitToLimit,
    spendToLimitCredit: threshold + Math.ceil(limit / 0.15),
    refundPer100Debit: refund(threshold, 100 * MAN) - zero,
    refundAtLimit: refund(threshold, debitToLimit) - zero,
  };
}

export function cardTable(fromMan: number, toMan: number, stepMan: number): CardTableRow[] {
  if (![fromMan, toMan, stepMan].every((n) => Number.isInteger(n) && n > 0) || fromMan > toMan) {
    throw new RangeError("총급여 범위가 올바르지 않습니다.");
  }
  const rows: CardTableRow[] = [];
  for (let s = fromMan; s <= toMan; s += stepMan) rows.push(cardTableRow(s));
  return rows;
}

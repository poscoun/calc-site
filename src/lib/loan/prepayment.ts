// 중도상환수수료와 DSR 한도. 금액은 원 단위 정수, 율은 0.001% 단위 정수 (0.55% → 550).
import { LoanInputError } from "./loan";

/** 중도상환수수료 부과 가능 기간: 대출일부터 3년 (금융소비자보호법, 금융위원회 2025.1.9 보도자료) */
export const PREPAYMENT_FEE_YEARS = 3;

export type PrepaymentFeeInput = {
  /** 중도상환 금액 */
  amount: number;
  /** 수수료율, 0.001% 단위 */
  feeRateMilli: number;
  /** 대출기간 일수 (3년 초과면 3년으로 본다) */
  loanDays: number;
  /** 상환일부터 만기(3년 초과 대출은 3년째 되는 날)까지 일수 */
  remainingDays: number;
  /** 면제 한도 (예: 부동산담보대출 매년 최초 대출금의 10%) */
  exemptAmount?: number;
};

/**
 * 중도상환수수료 = (상환금액 − 면제금액) × 수수료율 × 잔존일수 ÷ 대출기간, 원 미만 버림.
 * 출처: KB국민은행 중도상환수수료 안내(kbthink, 2026.7.10 수정).
 */
export function prepaymentFee(input: PrepaymentFeeInput): number {
  const { amount, feeRateMilli, loanDays, remainingDays, exemptAmount = 0 } = input;
  if (![amount, feeRateMilli, loanDays, remainingDays, exemptAmount].every((n) => Number.isInteger(n) && n >= 0)) {
    throw new LoanInputError("중도상환수수료 입력값은 0 이상의 정수여야 합니다.");
  }
  if (loanDays === 0 || remainingDays > loanDays) throw new LoanInputError("잔존일수는 대출기간보다 길 수 없습니다.");
  const charged = Math.max(0, amount - exemptAmount);
  return Math.floor((charged * feeRateMilli * remainingDays) / (100_000 * loanDays));
}

/**
 * DSR 한도로 빌릴 수 있는 원리금균등 대출 원금 (다른 대출이 없을 때).
 * 연 원리금 ≤ 연소득 × DSR 비율. 금리는 실제 금리 + 스트레스 금리로 계산한다.
 * 규제 비율 은행 40%·비은행 50% (금융위 고시 제2022-30호). 원 미만 버림.
 */
export function dsrMaxPrincipal(annualIncome: number, dsrPct: number, annualRateMilli: number, months: number): number {
  if (!Number.isInteger(annualIncome) || annualIncome <= 0) throw new LoanInputError("연소득은 1원 이상이어야 합니다.");
  if (!(dsrPct > 0 && dsrPct <= 100)) throw new LoanInputError("DSR 비율은 0% 초과 100% 이하입니다.");
  if (!Number.isInteger(annualRateMilli) || annualRateMilli < 0) throw new LoanInputError("금리가 올바르지 않습니다.");
  if (!Number.isInteger(months) || months < 1) throw new LoanInputError("기간이 올바르지 않습니다.");
  const monthly = (annualIncome * dsrPct) / 100 / 12;
  if (annualRateMilli === 0) return Math.floor(monthly * months);
  const r = annualRateMilli / 1_200_000;
  return Math.floor((monthly * (1 - Math.pow(1 + r, -months))) / r);
}

/** DSR(%) = 연간 원리금 상환액 ÷ 연소득 × 100, 소수 첫째 자리 반올림 */
export function dsrRatio(annualDebtService: number, annualIncome: number): number {
  if (annualIncome <= 0) throw new LoanInputError("연소득은 1원 이상이어야 합니다.");
  return Math.round((annualDebtService / annualIncome) * 1000) / 10;
}

const DAY_MS = 86_400_000;
const THREE_YEARS_DAYS = 1_095;
/** "YYYY-MM-DD" → UTC 기준 일 번호 */
function dayNumber(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new LoanInputError("날짜는 YYYY-MM-DD 형식이어야 합니다.");
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) throw new LoanInputError("존재하지 않는 날짜입니다.");
  return t / DAY_MS;
}
/** iso 날짜에 n년을 더한 일 번호 (2/29 → 다음 해 3/1) */
function addYears(iso: string, n: number): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y + n, m - 1, d) / DAY_MS;
}

export type PrepaymentByDatesInput = {
  amount: number;
  feeRateMilli: number;
  /** 대출 실행일 YYYY-MM-DD */
  loanDate: string;
  /** 대출 기간 (년, 1~50) */
  termYears: number;
  /** 중도상환일 YYYY-MM-DD */
  repayDate: string;
  exemptAmount?: number;
};

export type PrepaymentByDatesResult = {
  fee: number;
  /** 수수료 계산에 쓰는 대출기간 일수 (최대 3년) */
  loanDays: number;
  /** 잔존일수 */
  remainingDays: number;
  /** 수수료가 없어지는 날 (대출일 + min(기간, 3년)) YYYY-MM-DD */
  freeFrom: string;
};

/** 날짜로 중도상환수수료 계산. 3년이 지났거나 만기 이후면 0원. */
export function prepaymentFeeByDates(input: PrepaymentByDatesInput): PrepaymentByDatesResult {
  const { loanDate, termYears, repayDate } = input;
  if (!Number.isInteger(termYears) || termYears < 1 || termYears > 50) throw new LoanInputError("대출 기간은 1~50년입니다.");
  const start = dayNumber(loanDate);
  const repay = dayNumber(repayDate);
  if (repay < start) throw new LoanInputError("상환일이 대출일보다 빠릅니다.");
  const capped = termYears >= PREPAYMENT_FEE_YEARS;
  const end = addYears(loanDate, Math.min(termYears, PREPAYMENT_FEE_YEARS));
  // 3년 이상 대출은 대출기간을 3년(1,095일)으로 본다 (KB국민은행 안내, loan-prepayment-fee 글과 같은 기준).
  // 윤년이 끼면 실제 잔존일수가 1,096일까지 나올 수 있어 대출기간으로 자른다.
  const loanDays = capped ? THREE_YEARS_DAYS : end - start;
  const remainingDays = Math.min(loanDays, Math.max(0, end - repay));
  const fee = prepaymentFee({ ...input, loanDays, remainingDays });
  return { fee, loanDays, remainingDays, freeFrom: new Date(end * DAY_MS).toISOString().slice(0, 10) };
}

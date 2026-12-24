export type Source = { label: string; url: string };

/** 국가법령정보센터 한글 주소: https://www.law.go.kr/법령/{법령명}/{조문} */
export function law(name: string, article?: string): Source {
  const path = article ? `${name.replaceAll(" ", "")}/${article}` : name.replaceAll(" ", "");
  return {
    label: article ? `${name} ${article}` : name,
    url: `https://www.law.go.kr/법령/${path}`,
  };
}

const HOMETAX: Source = { label: "국세청 홈택스", url: "https://www.hometax.go.kr" };
const NTS: Source = { label: "국세청", url: "https://www.nts.go.kr" };
const MOEL: Source = { label: "고용노동부", url: "https://www.moel.go.kr" };
const FSC: Source = { label: "금융위원회", url: "https://www.fsc.go.kr" };
const KFB: Source = { label: "은행연합회 소비자포털", url: "https://portal.kfb.or.kr" };
const PENSION = law("국민연금법");
const HEALTH = law("국민건강보험법");
const EI_PREMIUM = law("고용보험 및 산업재해보상보험의 보험료징수 등에 관한 법률");

/** 가이드별 참고 법령·자료. 글 본문에서 인용한 조문을 우선한다. */
export const guideSources: Record<string, Source[]> = {
  "previous-salary-proof": [law("소득세법", "제137조"), law("소득세법", "제143조"), law("소득세법", "제164조"), HOMETAX],
  "yearend-refund-table-2026": [law("소득세법", "제59조의3"), law("조세특례제한법", "제126조의2"), law("소득세법", "제134조"), NTS],
  "card-deduction-table-2026": [law("조세특례제한법", "제126조의2"), law("소득세법", "제59조"), NTS],
  "dsr-stress-limit-2026": [FSC, KFB],
  "loan-prepayment-fee": [law("금융소비자 보호에 관한 법률"), FSC],
  "severance-under-one-year": [law("근로자퇴직급여 보장법", "제4조"), law("근로기준법", "제2조")],
  "severance-payment-deadline": [law("근로자퇴직급여 보장법", "제9조"), law("근로기준법", "제37조"), MOEL],
  "severance-interim-settlement": [
    law("근로자퇴직급여 보장법", "제8조"),
    law("근로자퇴직급여 보장법 시행령", "제3조"),
    law("소득세법", "제148조"),
  ],
  "severance-pay-calculation": [
    law("근로자퇴직급여 보장법", "제8조"),
    law("근로기준법", "제2조"),
    law("소득세법", "제48조"),
    law("소득세법", "제55조"),
  ],
  "unemployment-benefit-2026": [law("고용보험법", "제45조"), law("고용보험법", "제46조"), law("고용보험법", "제50조"), MOEL],
  "weekly-holiday-pay-2026": [law("근로기준법", "제55조"), law("근로기준법 시행령", "제30조"), MOEL],
  "annual-leave-days-pay": [law("근로기준법", "제60조"), law("근로기준법", "제61조"), MOEL],
  "net-salary-deductions-2026": [law("소득세법 시행령", "제194조"), PENSION, HEALTH, EI_PREMIUM],
  "net-salary-table-2026": [law("소득세법 시행령", "제194조"), PENSION, HEALTH, EI_PREMIUM],
  "loan-repayment-methods": [KFB],
  "monthly-rent-tax-credit": [
    law("조세특례제한법", "제95조의2"),
    law("조세특례제한법 시행령", "제95조"),
    { label: "국세청 연말정산 맞춤형 안내: 월세액 세액공제", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=40613&cntntsId=239025" },
  ],
  "medical-expense-credit": [law("소득세법", "제59조의4"), law("소득세법 시행령", "제118조의5")],
  "child-deduction-2026": [law("소득세법", "제59조의2"), NTS],
  "credit-vs-debit-card-deduction": [law("조세특례제한법", "제126조의2"), NTS],
  "dependent-deduction-requirements": [law("소득세법", "제50조"), law("소득세법", "제51조"), NTS],
  "dual-income-couple-yearend": [law("소득세법", "제50조"), law("소득세법", "제59조의4"), law("조세특례제한법", "제126조의2")],
  "pension-savings-yearend": [law("소득세법", "제59조의3"), NTS],
  "check-last-year-salary": [HOMETAX, NTS],
  "yearend-additional-tax": [law("소득세법", "제137조"), NTS],
  "yearend-refund-timing": [law("소득세법", "제137조"), HOMETAX],
};

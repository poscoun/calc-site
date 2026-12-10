import { describe, expect, it } from "vitest";
import { yearendTable, yearendTableRow } from "./yearend-table";

/** 연봉별 연말정산 예시표 글(yearend-refund-table-2026)의 숫자 고정 */
describe("총급여별 연말정산 예시표", () => {
  it.each([
    // salaryMan, prepaidWithLocal, refundNone, refundPension, refundPensionCard
    [2_500, 291_588, 39_200, 291_588, 291_588],
    [3_000, 469_920, -60_417, 469_920, 469_920],
    [4_000, 1_388_772, -327_815, 662_185, 1_157_185],
    [5_000, 2_868_624, -199_042, 790_958, 1_285_958],
    [6_000, 4_428_204, -46_523, 745_477, 1_240_477],
    [7_000, 5_946_204, 64_218, 856_218, 1_351_218],
    [10_000, 13_623_456, 702_434, 1_494_434, 2_154_434],
  ])("총급여 %i만 원", (s, prepaid, none, pension, both) => {
    const r = yearendTableRow(s);
    expect(r.prepaidWithLocal).toBe(prepaid);
    expect(r.refundNone).toBe(none);
    expect(r.refundPension).toBe(pension);
    expect(r.refundPensionCard).toBe(both);
  });

  it("환급은 낸 세금을 넘지 않음 (결정세액 0원이면 추가 공제 효과 없음)", () => {
    for (const r of yearendTable(2_500, 10_000, 500)) {
      expect(r.refundPensionCard).toBeLessThanOrEqual(r.prepaidWithLocal);
      expect(r.refundNone).toBe(r.prepaidWithLocal - r.taxWithLocal);
    }
  });

  it("연금저축 효과: 5,500만 이하 99만, 초과 79만 2천 (지방세 포함)", () => {
    expect(yearendTableRow(5_000).refundPension - yearendTableRow(5_000).refundNone).toBe(990_000);
    expect(yearendTableRow(6_000).refundPension - yearendTableRow(6_000).refundNone).toBe(792_000);
  });

  it("잘못된 범위", () => {
    expect(() => yearendTable(3_000, 2_500, 500)).toThrow(RangeError);
  });
});

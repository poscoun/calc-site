import { describe, expect, it } from "vitest";
import { cardTable, cardTableRow, singleWorker } from "./card-table";

/** 카드 소득공제 표 글(card-deduction-table-2026)의 숫자 고정 */
describe("총급여별 카드 소득공제 표", () => {
  it.each([
    // salaryMan, threshold, spendToLimitDebit, refundPer100Debit, refundAtLimit
    [2_000, 5_000_000, 15_000_000, 8_910, 89_100],
    [3_000, 7_500_000, 17_500_000, 32_931, 233_406],
    [4_000, 10_000_000, 20_000_000, 49_500, 495_000],
    [5_000, 12_500_000, 22_500_000, 49_500, 495_000],
    [7_000, 17_500_000, 27_500_000, 49_500, 495_000],
    [7_500, 18_750_000, 27_083_334, 79_200, 660_000],
    [10_000, 25_000_000, 33_333_334, 79_200, 660_000],
  ])("총급여 %i만 원", (s, threshold, toLimit, per100, atLimit) => {
    const r = cardTableRow(s);
    expect(r.threshold).toBe(threshold);
    expect(r.spendToLimitDebit).toBe(toLimit);
    expect(r.refundPer100Debit).toBe(per100);
    expect(r.refundAtLimit).toBe(atLimit);
  });

  it("7천만 원 이하 300만, 초과 250만 한도", () => {
    expect(cardTableRow(7_000).limit).toBe(3_000_000);
    expect(cardTableRow(7_500).limit).toBe(2_500_000);
  });

  it("전부 신용카드면 한도까지 체크보다 공제 대상액이 두 배 필요", () => {
    const r = cardTableRow(5_000);
    expect(r.spendToLimitCredit - r.threshold).toBe(2 * (r.spendToLimitDebit - r.threshold));
  });

  it("범위 행 수와 잘못된 입력", () => {
    expect(cardTable(2_000, 10_000, 500)).toHaveLength(17);
    expect(() => cardTable(3_000, 2_000, 500)).toThrow(RangeError);
    expect(() => singleWorker(0)).toThrow(RangeError);
  });
});

import { manLabel } from "@/lib/payroll/salary-table";
import { cardTable } from "@/lib/tax/card-table";
import { yearendTable } from "@/lib/tax/yearend-table";

const n = (v: number) => v.toLocaleString("ko-KR");
/** 만 원 단위로 올림 표시 (사용액은 이 금액 이상 써야 하므로 올림) */
const man = (v: number) => `${n(Math.ceil(v / 10_000))}만`;
const th = "px-3 py-2 whitespace-nowrap text-right";
const td = "px-3 py-1.5 text-right whitespace-nowrap";

/** 총급여별 카드 소득공제 문턱·한도·환급액 (본인 1명, 자녀 없음) */
export function CardDeductionTable({ from = 2_000, to = 10_000, step = 500 }: { from?: number; to?: number; step?: number }) {
  const rows = cardTable(from, to, step);
  return (
    <div className="not-prose my-4 overflow-x-auto rounded-xl border border-line">
      <table className="tabular w-full text-sm">
        <thead className="bg-accent-soft">
          <tr>
            <th className={`${th} text-left`}>총급여</th>
            <th className={th}>공제 시작<br /><span className="text-xs font-normal opacity-70">25% 문턱</span></th>
            <th className={th}>한도 채우는 사용액<br /><span className="text-xs font-normal opacity-70">문턱 후 체크</span></th>
            <th className={th}>한도 채우는 사용액<br /><span className="text-xs font-normal opacity-70">전부 신용</span></th>
            <th className={th}>체크 100만 원당<br /><span className="text-xs font-normal opacity-70">환급 증가</span></th>
            <th className={th}>한도까지 받으면<br /><span className="text-xs font-normal opacity-70">환급 증가</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.salaryMan} id={`s${r.salaryMan}`} className={`border-t border-line ${r.salaryMan % 1_000 === 0 ? "bg-accent-soft/40" : ""}`}>
              <td className="whitespace-nowrap px-3 py-1.5 font-semibold">{manLabel(r.salaryMan)}</td>
              <td className={td}>{man(r.threshold)}</td>
              <td className={`${td} font-semibold`}>{man(r.spendToLimitDebit)}</td>
              <td className={td}>{man(r.spendToLimitCredit)}</td>
              <td className={td}>{n(r.refundPer100Debit)}원</td>
              <td className={`${td} font-semibold`}>{n(r.refundAtLimit)}원</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const signed = (v: number) => (v >= 0 ? `+${n(v)}` : `−${n(-v)}`);
const tone = (v: number) => (v >= 0 ? "text-accent" : "text-negative");

/** 총급여별 연말정산 예시 (본인 1명): 공제 없음 / 연금저축 / 연금저축 + 카드 */
export function YearendRefundTable({ from = 2_500, to = 10_000, step = 500 }: { from?: number; to?: number; step?: number }) {
  const rows = yearendTable(from, to, step);
  return (
    <div className="not-prose my-4 overflow-x-auto rounded-xl border border-line">
      <table className="tabular w-full text-sm">
        <thead className="bg-accent-soft">
          <tr>
            <th className={`${th} text-left`}>총급여</th>
            <th className={th}>1년간 뗀 세금<br /><span className="text-xs font-normal opacity-70">지방세 포함</span></th>
            <th className={th}>공제 없음</th>
            <th className={th}>연금저축<br /><span className="text-xs font-normal opacity-70">600만 원</span></th>
            <th className={th}>연금저축 +<br /><span className="text-xs font-normal opacity-70">카드 한도</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.salaryMan} id={`y${r.salaryMan}`} className={`border-t border-line ${r.salaryMan % 1_000 === 0 ? "bg-accent-soft/40" : ""}`}>
              <td className="whitespace-nowrap px-3 py-1.5 font-semibold">{manLabel(r.salaryMan)}</td>
              <td className={td}>{n(r.prepaidWithLocal)}원</td>
              <td className={`${td} ${tone(r.refundNone)}`}>{signed(r.refundNone)}</td>
              <td className={`${td} ${tone(r.refundPension)}`}>{signed(r.refundPension)}</td>
              <td className={`${td} font-semibold ${tone(r.refundPensionCard)}`}>{signed(r.refundPensionCard)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { parseRate } from "@/lib/loan/loan";
import { prepaymentFeeByDates } from "@/lib/loan/prepayment";

const MAN = 10_000;
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const fmt = (n: number) => (n === 0 ? "" : n.toLocaleString("ko-KR"));
const parseInt_ = (raw: string, max: number) => {
  const n = Number(raw.replace(/[^0-9]/g, ""));
  return Number.isFinite(n) ? Math.min(n, max) : 0;
};
const dot = (iso: string) => iso.replaceAll("-", ". ") + ".";
const isoLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function Field({ label, suffix, hint, ...props }: { label: string; suffix?: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="mt-1 flex items-center rounded-lg border border-line bg-background focus-within:border-accent">
        <input
          id={id}
          autoComplete="off"
          className="tabular w-full rounded-lg bg-transparent px-3 py-2.5 text-right text-base outline-none"
          {...props}
        />
        {suffix && <span className="shrink-0 pr-3 text-sm opacity-70">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs opacity-60">{hint}</p>}
    </div>
  );
}

export default function PrepaymentForm() {
  const [amount, setAmount] = useState(10_000);
  const [rateText, setRateText] = useState("0.55");
  const [loanDate, setLoanDate] = useState("2025-12-01");
  const [termYears, setTermYears] = useState(30);
  const [repayDate, setRepayDate] = useState("2026-12-01");
  const [exempt, setExempt] = useState(0);

  // 정적 페이지라 오늘 날짜는 브라우저에서 채운다 (기본: 1년 전 대출, 오늘 상환)
  useEffect(() => {
    const today = new Date();
    const yearAgo = new Date(today);
    yearAgo.setFullYear(today.getFullYear() - 1);
    setRepayDate(isoLocal(today));
    setLoanDate(isoLocal(yearAgo));
  }, []);

  const outcome = useMemo(() => {
    const rate = parseRate(rateText);
    if (Number.isNaN(rate)) return { error: "수수료율은 0.55처럼 소수점 셋째 자리까지 입력해 주세요.", r: null };
    try {
      const r = prepaymentFeeByDates({
        amount: amount * MAN,
        feeRateMilli: rate,
        loanDate,
        termYears,
        repayDate,
        exemptAmount: exempt * MAN,
      });
      return { error: null, r };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "입력값을 확인해 주세요.", r: null };
    }
  }, [amount, rateText, loanDate, termYears, repayDate, exempt]);

  const r = outcome.r;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-2">
        <Field label="중도상환할 금액" suffix="만원" type="text" inputMode="numeric" placeholder="0" value={fmt(amount)} onChange={(e) => setAmount(parseInt_(e.target.value, 999_999))} />
        <Field label="중도상환수수료율" suffix="%" type="text" inputMode="decimal" value={rateText} onChange={(e) => setRateText(e.target.value.replace(/[^0-9.]/g, ""))} hint="대출 약정서·은행 앱에서 확인. 2025년 이후 주담대 변동 0.5~0.6%대" />
        <Field label="대출 실행일" type="date" value={loanDate} onChange={(e) => setLoanDate(e.target.value)} />
        <Field label="대출 기간" suffix="년" type="text" inputMode="numeric" value={fmt(termYears)} onChange={(e) => setTermYears(parseInt_(e.target.value, 50))} />
        <Field label="상환 예정일" type="date" value={repayDate} onChange={(e) => setRepayDate(e.target.value)} />
        <Field label="면제 한도 (없으면 0)" suffix="만원" type="text" inputMode="numeric" placeholder="0" value={fmt(exempt)} onChange={(e) => setExempt(parseInt_(e.target.value, 999_999))} hint="예: 매년 최초 대출금의 10%까지 면제되는 상품" />
      </div>

      {outcome.error && <p role="alert" className="text-sm text-negative">{outcome.error}</p>}
      {r && (
        <section aria-live="polite" className="space-y-2 rounded-xl border-2 border-accent bg-accent-soft p-5">
          <p className="text-sm font-medium opacity-80">예상 중도상환수수료</p>
          <p className="tabular text-3xl font-bold text-accent">{won(r.fee)}</p>
          {r.remainingDays === 0 ? (
            <p className="text-sm">수수료가 붙는 기간({dot(r.freeFrom)}까지)이 지나 수수료가 없습니다.</p>
          ) : (
            <p className="tabular text-xs opacity-70">
              ({won(Math.max(0, amount * MAN - exempt * MAN))} × {rateText}% × 잔존 {r.remainingDays.toLocaleString("ko-KR")}일 ÷ {r.loanDays.toLocaleString("ko-KR")}일) · {dot(r.freeFrom)}부터 수수료 0원
            </p>
          )}
        </section>
      )}
    </div>
  );
}

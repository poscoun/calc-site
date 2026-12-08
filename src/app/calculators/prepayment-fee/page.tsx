import type { Metadata } from "next";
import { shareMeta } from "@/lib/site";
import Link from "next/link";
import { guidesFor } from "@/lib/guides";
import PrepaymentForm from "./PrepaymentForm";

export const metadata: Metadata = {
  ...shareMeta("prepayment-fee"),
  title: "중도상환수수료 계산기 (주담대·신용대출, 3년 면제 반영)",
  description: "상환 금액, 수수료율, 대출일과 상환일만 넣으면 대출 중도상환수수료를 잔존일수로 계산합니다. 3년이 지나 수수료가 없어지는 날과 연 10% 면제 한도도 반영합니다.",
};

export default function Page() {
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-accent">주택담보·신용·전세대출 공통</p>
        <h1 className="text-2xl font-bold sm:text-3xl">중도상환수수료 계산기</h1>
        <p className="opacity-80">대출을 미리 갚을 때 내는 수수료를 계산합니다. 입력값은 이 기기 밖으로 전송되지 않습니다.</p>
      </header>
      <PrepaymentForm />

      <section className="space-y-2">
        <h2 className="text-lg font-bold">더 알아보기</h2>
        <ul className="space-y-2 text-sm">
          {guidesFor("prepayment-fee").map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}/`} className="underline underline-offset-2">{g.title}</Link>
            </li>
          ))}
          <li>
            <Link href="/calculators/loan-interest/" className="underline underline-offset-2">대출 이자 계산기: 갚고 난 뒤 줄어드는 이자 비교</Link>
          </li>
        </ul>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="text-lg font-bold">계산 기준</h2>
        <ul className="list-disc space-y-1 pl-5 opacity-80">
          <li>수수료 = (상환 금액 − 면제 금액) × 수수료율 × 잔존일수 ÷ 대출기간 일수, 원 미만 버림 (KB국민은행 중도상환수수료 안내 기준).</li>
          <li>대출일부터 3년이 지나면 수수료가 없습니다. 대출 기간이 3년 이상이면 대출기간을 3년(1,095일)으로, 잔존일수는 상환일부터 대출일 + 3년이 되는 날까지로 봅니다. 3년 미만 대출은 만기까지 실제 일수로 계산합니다.</li>
          <li>수수료율은 2025년 1월 13일 이후 새 대출부터 실비 기준으로 낮아졌습니다. 그 전에 받은 대출은 약정서의 예전 요율이 적용됩니다.</li>
          <li>은행·상품마다 수수료율, 면제 한도, 일수 계산 방식이 다를 수 있으니 상환 전 은행에 최종 금액을 확인하세요.</li>
        </ul>
      </section>
    </article>
  );
}

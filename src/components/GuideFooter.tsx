import Link from "next/link";
import { calculators } from "@/lib/calculators";
import { guideSources } from "@/lib/guide-sources";
import { guides } from "@/lib/guides";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const dot = (d: string) => `${d.replaceAll("-", ". ")}.`;

export default function GuideFooter({ slug }: { slug: string }) {
  const self = guides.find((g) => g.slug === slug);
  const calc = calculators.find((c) => c.slug === self?.calculator);
  // 같은 계산기 주제의 글을 먼저, 모자라면 최신 글로 채운다
  const rest = guides.filter((g) => g.slug !== slug);
  const others = [
    ...rest.filter((g) => g.calculator === self?.calculator),
    ...rest.filter((g) => g.calculator !== self?.calculator),
  ].slice(0, 4);
  const sources = guideSources[slug] ?? [];
  const modified = self?.updated ?? self?.published;
  const jsonLd = self && {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: self.title,
    description: self.description,
    datePublished: self.published,
    dateModified: modified,
    mainEntityOfPage: `${SITE_URL}/guides/${slug}/`,
    author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/about/` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    citation: sources.map((s) => s.url),
  };
  return (
    <aside className="mt-12 space-y-6 border-t border-line pt-6">
      {calc && (
        <Link
          href={`/calculators/${calc.slug}/`}
          className="block rounded-xl border-2 border-accent bg-accent-soft p-4 font-semibold"
        >
          내 숫자로 바로 계산해 보기: {calc.title} →
        </Link>
      )}
      {sources.length > 0 && (
        <div>
          <p className="text-sm font-semibold">참고한 법령·자료</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {others.length > 0 && (
        <div>
          <p className="text-sm font-semibold">함께 읽으면 좋은 글</p>
          <ul className="mt-2 space-y-1 text-sm">
            {others.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}/`} className="underline underline-offset-2">{g.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs opacity-60">
        {self && (
          <>
            작성 <time dateTime={self.published}>{dot(self.published)}</time>
            {self.updated && self.updated !== self.published && (
              <> · 최종 수정 <time dateTime={self.updated}>{dot(self.updated)}</time></>
            )}
            {" · "}
          </>
        )}
        글의 금액은 본 사이트 계산기 코드로 다시 계산해 확인했고, 운영자가 법령과 대조해 검수했습니다. 개인 상황에 따라 실제 금액은 달라질 수 있습니다. 기준: 2026년 11월 현재 법령.{" "}
        <Link href="/about/#review" className="underline underline-offset-2">검수 방식</Link>
      </p>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </aside>
  );
}

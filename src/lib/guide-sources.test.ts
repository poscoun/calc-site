import { describe, expect, it } from "vitest";
import { guideSources, law } from "./guide-sources";
import { guides } from "./guides";

describe("guide sources", () => {
  it("모든 글에 참고 자료가 있고, 없는 글 키는 없음", () => {
    expect(Object.keys(guideSources).sort()).toEqual(guides.map((g) => g.slug).sort());
    for (const g of guides) expect(guideSources[g.slug].length, g.slug).toBeGreaterThan(0);
  });
  it("링크는 https, 같은 글 안에서 중복 없음", () => {
    for (const [slug, list] of Object.entries(guideSources)) {
      for (const s of list) expect(s.url, slug).toMatch(/^https:\/\//);
      expect(new Set(list.map((s) => s.url)).size, slug).toBe(list.length);
    }
  });
  it("법령 한글 주소는 띄어쓰기를 뺌", () => {
    expect(law("근로자퇴직급여 보장법", "제4조")).toEqual({
      label: "근로자퇴직급여 보장법 제4조",
      url: "https://www.law.go.kr/법령/근로자퇴직급여보장법/제4조",
    });
  });
  it("updated는 published 이후", () => {
    for (const g of guides) if (g.updated) expect(g.updated >= g.published, g.slug).toBe(true);
  });
});

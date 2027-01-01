import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import KidsParentPortal from "./KidsParentPortal";
import type { KidsParent } from "./access";

function mockParent(credits: number) {
  const capacity = { dailyRequests: 100, used: 0, personalRemaining: 100, sharedDailyRemaining: 100, sharedMonthlyRemaining: 100, starterPoolRemaining: 100 };
  const from = vi.fn((table: string) => {
    const query = {
      select: () => query,
      eq: () => query,
      maybeSingle: async () => ({
        data: { free_remaining: credits, paid_remaining: 0, review_required: false },
        error: null,
      }),
      then: (resolve: (result: { data: { lesson_id: string }[]; error: null }) => void) =>
        resolve({ data: table === "fountain_kids_unlocks" ? [{ lesson_id: "reading-1" }] : [], error: null }),
    };
    return query;
  });
  const rpc = vi.fn(async (functionName: string) => ({data: functionName === "fountain_global_capacity" ? capacity : true, error: null}));
  return { id: "fixture", admin: true, db: { from, rpc } } as unknown as KidsParent;
}

describe("Fountain Kids parent dashboard", () => {
  it("reuses the landing image without obscuring lesson access or parent information", async () => {
    const html = renderToStaticMarkup(await KidsParentPortal({user: mockParent(7), mode: "live"}));
    expect(html).toContain('/images/home/kids-reading-hero.jpg');
    expect(html).toContain("Little Steps, Big Futures.");
    expect(html).toContain("7 shared credits");
    expect(html).toContain("1 credit per new lesson.");
    expect(html).toContain("How lesson access works");
    expect(html).toContain("Children cannot make purchases");
    expect(html).toContain("/global/kids/play?lesson=reading-1");
    expect(html).toContain("Open / resume · no charge");
    expect(html).toContain("Unlock and begin · 1 credit");
    expect(html.match(/name="lesson"/g)).toHaveLength(59);
  });
  it("still highlights exhausted credits and permits free access to unlocked lessons", async () => {
    const html = renderToStaticMarkup(await KidsParentPortal({user: mockParent(0), mode: "live"}));
    expect(html).toContain("You’re out of learning credits");
    expect(html).toContain("Previously unlocked lessons remain available.");
    expect(html).toContain("/global/kids/play?lesson=reading-1");
  });
});

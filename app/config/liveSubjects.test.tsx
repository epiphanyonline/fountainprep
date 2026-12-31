import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LIVE_SUBJECTS, LIVE_LANGUAGES, isLiveSubject } from "./liveSubjects";
import LiveTutorCentre from "../global/LiveTutorCentre";
import { readFileSync } from "node:fs";

describe("live tutoring catalogue", () => {
  it("offers exactly the current five subjects and two live languages", () => {
    expect(LIVE_SUBJECTS).toEqual(["Maths", "English", "Physics", "Yoruba", "Igbo"]);
    expect(LIVE_LANGUAGES).toEqual(["Yoruba", "Igbo"]);
    for (const subject of LIVE_SUBJECTS) expect(isLiveSubject(subject.toLowerCase())).toBe(true);
    expect(isLiveSubject("Mathematics")).toBe(true);
    for (const subject of ["Science","Coding","Music","Hausa","French","Spanish",null,""]) {
      expect(isLiveSubject(subject)).toBe(false);
    }
  });
  it("renders only supported subjects in the public live tutor centre", () => {
    const html = renderToStaticMarkup(<LiveTutorCentre release />);
    for (const subject of LIVE_SUBJECTS) expect(html).toContain('href="/subjects?subject='+subject+'"');
    for (const subject of ["Science","Coding","Music","Hausa"]) expect(html).not.toContain('href="/subjects?subject='+subject+'"');
    expect(html).toContain('href="/start"');
    expect(html).toContain('href="/global?learn=academic"');
  });
  it("applies the allowlist to new bookings, not existing checkout and webhook processing", () => {
    const create = readFileSync(new URL("../api/bookings/create/route.ts", import.meta.url),"utf8");
    const checkout = readFileSync(new URL("../api/stripe/checkout-session/route.ts", import.meta.url),"utf8");
    const webhook = readFileSync(new URL("../api/stripe/webhook/route.ts", import.meta.url),"utf8");
    expect(create).toContain("isLiveSubject(subject.name)");
    expect(create).toContain("approvedAssignments");
    expect(checkout).not.toContain("isLiveSubject");
    expect(webhook).not.toContain("isLiveSubject");
  });
});

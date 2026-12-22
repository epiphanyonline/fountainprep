import { describe, expect, it } from "vitest";
import { academicModule, academicModules, STUDY_STAGES, STUDY_SUBJECTS } from "./academicFoundations";

describe("academic foundation pathways", () => {
  it("provides a unique worked lesson and gradable original practice for every stage and subject", () => {
    const ids = new Set<string>();
    for (const stage of STUDY_STAGES) for (const subject of STUDY_SUBJECTS) {
      const item = academicModule(stage, subject);
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.method.length).toBeGreaterThan(30);
      expect(item.example.length).toBeGreaterThan(15);
      for (const question of item.questions) {
        expect(question.options.filter(option => option.id === question.correctId)).toHaveLength(1);
        expect(question.options).toHaveLength(4);
        expect(question.explanation.length).toBeGreaterThan(10);
      }
    }
    expect(ids.size).toBe(12);
    const more=STUDY_STAGES.flatMap(stage=>STUDY_SUBJECTS.flatMap(subject=>academicModules(stage,subject)));
    expect(more).toHaveLength(24);
    expect(new Set(more.map(item=>item.id)).size).toBe(24);
    for(const item of more) for(const question of item.questions) expect(question.options.some(option=>option.id===question.correctId)).toBe(true);
  });
});

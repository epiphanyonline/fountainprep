import { describe, expect, it } from "vitest";
import { examModules, homeworkModule } from "./coursePractice";
import { EXAM_TRACKS } from "./learningContext";

describe("study course banks", () => {
  for (const track of EXAM_TRACKS) {
    it("has distinct questions and one valid keyed answer for " + track, () => {
      const modules = examModules(track);
      const bank = modules.flatMap(module => module.questions);
      expect(modules).toHaveLength(5);
      expect(bank).toHaveLength(15);
      expect(new Set(bank.map(question => question.id)).size).toBe(bank.length);
      for (const question of bank) {
        expect(question.options.filter(choice => choice.id === question.correctId)).toHaveLength(1);
        expect(question.explanation.trim()).not.toBe("");
      }
    });
  }

  it("offers targeted homework practice where an authored module exists", () => {
    expect(homeworkModule("mathematics")?.questions).toHaveLength(2);
    expect(homeworkModule("english")?.questions).toHaveLength(2);
    expect(homeworkModule("science")?.questions).toHaveLength(2);
    expect(homeworkModule("other")).toBeUndefined();
  });
});

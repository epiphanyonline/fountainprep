import {describe,it,expect} from "vitest";
import {professionalGraduationReadiness,type ProfessionalGraduationEvidence} from "./professionalGraduation";
const complete:ProfessionalGraduationEvidence={studentId:"synthetic",roleId:"finance-accounting",programmeVersion:"test-v1",requiredLessons:10,completedLessons:10,requiredAssessmentItems:20,passedAssessmentItems:20,projectReview:"passed",finalReview:"approved"};
describe("professional graduation",()=>{
 it("requires every condition",()=>expect(professionalGraduationReadiness(complete).ready).toBe(true));
 it("rejects missing evidence",()=>expect(professionalGraduationReadiness(null).ready).toBe(false));
 it("rejects incomplete or invalid requirements",()=>{
 for(const change of [{completedLessons:9},{requiredLessons:0,completedLessons:0},{passedAssessmentItems:19},{projectReview:"pending" as const},{finalReview:"rejected" as const},{roleId:"unknown"},{programmeVersion:""}])expect(professionalGraduationReadiness({...complete,...change}).ready).toBe(false);
 });
});

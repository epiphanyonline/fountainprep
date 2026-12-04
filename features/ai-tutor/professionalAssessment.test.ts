import {describe,it,expect} from "vitest";
import {assessmentQuestions,gradePractice} from "./unifiedAssessment";
import {buildLearningPlan} from "./unifiedLearningPlan";
import {emptyMemory} from "./unifiedLearnerMemory";
import {buildSnapshot} from "./unifiedMemoryPersistence";
const context={kind:"general",subject:"professional-education"} as const;
describe("professional education",()=>{
 it("has ten unique valid knowledge checks",()=>{
 const questions=assessmentQuestions(context);
 expect(questions).toHaveLength(10);
 expect(new Set(questions.map(q=>q.id)).size).toBe(10);
 for(const q of questions)expect(gradePractice(context,q.id,q.correctId)?.evidence.correct).toBe(true);
 });
 it("prioritises missed professional concepts and restores assessment evidence",()=>{
 const q=assessmentQuestions(context)[0];
 const result=gradePractice(context,q.id,q.options.find(o=>o.id!==q.correctId)!.id)!;
 const snapshot=buildSnapshot([{context_key:result.evidence.context,question_id:q.id,correct:false}],[]);
 expect(snapshot.evidence).toEqual([result.evidence]);
 const plan=buildLearningPlan(context,snapshot.evidence,emptyMemory(),new Date(0).toISOString());
 expect(plan[0].kind).toBe("review");
 expect(plan[0].topic).toBe("Budget variance analysis");
 });
});

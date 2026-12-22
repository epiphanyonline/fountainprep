import {describe,it,expect} from "vitest";
import {jambPaper,subjectBank} from "./mockBank";
import {expandedAcademic} from "./curriculum";
describe("original examination banks",()=>{
 it("produces full 180-question STEM UTME practice in required section counts",()=>{
  const paper=jambPaper();expect(paper).toHaveLength(180);
  for(const [subject,count] of [["english",60],["mathematics",40],["physics",40],["chemistry",40]] as const)expect(paper.filter(q=>q.section===subject)).toHaveLength(count);
  expect(new Set(paper.map(q=>q.id)).size).toBe(180);
  for(const q of paper){expect(new Set(q.options.map(o=>o.text)).size).toBe(4);expect(q.options.filter(o=>o.id===q.correctId)).toHaveLength(1);}
 });
 it("has structured coverage and valid response options at all three stages",()=>{
  for(const stage of ["primary","secondary","university"] as const)for(const subject of ["mathematics","english","physics"] as const){
   const modules=expandedAcademic(stage,subject);expect(modules.length).toBeGreaterThanOrEqual(9);
   expect(new Set(modules.map(m=>m.id)).size).toBe(modules.length);
   for(const m of modules)for(const q of m.questions){expect(new Set(q.options.map(o=>o.text)).size).toBe(4);expect(q.options.some(o=>o.id===q.correctId)).toBe(true);}
  }
  for(const subject of ["mathematics","english","physics","chemistry"] as const)expect(subjectBank(subject).length).toBeGreaterThanOrEqual(40);
 });
});

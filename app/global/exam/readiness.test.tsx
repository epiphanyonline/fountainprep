import {describe,it,expect,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
import {SCHOOL_SUBJECTS,JAMB_PRESETS,validElectives} from "./catalogue";
import {schoolBank,schoolModules,schoolWritten,jambCustomPaper,selectPaper} from "./schoolBank";
import {longIeltsReading,longIeltsListening,wordCount} from "./ieltsLongPaper";
import {ieltsWritingTasks,ieltsSpeakingTasks,IELTS_FORMS} from "./ieltsTasks";
import {questionScore,correctAnswer,displayedCorrect} from "./scoring";
import {validateUnifiedChat} from "@/features/ai-tutor/unifiedConversation";
import ExamPreparationCentre from "../ExamPreparationCentre";
import type {MockQuestion} from "../mockBank";
function verify(questions:MockQuestion[]){
 expect(new Set(questions.map(q=>q.id)).size).toBe(questions.length);
 for(const q of questions){
  expect(q.prompt.trim().length).toBeGreaterThan(4);
  expect(q.explanation?.trim().length).toBeGreaterThan(4);
  expect(q.options.filter(o=>o.id===q.correctId)).toHaveLength(1);
  expect(new Set(q.options.map(o=>o.text)).size).toBe(q.options.length);
  expect(correctAnswer(q,q.entryAnswers?q.entryAnswers[0]:q.correctId)).toBe(true);
  expect(correctAnswer(q,undefined)).toBe(false);
 }
}
describe("Exam centre audit",()=>{
 it("covers eleven distinct school subject banks with structurally valid original questions and theory tasks",()=>{
  let total=0,modules=0,theory=0,practical=0;
  for(const [s] of SCHOOL_SUBJECTS){const bank=schoolBank(s);expect(bank.length).toBeGreaterThanOrEqual(50);verify(bank);total+=bank.length;
   const content=schoolModules("waec",s);expect(content.length).toBeGreaterThanOrEqual(5);modules+=content.length;
   const written=schoolWritten(s,"theory"),labs=schoolWritten(s,"practical");expect(written.length).toBeGreaterThan(0);theory+=written.length;practical+=labs.length;
   for(let i=0;i<3;i++)verify(selectPaper(s,40,i));
   console.info("SCHOOL",s,bank.length,content.length,written.length,labs.length);
  }
  expect(total).toBeGreaterThanOrEqual(750);console.info("EXAM_TOTAL",total,modules,theory,practical);
 });
 it("builds 180-question UTME mocks from each supported combination and prevents duplicate electives",()=>{
  for(const p of JAMB_PRESETS)for(let f=0;f<3;f++){const paper=jambCustomPaper(p.subjects,f);expect(paper.length).toBe(180);verify(paper);expect(paper.filter(q=>q.section==="english")).toHaveLength(60);for(const s of p.subjects)expect(paper.filter(q=>q.section===s)).toHaveLength(40);}
  expect(jambCustomPaper(["physics","physics","chemistry"],0)).toEqual([]);expect(validElectives(["english","physics","chemistry"])).toBe(false);
 });
 it("offers distinct original 40-question IELTS reading and listening papers with typed answer scoring",()=>{
  for(const variant of ["academic","general"] as const){const p=longIeltsReading(variant);expect(p.questions).toHaveLength(40);expect(p.passages).toHaveLength(3);verify(p.questions);const words=p.passages.reduce((n,x)=>n+wordCount(x.text),0);console.info("IELTS_WORDS",variant,words);expect(words).toBeGreaterThanOrEqual(2150);expect(words).toBeLessThanOrEqual(variant==="academic"?2750:2375);expect(p.questions.filter(q=>q.entryAnswers).length).toBeGreaterThan(5);}
  const p=longIeltsListening();expect(p.questions).toHaveLength(40);expect(p.passages).toHaveLength(4);verify(p.questions);expect(p.questions.filter(q=>q.entryAnswers).length).toBeGreaterThan(5);
  const answers=Object.fromEntries(p.questions.map(q=>[q.id,q.entryAnswers?" "+q.entryAnswers[0].toUpperCase()+" ":q.correctId]));expect(questionScore(p.questions,answers)).toBe(40);expect(displayedCorrect(p.questions.find(q=>q.entryAnswers)!)).toBeTruthy();
 });
 it("contains twelve IELTS writing papers and six speaking rehearsals with distinct tasks",()=>{
  for(const variant of ["academic","general"] as const){const tasks=Array.from({length:IELTS_FORMS},(_,i)=>ieltsWritingTasks(variant,i));expect(tasks.every(t=>t.length===2)).toBe(true);expect(new Set(tasks.flat().map(t=>t.prompt)).size).toBe(12);}
  expect(new Set(Array.from({length:IELTS_FORMS},(_,i)=>ieltsSpeakingTasks(i)).flat().map(t=>t.prompt)).size).toBe(18);
 });
 it("validates explicit exam context only within the private pilot",()=>{
  const input={context:{kind:"general",subject:"biology"},mode:"practise",messages:[{role:"user",content:"Quiz me on cells"}],examContext:{board:"jamb",subject:"biology"}};
  expect(validateUnifiedChat(input,true)?.examContext).toEqual(input.examContext);
  expect(validateUnifiedChat({...input,examContext:{board:"jamb",subject:"reading"}},true)).toBeNull();
  expect(validateUnifiedChat({...input,examContext:{board:"ielts-academic",subject:"reading"}},true)).toBeNull();
  expect(validateUnifiedChat(input,false)?.examContext).toBeUndefined();
 });
 it("keeps the exam chooser, skill selection, practice and dedicated AI composer separate",()=>{
  const skills=renderToStaticMarkup(<ExamPreparationCentre initialBoard="ielts-academic"/>);
  for(const skill of ["Reading","Listening","Writing","Speaking"])expect(skills).toContain(skill);
  const coach=renderToStaticMarkup(<ExamPreparationCentre initialBoard="jamb" initialSubject="physics" initialView="coach" liveEnabled/>);
  expect(coach).toContain("AI exam tutor");expect(coach).toContain("Type or speak your exam question");expect(coach).not.toContain("Do not claim verified syllabus coverage");
  const practice=renderToStaticMarkup(<ExamPreparationCentre initialBoard="neco" initialSubject="biology" initialView="practice"/>);
  expect(practice).toContain("50 available");expect(practice).toContain("Start 10 questions");
 });
});

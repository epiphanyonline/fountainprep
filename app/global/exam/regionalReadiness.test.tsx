import {describe,it,expect,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
import {COUNTRIES,EXAMS,examsForCountry,examSubjects,isRegionalExam,validExamSubject,validCountry} from "./catalogue";
import {regionalExamBank,regionalExamModules,regionalPaper} from "./regionalBank";
import {validateUnifiedChat} from "@/features/ai-tutor/unifiedConversation";
import ExamPreparationCentre from "../ExamPreparationCentre";
import {questionScore} from "./scoring";
describe("International exam release",()=>{
 it("provides every qualification in the unfiltered view and the relevant national/international choices",()=>{
  expect(EXAMS).toHaveLength(15);
  expect(examsForCountry("all")).toHaveLength(15);
  expect(examsForCountry("international").map(e=>e.id).sort()).toEqual(["ielts-academic","ielts-general","igcse"]);
  const expected={gb:["gcse","a-level"],us:["sat","act"],au:["naplan"],ca:["osslt"],gh:["bece-ghana","waec"],ke:["kcse"],ng:["waec","jamb","neco"],za:["nsc"],gm:["waec"],lr:["waec"],sl:["waec"]};
  for(const [country] of COUNTRIES){
   if(country==="all"||country==="international")continue;
   const ids=examsForCountry(country).map(e=>e.id);
   expect(ids.sort()).toEqual([...expected[country],"igcse","ielts-academic","ielts-general"].sort());
  }
  expect(validCountry("xx")).toBe(false);
 });
 it("includes working original topic practice, timed forms and context across every advertised subject",()=>{
  const unique=new Set<string>();
  for(const {id} of EXAMS){
   if(!isRegionalExam(id))continue;
   for(const [subject] of examSubjects(id)){
    const bank=regionalExamBank(id,subject),modules=regionalExamModules(id,subject);
    expect(modules.length).toBeGreaterThanOrEqual(4);
    expect(bank.length).toBeGreaterThanOrEqual(45);
    expect(new Set(bank.map(q=>q.id)).size).toBe(bank.length);
    for(const q of bank){
     unique.add(q.id);
     expect(q.options.length).toBeGreaterThanOrEqual(3);
     expect(new Set(q.options.map(o=>o.text)).size,q.id).toBe(q.options.length);
     expect(q.options.filter(o=>o.id===q.correctId)).toHaveLength(1);
     expect(q.explanation?.length).toBeGreaterThan(4);
    }
    const forms=[0,1,2].map(f=>regionalPaper(id,subject,f));
    expect(new Set(forms.map(questions=>questions.map(q=>q.id).join(","))).size).toBe(3);
    for(const paper of forms){
     expect(paper.length).toBeGreaterThanOrEqual(12);
     expect(new Set(paper.map(q=>q.id)).size).toBe(paper.length);
     expect(questionScore(paper,Object.fromEntries(paper.map(q=>[q.id,q.correctId])))).toBe(paper.length);
    }
    const input={context:{kind:"general",subject},mode:"practise",messages:[{role:"user",content:"Help me practise"}],examContext:{board:id,subject}};
    expect(validateUnifiedChat(input,true)?.examContext).toEqual(input.examContext);
    console.info("REGIONAL",id,subject,modules.length,bank.length,forms[0].length);
   }
  }
  console.info("REGIONAL_UNIQUE_QUESTION_IDS",unique.size);
 });
 it("limits subjects to actual coverage and distinguishes advanced from younger curricula",()=>{
  expect(validExamSubject("sat","physics")).toBe(false);
  expect(validExamSubject("osslt","mathematics")).toBe(false);
  expect(regionalExamModules("a-level","mathematics").map(m=>m.id)).toContain("reg-integral");
  expect(regionalExamModules("naplan","mathematics").map(m=>m.id)).not.toContain("reg-integral");
  expect(regionalExamModules("nsc","mathematics").map(m=>m.id)).not.toContain("reg-integral");
 });
 it("renders compact country filter, exam subjects and selected-topic learning activities",()=>{
  const html=renderToStaticMarkup(<ExamPreparationCentre initialCountry="gb"/>);
  expect(html).toContain("Country or region");expect(html).toContain("GCSE");expect(html).toContain("A-level");expect(html).toContain("IELTS Academic");expect(html).not.toContain("JAMB UTME");expect(html).toContain("View all exams");
  const subject=renderToStaticMarkup(<ExamPreparationCentre initialBoard="sat"/>);
  expect(subject).toContain("Reading and Writing");expect(subject).not.toContain("Physics");
  const paper=renderToStaticMarkup(<ExamPreparationCentre initialBoard="naplan" initialSubject="mathematics" initialView="mock"/>);
  expect(paper).toContain("Start timed practice");expect(paper).toContain("not full or official board papers");
 });
});

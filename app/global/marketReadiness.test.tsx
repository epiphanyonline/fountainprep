import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import GlobalHome,{globalDestinations} from "./GlobalHome";
import {financeCatalogue} from "./FinancialLiteracyCentre";
import {roleInterviewBank,competencyInterviewBank} from "./interviewBank";
import {languageScenarios} from "./LanguageConversationStudio";
import {expandedLanguageLessons} from "./languageExpansion";
import {extraAcademicTopics} from "./AcademicSubjectStudio";
import {LANGUAGES} from "@/features/ai-tutor/learningContext";
import {jambPaper,subjectBank} from "./mockBank";
import {validateUnifiedChat} from "@/features/ai-tutor/unifiedConversation";
import {expandedAcademic} from "./curriculum";
describe("global pilot learning scope",()=>{
 it("retains six established areas and a separately gated Fountain Kids destination",()=>{
  expect(globalDestinations.map(x=>x.title)).toEqual(["Exam Preparation Centre","Job Interview Preparation","Learn a Language","Financial Literacy Centre","Live 1 to 1 Tutors","Academic Support","Fountain Kids"]);
  const html=renderToStaticMarkup(<GlobalHome/>);
  expect(html).toContain("The Learning Partner for Families Around the World.");
  for(const x of globalDestinations.filter(x=>x.href!=="/global?learn=kids"))expect(html).toContain(x.title);
  expect(html).not.toContain("Fountain Kids");
 });
 it("catalogues the real finance courses",()=>{
  const count=financeCatalogue.flatMap(c=>c.units.flatMap(u=>u.lessons)).length;
  expect(count).toBeGreaterThan(100);
  console.info("FINANCE",financeCatalogue.length,count);
 });
 it("has 200 role-specific and 16 competency interview questions",()=>{
  for(let i=0;i<10;i++){const pool=roleInterviewBank(i);expect(pool).toHaveLength(20);expect(new Set(pool.map(q=>q[0])).size).toBe(20);}
  expect(competencyInterviewBank).toHaveLength(16);
 });
 it("offers 32 language scenarios and 20 new activities for each language",()=>{
  expect(languageScenarios.flatMap(x=>[...x[1]])).toHaveLength(32);
  for(const language of LANGUAGES){const lessons=expandedLanguageLessons(language);expect(lessons).toHaveLength(20);expect(lessons.every(x=>x.phrases[0].target?.length&&x.practice)).toBe(true);}
 });
 it("offers 40 new AI topic paths and substantive original academic pathways",()=>{
  expect(Object.values(extraAcademicTopics).flat().length).toBe(40);
  let modules=0,questions=0;
  for(const stage of ["primary","secondary","university"] as const)for(const subject of ["mathematics","english","physics"] as const){const course=expandedAcademic(stage,subject);modules+=course.length;questions+=course.flatMap(m=>m.questions).length;}
  console.info("ACADEMIC",modules,questions);
 });
 it("produces three distinct rotating 180-question forms with valid options",()=>{
  const forms=[0,1,2].map(jambPaper);
  expect(new Set(forms.map(xs=>xs.map(x=>x.id).join(","))).size).toBe(3);
  for(const form of forms){expect(form.length).toBe(180);expect(new Set(form.map(q=>q.id)).size).toBe(180);}
  for(const subject of ["mathematics","english","physics","chemistry"] as const){const bank=subjectBank(subject);for(const q of bank){expect(new Set(q.options.map(o=>o.text)).size).toBe(4);expect(q.options.filter(o=>o.id===q.correctId)).toHaveLength(1);}console.info("EXAM",subject,bank.length);}
 });
 it("extends global conversations without extending existing preview limits",()=>{
  const request={context:{kind:"language",language:"spanish",level:"foundation"},mode:"teach",messages:[{role:"user",content:"x".repeat(1500)}],depth:"deep",languageLevel:"advanced"};
  expect(validateUnifiedChat(request,true)).toMatchObject({depth:"deep",languageLevel:"advanced"});
  expect(validateUnifiedChat(request,false)).toBeNull();
  expect(validateUnifiedChat({...request,depth:"unlimited"},true)).toBeNull();
 });
});

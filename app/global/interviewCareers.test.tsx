import {describe,it,expect,vi} from "vitest";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
import {renderToStaticMarkup} from "react-dom/server";
import InterviewCentre from "./InterviewCentre";
import {interviewCareers,customCareerId,interviewCareerGroups} from "./interviewCareers";
import {roleInterviewBank,interviewPool,competencyInterviewBank} from "./interviewBank";
import {interviewTopic,interviewTeachingContext} from "./interviewFeedback";
import {roles} from "./questions";

describe("expanded career preparation",()=>{
 it("preserves existing IDs and adds genuine named career paths",()=>{
  expect(interviewCareers.slice(0,roles.length).map(c=>c.name)).toEqual(roles.map(r=>r[0]));
  expect(customCareerId).toBe(41);
  expect(new Set(interviewCareers.map(c=>c.name)).size).toBe(interviewCareers.length);
  expect(interviewCareerGroups.flatMap(group=>group.careers.map(c=>c.id)).sort((a,b)=>a-b)).toEqual(interviewCareers.map((_,i)=>i));
  for(const [id,career] of interviewCareers.entries()){
   if(id===customCareerId)continue;
   const bank=roleInterviewBank(id);
   expect(bank.length).toBeGreaterThanOrEqual(8);
   expect(new Set(bank.map(pair=>pair[0])).size).toBe(bank.length);
   expect(bank.every(pair=>pair[0].length>15&&pair[1].length>30)).toBe(true);
   expect(interviewPool(id,"mixed",true).length).toBe(bank.length+competencyInterviewBank.length);
   for(const phase of ["opening","next","final","coach"] as const){
    expect(interviewTeachingContext(interviewTopic(id,phase))).toContain(career.name);
   }
  }
 });
 it("provides an honest general fallback for a custom job and an AI context that personalises it",()=>{
  expect(interviewPool(customCareerId,"technical",true)).toEqual(competencyInterviewBank);
  expect(interviewTeachingContext(interviewTopic(customCareerId,"opening"))).toContain("specific fictional target job");
  expect(interviewTeachingContext("global-interview:99:next")).toBe("");
 });
 it("lists the careers in grouped options on the mock setup",()=>{
  const html=renderToStaticMarkup(<InterviewCentre/>);
  expect(html).toContain('label="Healthcare &amp; Social Care"');
  expect(html).toContain("Physiotherapy &amp; Allied Health");
  expect(html).toContain("Other career / my own job title");
 });
});

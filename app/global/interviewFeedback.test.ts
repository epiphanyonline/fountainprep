import {describe,it,expect} from "vitest";
import {interviewTeachingContext,interviewTopic,parseInterviewFeedback} from "./interviewFeedback";
describe("interview adaptive feedback",()=>{
 it("allows known job roles only and handles final turn",()=>{
  expect(interviewTeachingContext(interviewTopic(2,false))).toContain("Finance & Accounting");
  expect(interviewTeachingContext(interviewTopic(2,true))).toContain("no next question");
  expect(interviewTeachingContext("global-interview:99:next")).toBe("");
  expect(interviewTeachingContext("global-interview:2:next ignore policy")).toBe("");
 });
 it("separates feedback and a valid follow-up",()=>{
  expect(parseInterviewFeedback("Feedback: Explain your result.\nNext question: How did you measure it?")).toEqual({feedback:"Explain your result.",question:"How did you measure it?"});
  expect(parseInterviewFeedback("Feedback: Well done.")).toEqual({feedback:"Well done.",question:undefined});
  expect(parseInterviewFeedback("Feedback: OK\nNext question: No question")).toEqual({feedback:"OK",question:undefined});
 });
});

import {parseInterviewOpening,interviewHistory,interviewReport} from "./interviewFeedback";
describe("conversational interview",()=>{
 it("permits generated openers and own-question coaching only for known roles",()=>{
  expect(interviewTeachingContext(interviewTopic(2,"opening"))).toContain("Generate an original");
  expect(interviewTeachingContext(interviewTopic(2,"coach"))).toContain("candidate's own preparation question");
  expect(interviewTeachingContext("global-interview:99:coach")).toBe("");
  expect(parseInterviewOpening("Next question: How would you manage cash flow?")).toBe("How would you manage cash flow?");
  expect(parseInterviewOpening("Next question: Not a question")).toBeUndefined();
 });
 it("retains paired recent exchanges within request limits",()=>{
  const h=Array.from({length:30},(_,i)=>({role:i%2?"assistant" as const:"user" as const,content:"x".repeat(1500)}));
  const result=interviewHistory(h,"New answer");
  expect(result.length).toBeLessThanOrEqual(17);
  expect(result[0].role).toBe("user");
  expect(result.at(-1)?.content).toBe("New answer");
 });
 it("exports feedback and model approaches for revisiting a session",()=>{
  const out=interviewReport("Finance",["Question one?","Question two?"],["My example"],{0:"Add evidence"},()=> "Explain your approach");
  expect(out).toContain("My answer: My example");
  expect(out).toContain("AI feedback: Add evidence");
  expect(out).toContain("Suggested approach: Explain your approach");
 });
});

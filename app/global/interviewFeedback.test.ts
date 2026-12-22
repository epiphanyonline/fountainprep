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

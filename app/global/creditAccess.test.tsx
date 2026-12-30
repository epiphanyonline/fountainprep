import {describe,it,expect,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import type {ReactNode} from "react";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
import {creditBlock,creditNotice,parseCreditSnapshot,type CreditState} from "./creditAccess";
import {CreditContext,CreditGateNotice,CreditBalanceLink} from "./CreditAccessProvider";
import PrivateTopicChat from "./PrivateTopicChat";
import MockTaskFeedback from "./MockTaskFeedback";
import InterviewCentre from "./InterviewCentre";
const wallet=(remaining:number,usable=remaining,requests=20,purchasesEnabled=true,reviewRequired=false):CreditState=>{
 const credit=parseCreditSnapshot({source:"wallet",remaining:requests,trialCredits:{remaining,usable,purchasesEnabled,reviewRequired}});
 if(!credit)throw new Error("Invalid fixture");
 return {status:"ready",credit};
};
function render(state:CreditState,children:ReactNode){return renderToStaticMarkup(<CreditContext.Provider value={{state,refresh:async()=>{}}}>{children}</CreditContext.Provider>);}
const chat=<PrivateTopicChat title="Practice" context={{kind:"general",subject:"english"}} suggestions={[]} initialQuestion="Teach me" liveEnabled startQuestion="Start practising"/>;
describe("shared AI credit access",()=>{
 it("blocks zero credit immediately and links to the existing credit shop",()=>{
  const state=wallet(0);
  expect(creditBlock(state,1)).toBe("balance");
  const html=render(state,<><CreditBalanceLink/>{chat}</>);
  expect(html).toContain("You’re out of AI credits");
  expect(html).toContain("Buy more credits");
  expect(html).toContain("0 credits · Buy more");
  expect(html).toContain('href="/global?learn=credits"');
  expect(html).toContain('target="_blank"');
  expect(html).toMatch(/<button type="submit" disabled=""[^>]*>Send/);
  expect(html).toMatch(/<button type="button" disabled=""[^>]*>Start conversation/);
  expect(html).toContain("Teach me");
 });
 it("enables the next message after a top-up and leaves free practice separate",()=>{
  const html=render(wallet(40),chat);
  expect(html).not.toContain("You’re out of AI credits");
  expect(html).not.toMatch(/<button type="submit" disabled=""[^>]*>Send/);
  expect(creditBlock(wallet(40),1)).toBeNull();
  const guided=render(wallet(0),<InterviewCentre liveEnabled/>);
  expect(guided).toContain("guided practice is free");
  expect(guided).toMatch(/<button disabled=""[^>]*>Start interview/);
 });
 it("permits one-credit replies but blocks two-credit feedback with the last credit",()=>{
  const state=wallet(1);
  expect(creditBlock(state,1)).toBeNull();
  expect(creditBlock(state,2)).toBe("balance");
  const html=render(state,<MockTaskFeedback board="jamb" subject="english" skill="writing" prompt="Write a note" answer="My answer"/>);
  expect(html).toContain("This feature requires 2 credits");
  expect(html).toContain("Buy more credits");
  expect(html).toMatch(/<button disabled=""[^>]*>Get detailed AI feedback/);
 });
 it("distinguishes personal and shared limits from an empty wallet and never promotes purchases during those limits",()=>{
  const capacity=wallet(10,0,0,false);
  expect(creditBlock(capacity,1)).toBe("capacity");
  expect(render(capacity,<CreditGateNotice/>)).toContain("AI usage limit reached");
  expect(render(capacity,<CreditGateNotice/>)).not.toContain("Buy more credits");
  expect(creditNotice(wallet(0,0,0,true),1)?.description).toContain("wait for capacity to reset");
  expect(creditBlock(wallet(10,0,20,true),1)).toBe("capacity");
 });
 it("does not offer top-ups for held wallets, disabled purchases or the private pilot",()=>{
  expect(creditNotice(wallet(0,0,20,false),1)?.action).toBe("refresh");
  const hold=wallet(40,40,20,true,true);
  expect(creditBlock(hold,1)).toBe("review");
  expect(render(hold,<CreditGateNotice/>)).toContain("Contact support");
  const pilot=parseCreditSnapshot({source:"pilot",remaining:10,trialCredits:{remaining:0}});
  expect(pilot&&creditNotice({status:"ready",credit:pilot},1)?.action).toBe("none");
 });
 it("rejects missing or malformed balances, and leaves unrelated routes unchanged",()=>{
  expect(parseCreditSnapshot({source:"wallet",remaining:20,trialCredits:{remaining:0}})).toBeNull();
  expect(creditBlock({status:"loading"},1)).toBe("loading");
  expect(creditBlock({status:"unavailable"},1)).toBe("unavailable");
  expect(render({status:"unavailable"},<CreditGateNotice/>)).toContain("Refresh balance");
  expect(creditBlock(null,1)).toBeNull();
 });
});

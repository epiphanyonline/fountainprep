import {describe,expect,it,vi} from "vitest";
import {existsSync} from "node:fs";
import {renderToStaticMarkup} from "react-dom/server";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
vi.mock("next/navigation",()=>({useRouter:()=>({refresh(){}})}));
import {lessonBank,findReferenceCandidate} from "./languageLessonBank";
import {referenceCandidate,referencePreparationEnabled,trialBalanceAllowed,isReferenceMp3} from "./spitchReference";
import LanguageCourse from "@/features/ai-tutor/LanguageCourse";

describe("private reference recordings",()=>{
 const bank=lessonBank();
 it("retains every shipped recording and slow variant",()=>{
  const phrases=bank.yoruba.flatMap(l=>l.phrases).filter(p=>p.nativeAudioUrl);
  expect(phrases).toHaveLength(5);
  for(const p of phrases){expect(existsSync("public"+p.nativeAudioUrl)).toBe(true);expect(p.slowAudioUrl).toBeTruthy();expect(existsSync("public"+p.slowAudioUrl)).toBe(true);}
  for(const lessons of Object.values(bank))for(const lesson of lessons)for(const p of lesson.phrases)if(p.nativeAudioUrl)expect(existsSync("public"+p.nativeAudioUrl)).toBe(true);
 });
 it("maps the exact market phrase to a stable candidate, not a missing audio path",()=>{
  const phrase=bank.yoruba.flatMap(l=>l.phrases).find(p=>p.target==="Níbo ni ọjà wà?")!;
  expect(phrase.nativeAudioUrl).toBeUndefined();
  const id=phrase.referenceId!;
  expect(findReferenceCandidate(id)).toMatchObject({code:"yo",voice:"sade",text:phrase.target});
  expect(findReferenceCandidate("0".repeat(64))).toBeUndefined();
  expect(referenceCandidate("yoruba",phrase.target.normalize("NFD"))?.id).toBe(id);
  expect(referenceCandidate("yoruba","Nibo ni oja wa?")?.id).not.toBe(id);
  const ready=lessonBank(new Set([id])).yoruba.flatMap(l=>l.phrases).find(p=>p.target===phrase.target);
  expect(ready?.nativeAudioUrl).toBe("/global/api/reference-audio?id="+id);
 });
 it("renders the same actual MP3 in lesson and the pronunciation lab",()=>{
  const lesson=bank.yoruba.find(l=>l.phrases.some(p=>p.nativeAudioUrl))!;
  const context={kind:"language",language:"yoruba",level:"foundation"} as const;
  const html=renderToStaticMarkup(<LanguageCourse globalPilot lessons={[lesson]} language="Yoruba" context={context} disabled={false} onPractice={()=>{}} liveEnabled={false}/>);
  expect(html.match(new RegExp('src="'+lesson.phrases[0].nativeAudioUrl+'"','g'))).toHaveLength(2);
  expect(html).toContain("Listen to reference");
  expect(html).not.toContain("offline voice");
  expect(html.match(/Use slow recording/g)).toHaveLength(2);
 });
 it("requires production and explicit trial enablement; rejects ambiguous or replenished balances",()=>{
  expect(referencePreparationEnabled({SPITCH_API_KEY:"placeholder",VERCEL_ENV:"production"})).toBe(false);
  expect(referencePreparationEnabled({SPITCH_API_KEY:"placeholder",VERCEL_ENV:"preview",FOUNTAIN_GLOBAL_SPITCH_TRIAL_ENABLED:"true"})).toBe(false);
  expect(referencePreparationEnabled({SPITCH_API_KEY:"placeholder",VERCEL_ENV:"production",FOUNTAIN_GLOBAL_SPITCH_TRIAL_ENABLED:"true"})).toBe(true);
  for(const balance of [{amount:"1.01",currency:"USD"},{amount:"0.02",currency:"USD"},{amount:1,currency:"NGN"},{amount:" ",currency:"USD"},null])expect(trialBalanceAllowed(balance)).toBe(false);
  expect(trialBalanceAllowed({amount:"1.00",currency:"USD"})).toBe(true);
  expect(trialBalanceAllowed({amount:0.03,currency:"USD"})).toBe(true);
  expect(isReferenceMp3(new Uint8Array(128))).toBe(false);
  expect(referenceCandidate("french","Bonjour")).toBeUndefined();
 });
});

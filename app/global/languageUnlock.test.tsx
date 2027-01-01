import {describe,it,expect,vi,beforeEach} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {lessonBank} from "./languageLessonBank";
import {FREE_LANGUAGE_LESSONS,languageEntitlementKey,protectedLanguageBank} from "./languageEntitlements";
import GuidedLanguageJourney from "./GuidedLanguageJourney";
import {POST} from "./api/language-unlock/route";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
vi.mock("next/navigation",()=>({useRouter:()=>({refresh(){}})}));
vi.mock("@/features/ai-tutor/globalPolicy",()=>({globalPortalEnabled:()=>true,globalPortalLiveEnabled:()=>true,globalWalletMode:()=>"live",safeGlobalOrigin:()=>true}));
const mocked=vi.hoisted(()=>({ready:[] as {id:string}[],existing:null as null|{lesson_id:string},rpc:vi.fn()}));
vi.mock("./access",()=>({
 globalReply:(status:number,body:object)=>Response.json(body,{status}),
 globalApiUser:async()=>({id:"learner",db:{from:(table:string)=>{
  const chain={select:()=>chain,eq:()=>chain,limit:async()=>({data:mocked.ready,error:null}),maybeSingle:async()=>({data:mocked.existing,error:null})};
  if(table==="fountain_global_reference_audio"||table==="fountain_language_unlocks")return chain;
  throw Error("Unexpected table");
 },rpc:mocked.rpc}})
}));
const bank=lessonBank();
const request=(language:string,lessonId:string,confirmed=true)=>new Request("https://www.fountainprep.com/global/api/language-unlock",{method:"POST",body:JSON.stringify({language,lessonId,confirmed})});
describe("language lesson access",()=>{
 it("leaves five free lessons in every language, redacts all 180 premium lesson payloads",()=>{
  const protectedBank=protectedLanguageBank(bank,new Set());
  for(const [lang,lessons] of Object.entries(protectedBank)){
   expect(lessons.filter(l=>l.access==="free")).toHaveLength(FREE_LANGUAGE_LESSONS);
   expect(lessons.slice(5).every(l=>l.phrases.length===0&&!l.practice&&!l.objective)).toBe(true);
   expect(lessons.map(l=>l.id)).toEqual(bank[lang].map(l=>l.id));
  }
 });
 it("only offers paid unlock for a complete recording and restores the content for an entitlement",()=>{
  const lesson=bank.yoruba[5];const ready=lessonBank(new Set(lesson.phrases.map(p=>p.referenceId!).filter(Boolean)));
  const locked=protectedLanguageBank(ready,new Set()).yoruba[5];
  expect(locked.access).toBe("locked");expect(locked.phrases).toHaveLength(0);
  const unlocked=protectedLanguageBank(ready,new Set([languageEntitlementKey("yoruba",lesson.id)])).yoruba[5];
  expect(unlocked.access).toBe("unlocked");expect(unlocked.phrases).toEqual(ready.yoruba[5].phrases);
  expect(protectedLanguageBank(ready,new Set([languageEntitlementKey("hausa",lesson.id)])).yoruba[5].access).toBe("locked");
 });
 it("shows an audio-pending notice without any unlock action",()=>{
  const lesson=protectedLanguageBank(bank,new Set()).spanish[5];
  const html=renderToStaticMarkup(<GuidedLanguageJourney language="Spanish" lessons={[lesson]} context={{kind:"language",language:"spanish",level:"foundation"}} unlockEnabled/>);
  expect(html).toContain("Voice recording coming soon");expect(html).not.toContain("Grown-up: unlock");expect(html).not.toContain("Listen and repeat");
 });
 it("shows a grown-up unlock action but no phrase content for a recorded paid lesson",()=>{
  const lesson=bank.yoruba[5];const ready=lessonBank(new Set(lesson.phrases.map(p=>p.referenceId!).filter(Boolean)));
  const locked=protectedLanguageBank(ready,new Set()).yoruba[5];
  const html=renderToStaticMarkup(<GuidedLanguageJourney language="Yoruba" lessons={[locked]} context={{kind:"language",language:"yoruba",level:"foundation"}} unlockEnabled/>);
  expect(html).toContain("Grown-up: unlock · 1 credit");expect(html).not.toContain("Listen and repeat");
 });
});
describe("language unlock endpoint",()=>{
 beforeEach(()=>{mocked.ready=[];mocked.existing=null;mocked.rpc.mockReset().mockResolvedValue({data:"unlocked",error:null});});
 it("never charges a first-five lesson",async()=>{const r=await POST(request("spanish",bank.spanish[4].id));expect(r.status).toBe(200);expect(await r.json()).toEqual({status:"free"});expect(mocked.rpc).not.toHaveBeenCalled();});
 it("does not charge if audio is missing",async()=>{const r=await POST(request("spanish",bank.spanish[5].id));expect(r.status).toBe(409);expect(mocked.rpc).not.toHaveBeenCalled();});
 it("requires confirmation and a valid lesson",async()=>{expect((await POST(request("spanish",bank.spanish[5].id,false))).status).toBe(400);expect((await POST(request("spanish","unknown"))).status).toBe(404);expect(mocked.rpc).not.toHaveBeenCalled();});
 it("uses the atomic wallet RPC once for a ready lesson",async()=>{const l=bank.yoruba[5];mocked.ready=l.phrases.filter(p=>p.referenceId).map(p=>({id:p.referenceId!}));const r=await POST(request("yoruba",l.id));expect(r.status).toBe(200);expect(mocked.rpc).toHaveBeenCalledTimes(1);expect(mocked.rpc).toHaveBeenCalledWith("fountain_language_unlock_lesson",expect.objectContaining({p_language:"yoruba",p_lesson_id:l.id,p_user_id:"learner",p_environment:"live"}));});
 it("returns previous entitlement without debit even when audio is offline",async()=>{const l=bank.yoruba[5];mocked.existing={lesson_id:l.id};const r=await POST(request("yoruba",l.id));expect(await r.json()).toEqual({status:"already_unlocked"});expect(mocked.rpc).not.toHaveBeenCalled();});
 it("reports insufficient credits without an entitlement",async()=>{const l=bank.yoruba[5];mocked.ready=l.phrases.filter(p=>p.referenceId).map(p=>({id:p.referenceId!}));mocked.rpc.mockResolvedValue({data:"unavailable",error:null});expect((await POST(request("yoruba",l.id))).status).toBe(402);});
});

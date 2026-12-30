import {afterEach,describe,expect,it,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
import ExamPreparationCentre from "./ExamPreparationCentre";
import FinanceQuestionPage from "./FinanceQuestionPage";
import PrivateTopicChat from "./PrivateTopicChat";
import DeviceReadAloud from "@/features/ai-tutor/DeviceReadAloud";
import {onVoiceFocus,takeVoiceFocus,approveBrowserVoice} from "@/features/ai-tutor/voiceInteraction";
afterEach(()=>vi.unstubAllGlobals());
describe("Consistent voice experience",()=>{
 it("puts Speak and a question composer into finance, exam and conversation",()=>{
  const exam=renderToStaticMarkup(<ExamPreparationCentre initialBoard="gcse" initialSubject="mathematics" initialView="coach" liveEnabled/>);
  const finance=renderToStaticMarkup(<FinanceQuestionPage liveEnabled/>);
  const chat=renderToStaticMarkup(<PrivateTopicChat title="Spanish conversation" context={{kind:"general",subject:"english"}} suggestions={[]} liveEnabled/>);
  for(const html of [exam,finance,chat]){expect(html).toContain("Speak using microphone");expect(html).toContain("Send");expect(html).not.toMatch(/\bAYO\b/i);}
 });
 it("makes audio playback a single labeled action",()=>{
  const html=renderToStaticMarkup(<DeviceReadAloud text="Example answer" context={{kind:"general",subject:"english"}} allowBrowserVoice/>);
  expect(html).toContain("Listen");expect(html).not.toContain("Use browser voice");
 });
 it("stops other audio or microphone owners, not the caller",()=>{
  vi.stubGlobal("window",new EventTarget());
  const a={},b={},stopA=vi.fn(),stopB=vi.fn();
  const offA=onVoiceFocus(a,stopA),offB=onVoiceFocus(b,stopB);
  takeVoiceFocus(a);expect(stopA).not.toHaveBeenCalled();expect(stopB).toHaveBeenCalledTimes(1);
  offB();takeVoiceFocus(a);expect(stopB).toHaveBeenCalledTimes(1);offA();
 });
 it("asks permission before online browser speech and reuses approval",()=>{
  const confirm=vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
  vi.stubGlobal("window",{confirm});
  expect(approveBrowserVoice()).toBe(false);
  expect(approveBrowserVoice()).toBe(true);
  expect(approveBrowserVoice()).toBe(true);
  expect(confirm).toHaveBeenCalledTimes(2);
 });
});

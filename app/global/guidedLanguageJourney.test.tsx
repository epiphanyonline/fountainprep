import {describe,it,expect,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
vi.mock("next/navigation",()=>({useRouter:()=>({refresh(){}})}));
import GlobalLanguageCentre from "./GlobalLanguageCentre";
import GuidedLanguageJourney,{meaningChoices} from "./GuidedLanguageJourney";
import {lessonBank} from "./languageLessonBank";
import {LANGUAGES,LANGUAGE_LABELS} from "@/features/ai-tutor/learningContext";
describe("guided language journey",()=>{
 const bank=lessonBank();
 it("starts all six languages in an accessible guided lesson without microphone or AI conversation",()=>{
  for(const language of LANGUAGES){
   const html=renderToStaticMarkup(<GlobalLanguageCentre language={language} lessons={bank} liveEnabled/>);
   expect(html).toContain("Listen and repeat");
   expect(html).toContain("Now say it out loud");
   expect(html).toContain("Adult AI practice");
   expect(html).not.toContain("Speak using microphone");
   expect(html).not.toContain("Record (up to 15 seconds)");
   expect(html).not.toContain("Send audio for AI");
  }
 });
 it("keeps each authored answer among nonduplicated options for every phrase",()=>{
  for(const language of LANGUAGES)bank[language].forEach((lesson,i)=>lesson.phrases.forEach((phrase,j)=>{
   const options=meaningChoices(bank[language],i,j);
   expect(options).toContain(phrase.source.trim());
   expect(new Set(options).size).toBe(options.length);
   expect(options.length).toBeGreaterThan(1);
  }));
 });
 it("shows existing Yoruba recording and one large listen action",()=>{
  const lesson=bank.yoruba.find(l=>l.phrases[0]?.nativeAudioUrl)!;
  const html=renderToStaticMarkup(<GuidedLanguageJourney language={LANGUAGE_LABELS.yoruba} lessons={[lesson]} context={{kind:"language",language:"yoruba",level:"foundation"}}/>);
  expect(html).toContain(lesson.phrases[0].nativeAudioUrl);
  expect(html).not.toContain("No lesson recording yet");
  expect(html).toContain("Slow");
 });
 it("honestly identifies lessons without recordings",()=>{
   const lesson=bank.igbo.find(l=>!l.phrases[0]?.nativeAudioUrl)!;
   const html=renderToStaticMarkup(<GuidedLanguageJourney language={LANGUAGE_LABELS.igbo} lessons={[lesson]} context={{kind:"language",language:"igbo",level:"foundation"}}/>);
   expect(html).toContain("No lesson recording yet");
   expect(html).toContain("matching device voice");
 });
});

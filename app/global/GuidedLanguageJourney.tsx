"use client";

import {useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {supabase} from "@/app/lib/supabase";
import {useCreditGate,CreditGateNotice} from "./CreditAccessProvider";
import {BookOpen,CheckCircle2,ChevronLeft,ChevronRight,Lightbulb,MessageCircle,Star,Lock,Headphones} from "lucide-react";
import type {LanguageLesson} from "@/features/ai-tutor/LanguageCourse";
import type {LearningContext} from "@/features/ai-tutor/learningContext";
import {useDeviceProgress} from "@/features/ai-tutor/useDeviceProgress";
import DeviceProgressControls from "@/features/ai-tutor/DeviceProgressControls";
import ReferenceAudio from "./ReferenceAudio";

export function meaningChoices(lessons:LanguageLesson[], lessonIndex:number, phraseIndex:number) {
 const phrase=lessons[lessonIndex]?.phrases[phraseIndex];
 if(!phrase)return [];
 const meanings=[...new Set(lessons.flatMap(l=>l.phrases.map(p=>p.source.trim())).filter(Boolean))];
 const answer=phrase.source.trim();
 const distractors=meanings.filter(m=>m.toLocaleLowerCase()!==answer.toLocaleLowerCase());
 const offset=(lessonIndex*3+phraseIndex)%Math.max(1,distractors.length);
 const options=[...distractors.slice(offset),...distractors.slice(0,offset)].slice(0,2);
 options.splice((lessonIndex+phraseIndex)%(options.length+1),0,answer);
 return options;
}

export default function GuidedLanguageJourney({language,lessons,context,speechPreparationEnabled=false,unlockEnabled=false}:{language:string;lessons:LanguageLesson[];context:LearningContext;speechPreparationEnabled?:boolean;unlockEnabled?:boolean}){
 const router=useRouter(),credit=useCreditGate(1);
 const [unlockBusy,setUnlockBusy]=useState(false),[unlockMessage,setUnlockMessage]=useState("");
 const busyRef=useRef(false);
 const history=useDeviceProgress("language:"+language.toLowerCase(),lessons.map(l=>l.id));
 const [index,setIndex]=useState(0);
 const [phraseIndex,setPhraseIndex]=useState(0);
 const [stage,setStage]=useState<"learn"|"quiz"|"done">("learn");
 const [correct,setCorrect]=useState(false);
 const [picked,setPicked]=useState("");
 const [passed,setPassed]=useState<number[]>([]);
 const lesson=lessons[index],phrase=lesson?.phrases[phraseIndex];
 const completed=lessons.filter(l=>{const r=history.progress.results[l.id];return r&&r.total>0&&r.correct===r.total;}).length;
 const units=[...new Map(lessons.map(l=>[l.unitId,l.unit])).entries()];
 function openLesson(i:number){if(busyRef.current)return;setUnlockMessage("");setIndex(i);setPhraseIndex(0);setStage("learn");setCorrect(false);setPicked("");setPassed([]);}
 function advance(){
   if(!correct||!lesson)return;
   const next=[...new Set([...passed,phraseIndex])];
   setPassed(next);
   if(phraseIndex+1<lesson.phrases.length){setPhraseIndex(v=>v+1);setStage("learn");setPicked("");setCorrect(false);}
   else{if(next.length===lesson.phrases.length)history.record(lesson.id,{correct:1,total:1});setStage("done");}
 }
 async function unlock(){
  if(!lesson||lesson.access!=="locked"||!unlockEnabled||busyRef.current||credit.blocked||context.kind!=="language")return;
  if(!window.confirm("Grown-ups only: use 1 shared learning credit to unlock this lesson for your account? You can repeat it without another charge."))return;
  busyRef.current=true;setUnlockBusy(true);setUnlockMessage("");
  try{
   const token=(await supabase.auth.getSession()).data.session?.access_token;
   if(!token)throw Error("Sign in again before unlocking.");
   const response=await fetch("/global/api/language-unlock",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({language:context.language,lessonId:lesson.id,confirmed:true})});
   if(!response.ok){if(response.status===409)throw Error("This lesson's recording is not ready. No credit taken.");if(response.status===402)throw Error("Not enough usable credits or a temporary wallet limit has been reached.");throw Error("Could not confirm the unlock. Refresh your lesson list; retrying will not deduct twice.");}
   setUnlockMessage("Lesson unlocked! Updating your access…");router.refresh();
  }catch(error){setUnlockMessage(error instanceof Error?error.message:"Could not confirm unlock. Refresh and try again.");}
  finally{await credit.refresh();busyRef.current=false;setUnlockBusy(false);}
 }
 if(!lesson)return <section className="rounded-2xl bg-white p-5">Guided lessons are not available for this language yet.</section>;
 const choices=meaningChoices(lessons,index,phraseIndex);
 const locked=lesson.access==="locked"||lesson.access==="audio_pending";
 return <section aria-label={language+" guided lessons"} className="space-y-4">
   <div className="rounded-2xl bg-violet-50 p-3 text-sm font-semibold text-violet-950">First 5 lessons free in each language. Unlock later lessons for 1 shared credit each; repeat unlocked lessons free.</div>
   <div className="rounded-2xl border border-violet-100 bg-white p-4 sm:p-6">
     <div className="flex flex-wrap items-center justify-between gap-2">
       <div><p className="text-sm font-semibold text-violet-700">{lesson.unit}</p><h2 className="mt-1 text-xl font-bold">{lesson.title}</h2></div>
       <span className="rounded-full bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900"><Star className="mr-1 inline" size={16} aria-hidden/>{completed} / {lessons.length} completed</span>
     </div>
     <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-violet-100" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={Math.max(1,lesson.phrases.length)} aria-valuenow={stage==="done"?lesson.phrases.length:passed.length}><div className="h-full rounded-full bg-violet-600 transition-all" style={{width:((stage==="done"?lesson.phrases.length:passed.length)/Math.max(1,lesson.phrases.length)*100)+"%"}}/></div>
     <p className="mt-2 text-sm text-slate-600">Lesson {index+1} of {lessons.length} · {locked?(lesson.access==="audio_pending"?"Audio coming soon":"Locked · 1 credit"):stage==="done"?"Complete":"Phrase "+(phraseIndex+1)+" of "+lesson.phrases.length}</p>
   </div>
   <div className="rounded-3xl border border-violet-100 bg-white p-4 shadow-sm sm:p-7">
     {locked?<div className="py-4 text-center">
       <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-violet-800">{lesson.access==="audio_pending"?<Headphones size={32} aria-hidden/>:<Lock size={32} aria-hidden/>}</div>
       <h3 className="mt-4 text-2xl font-bold text-violet-950">{lesson.access==="audio_pending"?"Voice recording coming soon":"Unlock this lesson"}</h3>
       {lesson.access==="audio_pending"?<p className="mt-2 text-slate-600">We are preparing the pronunciation recording for this lesson. No credit will be charged until it is available.</p>:<>
        <p className="mt-2 text-slate-600">Ask your grown-up to unlock this lesson for 1 shared credit. Listen, practise and return without another charge.</p>
        <div className="mt-4 text-left"><CreditGateNotice cost={1}/></div>
        <button type="button" disabled={!unlockEnabled||credit.blocked||unlockBusy} className="mt-4 min-h-14 w-full rounded-2xl bg-violet-700 px-4 py-3 text-lg font-bold text-white disabled:bg-slate-200 disabled:text-slate-600" onClick={()=>void unlock()}>{unlockBusy?"Unlocking…":"Grown-up: unlock · 1 credit"}</button>
        {!unlockEnabled&&<p role="status" className="mt-2 text-sm text-slate-600">Unlocks are temporarily unavailable. Your first five lessons and previously unlocked lessons remain accessible.</p>}
       </>}
       {unlockMessage&&<p role="status" className="mt-3 text-sm font-medium text-violet-900">{unlockMessage}</p>}
       <button type="button" disabled={unlockBusy} onClick={()=>openLesson(Math.min(index,4))} className="mt-4 min-h-12 w-full rounded-xl border border-violet-200 font-semibold text-violet-800">Return to free lessons</button>
      </div>:!phrase?<p>Lesson content is temporarily unavailable.</p>:stage==="done"?<div className="py-5 text-center">
       <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700"><Star size={36} fill="currentColor" aria-hidden/></div>
       <h3 className="mt-4 text-2xl font-bold text-violet-950">Well done!</h3><p className="mt-2 text-slate-600">You matched every phrase in this lesson. Keep practising the sounds aloud.</p>
       {index+1<lessons.length?<button className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 px-4 py-3 text-lg font-bold text-white" onClick={()=>openLesson(index+1)}>Next lesson <ChevronRight aria-hidden/></button>:<p className="mt-4 font-semibold text-violet-800">You've reached the end of the foundation lessons!</p>}
       <button type="button" className="mt-3 min-h-12 w-full rounded-xl border border-violet-200 font-semibold text-violet-800" onClick={()=>openLesson(index)}>Practise again</button>
     </div>:stage==="learn"?<>
       <div className="flex items-center gap-2 text-sm font-bold text-violet-800"><MessageCircle size={19} aria-hidden/> Listen and repeat</div>
       <div className="mt-3 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-50 px-3 py-9 text-center sm:px-6">
         <p className="break-words text-4xl font-bold leading-tight text-violet-950 sm:text-5xl">{phrase.target}</p>
         {phrase.pronunciation&&<p className="mt-3 break-words text-lg font-medium text-violet-800">{phrase.pronunciation}</p>}
         <p className="mt-3 text-lg font-medium text-slate-700">{phrase.source}</p>
       </div>
       <ReferenceAudio key={lesson.id+":"+phraseIndex} phrase={phrase.target} context={context} label="Listen" sourceUrl={phrase.nativeAudioUrl} slowUrl={phrase.slowAudioUrl} referenceId={phrase.referenceId} prepareEnabled={speechPreparationEnabled} guided/>
       <p className="mt-4 rounded-2xl bg-emerald-50 p-4 text-center text-lg font-semibold text-emerald-950">Now say it out loud. Try again if you like!</p>
       {phrase.pronunciationTip&&<details className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-950"><summary className="cursor-pointer font-semibold"><Lightbulb size={17} className="mr-1 inline" aria-hidden/>Pronunciation tip</summary><p className="mt-2">{phrase.pronunciationTip}</p></details>}
       <button className="mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 px-4 py-3 text-lg font-bold text-white" onClick={()=>setStage("quiz")}>Practise <ChevronRight aria-hidden/></button>
     </>:<>
       <p className="text-sm font-bold text-violet-800">Your turn</p>
       <h3 className="mt-2 text-xl font-bold">What does this mean?</h3>
       <p className="mt-3 break-words rounded-2xl bg-violet-50 p-5 text-center text-3xl font-bold text-violet-950">{phrase.target}</p>
       <ReferenceAudio key={"quiz:"+lesson.id+":"+phraseIndex} phrase={phrase.target} context={context} label="Listen again" sourceUrl={phrase.nativeAudioUrl} slowUrl={phrase.slowAudioUrl} guided/>
       <div className="mt-4 grid gap-3">{choices.map(choice=><button type="button" key={choice} disabled={correct} onClick={()=>{setPicked(choice);setCorrect(choice===phrase.source.trim());}} className={"min-h-14 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold "+(picked===choice?(correct?"border-emerald-500 bg-emerald-50 text-emerald-900":"border-amber-300 bg-amber-50 text-amber-950"):"border-violet-100 bg-white text-slate-900")}>{picked===choice&&correct&&<CheckCircle2 className="mr-2 inline" size={20} aria-hidden/>}{choice}</button>)}</div>
       {picked&&<p role="status" className={"mt-3 font-semibold "+(correct?"text-emerald-800":"text-amber-800")}>{correct?"Great work! That's right.":"Good try. Listen again and choose another answer."}</p>}
       <button className="mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 px-4 py-3 text-lg font-bold text-white disabled:bg-slate-200 disabled:text-slate-600" disabled={!correct} onClick={advance}>{phraseIndex+1===lesson.phrases.length?"Finish lesson":"Next phrase"} <ChevronRight aria-hidden/></button>
       <button type="button" className="mt-3 min-h-12 w-full rounded-xl border border-violet-200 font-semibold text-violet-800" onClick={()=>{setStage("learn");setCorrect(false);setPicked("");}}>Review phrase</button>
     </>}
   </div>
   <div className="space-y-3">
     <button type="button" disabled={index===0||unlockBusy} className="flex min-h-12 w-full items-center justify-center gap-1 rounded-xl bg-white px-4 py-2 font-semibold text-violet-800 disabled:opacity-40" onClick={()=>openLesson(index-1)}><ChevronLeft size={18} aria-hidden/>Previous lesson</button>
     <details className="min-w-0 rounded-xl border border-violet-100 bg-white p-3">
       <summary className="cursor-pointer font-semibold text-violet-800"><BookOpen className="mr-1 inline" size={18} aria-hidden/>All lessons</summary>
       <div className="mt-3 space-y-3">{units.map(([unit,title])=><div key={unit}><p className="mb-1 text-sm font-bold">{title}</p>{lessons.map((l,i)=>l.unitId===unit&&<button type="button" key={l.id} aria-current={i===index?"step":undefined} disabled={unlockBusy} className={"my-1 block min-h-11 w-full break-words rounded-lg px-3 py-2 text-left text-sm "+(i===index?"bg-violet-100 font-bold text-violet-950":"bg-slate-50 text-slate-700")} onClick={()=>openLesson(i)}>{i+1}. {l.title}{history.progress.results[l.id]?.correct===1?" ✓":""}<span className="mt-1 block text-xs font-medium text-slate-600">{l.access==="audio_pending"?"Audio coming soon":l.access==="locked"?"🔒 1 credit":l.access==="unlocked"?"Unlocked · free replay":l.access==="free"?"Free":""}</span></button>)}</div>)}</div>
     </details>
   </div>
   <details className="rounded-xl bg-white p-3 text-sm text-slate-600"><summary className="cursor-pointer font-semibold text-slate-800">Grown-up information and progress settings</summary><p className="mt-2">First five lessons are free. One credit unlocks each available premium lesson; practice and replay after unlocking cost no additional credits. These checks assess phrase meanings, not spoken pronunciation. No microphone or child recording is used here.</p><DeviceProgressControls history={history}/></details>
 </section>;
}

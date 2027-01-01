"use client";

import {useState} from "react";
import {BookOpen,CheckCircle2,ChevronLeft,ChevronRight,Lightbulb,MessageCircle,Star} from "lucide-react";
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

export default function GuidedLanguageJourney({language,lessons,context,speechPreparationEnabled=false}:{language:string;lessons:LanguageLesson[];context:LearningContext;speechPreparationEnabled?:boolean}){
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
 function openLesson(i:number){setIndex(i);setPhraseIndex(0);setStage("learn");setCorrect(false);setPicked("");setPassed([]);}
 function advance(){
   if(!correct||!lesson)return;
   const next=[...new Set([...passed,phraseIndex])];
   setPassed(next);
   if(phraseIndex+1<lesson.phrases.length){setPhraseIndex(v=>v+1);setStage("learn");setPicked("");setCorrect(false);}
   else{if(next.length===lesson.phrases.length)history.record(lesson.id,{correct:1,total:1});setStage("done");}
 }
 if(!lesson||!phrase)return <section className="rounded-2xl bg-white p-5">Guided lessons are not available for this language yet.</section>;
 const choices=meaningChoices(lessons,index,phraseIndex);
 return <section aria-label={language+" guided lessons"} className="space-y-4">
   <div className="rounded-2xl border border-violet-100 bg-white p-4 sm:p-6">
     <div className="flex flex-wrap items-center justify-between gap-2">
       <div><p className="text-sm font-semibold text-violet-700">{lesson.unit}</p><h2 className="mt-1 text-xl font-bold">{lesson.title}</h2></div>
       <span className="rounded-full bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900"><Star className="mr-1 inline" size={16} aria-hidden/>{completed} / {lessons.length} completed</span>
     </div>
     <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-violet-100" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={lesson.phrases.length} aria-valuenow={stage==="done"?lesson.phrases.length:passed.length}><div className="h-full rounded-full bg-violet-600 transition-all" style={{width:((stage==="done"?lesson.phrases.length:passed.length)/lesson.phrases.length*100)+"%"}}/></div>
     <p className="mt-2 text-sm text-slate-600">Lesson {index+1} of {lessons.length} · {stage==="done"?"Complete":"Phrase "+(phraseIndex+1)+" of "+lesson.phrases.length}</p>
   </div>
   <div className="rounded-3xl border border-violet-100 bg-white p-4 shadow-sm sm:p-7">
     {stage==="done"?<div className="py-5 text-center">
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
     <button type="button" disabled={index===0} className="flex min-h-12 w-full items-center justify-center gap-1 rounded-xl bg-white px-4 py-2 font-semibold text-violet-800 disabled:opacity-40" onClick={()=>openLesson(index-1)}><ChevronLeft size={18} aria-hidden/>Previous lesson</button>
     <details className="min-w-0 rounded-xl border border-violet-100 bg-white p-3">
       <summary className="cursor-pointer font-semibold text-violet-800"><BookOpen className="mr-1 inline" size={18} aria-hidden/>All lessons</summary>
       <div className="mt-3 space-y-3">{units.map(([unit,title])=><div key={unit}><p className="mb-1 text-sm font-bold">{title}</p>{lessons.map((l,i)=>l.unitId===unit&&<button type="button" key={l.id} aria-current={i===index?"step":undefined} className={"my-1 block min-h-11 w-full break-words rounded-lg px-3 py-2 text-left text-sm "+(i===index?"bg-violet-100 font-bold text-violet-950":"bg-slate-50 text-slate-700")} onClick={()=>openLesson(i)}>{i+1}. {l.title}{history.progress.results[l.id]?.correct===1?" ✓":""}</button>)}</div>)}</div>
     </details>
   </div>
   <details className="rounded-xl bg-white p-3 text-sm text-slate-600"><summary className="cursor-pointer font-semibold text-slate-800">Grown-up information and progress settings</summary><p className="mt-2">Guided practice and replay use no AI credits. These checks assess phrase meanings, not spoken pronunciation. No microphone or child recording is used here.</p><DeviceProgressControls history={history}/></details>
 </section>;
}

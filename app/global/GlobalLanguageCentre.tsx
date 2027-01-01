"use client";
import {useState} from "react";
import Link from "next/link";
import {BookOpen,MessageCircle} from "lucide-react";
import {LANGUAGES,LANGUAGE_LABELS,parseLearningContext,type LearningContext} from "@/features/ai-tutor/learningContext";
import LanguageCourse,{type LanguageLesson} from "@/features/ai-tutor/LanguageCourse";
import PrivateTopicChat from "./PrivateTopicChat";
import {languageScenarios} from "./LanguageConversationStudio";
type Language=typeof LANGUAGES[number];
type Level="foundation"|"everyday"|"intermediate"|"advanced";
const quickTopics=[
 {label:"Introductions",prompt:"Let’s practise introducing ourselves using fictional names."},
 {label:"Ordering food",prompt:"Role-play ordering a meal with me."},
 {label:"Everyday phrases",prompt:"Teach me a useful everyday phrase and let me practise it."},
 {label:"Travel",prompt:"Role-play asking for directions while travelling."}
] as const;
const levels=[["foundation","Beginner"],["everyday","Everyday conversation"],["intermediate","Intermediate"],["advanced","Advanced"]] as const;
export default function GlobalLanguageCentre({language,lessons,liveEnabled,audioEnabled=liveEnabled,goal,speechPreparationEnabled=false}:{language?:string;lessons:Record<string,LanguageLesson[]>;liveEnabled:boolean;audioEnabled?:boolean;goal?:string;speechPreparationEnabled?:boolean}){
 const [selected,setSelected]=useState<Language>(LANGUAGES.includes(language as Language)?language as Language:"spanish"),[level,setLevel]=useState<Level>("foundation"),[tab,setTab]=useState<"conversation"|"lessons">("conversation"),[generation,setGeneration]=useState(0),[lessonDraft,setLessonDraft]=useState(goal?"Let’s practise "+goal+" conversation.":""),[hasConversation,setHasConversation]=useState(false),[chatBusy,setChatBusy]=useState(false);
 const context=parseLearningContext({kind:"language",language:selected,level:"foundation"}) as LearningContext;
 const name=LANGUAGE_LABELS[selected];
 function changeLanguage(value:Language){if(value===selected||chatBusy)return;if(hasConversation&&!window.confirm("Switch language and start a fresh conversation? Save notes first if needed."))return;setHasConversation(false);setSelected(value);setLessonDraft("");setGeneration(g=>g+1);}
 return <main className="mx-auto max-w-4xl px-4 py-5 text-slate-900 sm:px-6">
  <Link href="/global" className="text-sm font-semibold text-violet-800">← All learning centres</Link><h1 className="mt-3 text-2xl font-bold">Learn a language</h1><p className="mb-3 mt-1 text-sm text-slate-600">Choose a language and learn at your own pace.</p>
  <section className="mb-3 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-3"><label className="text-sm font-medium">Language<select disabled={chatBusy} value={selected} onChange={e=>changeLanguage(e.target.value as Language)} className="mt-1 block w-full">{LANGUAGES.map(l=><option key={l} value={l}>{LANGUAGE_LABELS[l]}</option>)}</select></label><label className="text-sm font-medium">Level<select aria-label="Conversation level" disabled={chatBusy} value={level} onChange={e=>{if(!hasConversation||window.confirm("Change level? This starts a fresh conversation.")){setHasConversation(false);setLessonDraft("");setLevel(e.target.value as Level);setGeneration(v=>v+1);}}} className="mt-1 block w-full">{levels.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></section>
  <nav aria-label="Language learning modes" className="mb-3 flex gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">{([["conversation","Practise speaking",MessageCircle],["lessons","Learn step by step",BookOpen]] as const).map(([id,label,Icon])=><button key={id} aria-pressed={tab===id} disabled={chatBusy} onClick={()=>setTab(id)} className={"flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-sm font-semibold disabled:opacity-60 "+(tab===id?"bg-white text-violet-800 shadow-sm":"text-slate-600")}><Icon size={16} className="shrink-0" aria-hidden/>{label}</button>)}</nav>
  <div hidden={tab!=="conversation"}>
   <PrivateTopicChat key={selected+":"+level+":"+generation} title={name+" conversation"} context={context} mode="practise" languageLevel={level} assistantLabel="Tutor" initialQuestion={lessonDraft} onSent={()=>setHasConversation(true)} onReset={()=>{setHasConversation(false);setLessonDraft("");}} onBusyChange={setChatBusy} languagePractice={{name,levelLabel:levels.find(([value])=>value===level)?.[1]??"Beginner",topics:quickTopics,situations:languageScenarios}} suggestions={[]} voice active={tab==="conversation"} liveEnabled={liveEnabled}/>
   <p className="mt-2 text-xs text-slate-500">Dictation is not pronunciation scoring. For pronunciation exercises and recording comparisons, choose Learn step by step.</p>
  </div>
  {tab==="lessons"&&<LanguageCourse key={selected} language={name} lessons={lessons[selected]??[]} context={context} globalPilot speechPreparationEnabled={speechPreparationEnabled} audioEnabled={audioEnabled} disabled={false} liveEnabled={liveEnabled} onPractice={lesson=>{if(hasConversation&&!window.confirm("Start a new conversation for this lesson? Save notes first if needed."))return;setHasConversation(false);setLessonDraft("Let's practise "+lesson.title+".");setGeneration(v=>v+1);setTab("conversation");}}/>}
 </main>;
}

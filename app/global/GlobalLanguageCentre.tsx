"use client";
import {useState} from "react";
import Link from "next/link";
import {BookOpen,MessageCircle} from "lucide-react";
import {LANGUAGES,LANGUAGE_LABELS,parseLearningContext,type LearningContext} from "@/features/ai-tutor/learningContext";
import LanguageCourse,{type LanguageLesson} from "@/features/ai-tutor/LanguageCourse";
import GuidedLanguageJourney from "./GuidedLanguageJourney";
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
const nativeNames:Record<Language,string>={spanish:"Español",mandarin:"中文",yoruba:"Yorùbá",igbo:"Igbo",hausa:"Hausa",french:"Français"};
const colors:Record<Language,string>={spanish:"bg-amber-50",mandarin:"bg-rose-50",yoruba:"bg-emerald-50",igbo:"bg-teal-50",hausa:"bg-sky-50",french:"bg-violet-50"};
const levels=[["foundation","Beginner"],["everyday","Everyday conversation"],["intermediate","Intermediate"],["advanced","Advanced"]] as const;
export default function GlobalLanguageCentre({language,lessons,liveEnabled,audioEnabled=liveEnabled,goal,speechPreparationEnabled=false,unlockEnabled=false}:{language?:string;lessons:Record<string,LanguageLesson[]>;liveEnabled:boolean;audioEnabled?:boolean;goal?:string;speechPreparationEnabled?:boolean;unlockEnabled?:boolean}){
 const [selected,setSelected]=useState<Language>(LANGUAGES.includes(language as Language)?language as Language:"spanish"),[level,setLevel]=useState<Level>("foundation"),[tab,setTab]=useState<"conversation"|"lessons">(goal?"conversation":"lessons"),[generation,setGeneration]=useState(0),[lessonDraft,setLessonDraft]=useState(goal?"Let’s practise "+goal+" conversation.":""),[hasConversation,setHasConversation]=useState(false),[chatBusy,setChatBusy]=useState(false),[adultPractice,setAdultPractice]=useState(false),[adultConfirmed,setAdultConfirmed]=useState(false);
 const context=parseLearningContext({kind:"language",language:selected,level:"foundation"}) as LearningContext;
 const name=LANGUAGE_LABELS[selected];
 function changeLanguage(value:Language){if(value===selected||chatBusy)return;if(hasConversation&&!window.confirm("Switch language and start a fresh conversation? Save notes first if needed."))return;setHasConversation(false);setSelected(value);setLessonDraft("");setGeneration(g=>g+1);}
 return <main className="mx-auto max-w-4xl px-4 py-5 text-slate-900 sm:px-6">
  <Link href="/global" className="text-sm font-semibold text-violet-800">← All learning centres</Link>
  <header className="mb-4 mt-3 rounded-3xl bg-gradient-to-br from-violet-950 to-violet-700 p-5 text-white sm:p-7">
    <h1 className="text-2xl font-bold sm:text-3xl">Learn a language</h1><p className="mt-2 text-violet-100">Listen, say it aloud and practise at your own pace.</p>
  </header>
  <section aria-label="Choose a language" className="mb-4">
   <h2 className="mb-2 font-bold">Choose your language</h2>
   <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">{LANGUAGES.map(l=><button key={l} type="button" aria-pressed={selected===l} disabled={chatBusy} onClick={()=>changeLanguage(l)} className={"min-w-0 rounded-2xl border-2 px-3 py-3 text-left disabled:opacity-60 "+colors[l]+" "+(selected===l?"border-violet-600 ring-2 ring-violet-200":"border-transparent")}><span className="block break-words text-base font-bold text-slate-950">{LANGUAGE_LABELS[l]}</span><span className="block break-words text-sm font-medium text-slate-600">{nativeNames[l]}</span></button>)}</div>
  </section>
  <nav aria-label="Language learning modes" className="mb-4 flex gap-2 rounded-2xl bg-violet-100 p-1.5">{([["lessons","Guided lessons",BookOpen],["conversation","Adult AI practice",MessageCircle]] as const).map(([id,label,Icon])=><button key={id} aria-pressed={tab===id} disabled={chatBusy} onClick={()=>setTab(id)} className={"flex min-h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-sm font-bold disabled:opacity-60 "+(tab===id?"bg-white text-violet-900 shadow-sm":"text-violet-800")}><Icon size={18} className="shrink-0" aria-hidden/>{label}</button>)}</nav>
  {tab==="conversation"&&!adultConfirmed&&<section className="rounded-2xl bg-white p-5"><h2 className="text-lg font-bold">AI practice is for adults</h2><p className="mt-2 text-sm text-slate-600">Adults aged 18 or over can practise live conversations and use pronunciation feedback. Children can use the guided lessons with their grown-up.</p><button type="button" className="mt-3 min-h-12 w-full rounded-xl bg-violet-700 p-3 font-bold text-white" onClick={()=>setAdultConfirmed(true)}>I'm 18 or over — continue</button></section>}
  {adultConfirmed&&<div hidden={tab!=="conversation"}>
   <label className="mb-3 block rounded-xl bg-white p-3 text-sm font-medium">Conversation level<select aria-label="Conversation level" disabled={chatBusy} value={level} onChange={e=>{if(!hasConversation||window.confirm("Change level? This starts a fresh conversation.")){setHasConversation(false);setLessonDraft("");setLevel(e.target.value as Level);setGeneration(v=>v+1);}}} className="mt-1 block w-full">{levels.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
   <PrivateTopicChat key={selected+":"+level+":"+generation} title={name+" conversation"} context={context} mode="practise" languageLevel={level} assistantLabel="Tutor" initialQuestion={lessonDraft} onSent={()=>setHasConversation(true)} onReset={()=>{setHasConversation(false);setLessonDraft("");}} onBusyChange={setChatBusy} languagePractice={{name,levelLabel:levels.find(([value])=>value===level)?.[1]??"Beginner",topics:quickTopics,situations:languageScenarios}} suggestions={[]} voice active={tab==="conversation"} liveEnabled={liveEnabled}/>
   <p className="mt-2 text-xs text-slate-500">Dictation is not pronunciation scoring.</p>
   <button type="button" disabled={chatBusy} onClick={()=>setAdultPractice(v=>!v)} className="mt-4 min-h-12 w-full rounded-xl border border-violet-200 bg-white px-4 py-3 font-semibold text-violet-800">{adultPractice?"Close detailed pronunciation practice":"Detailed pronunciation & written practice"}</button>
   {tab==="conversation"&&adultPractice&&<LanguageCourse key={selected} language={name} lessons={(lessons[selected]??[]).filter(l=>l.access!=="locked"&&l.access!=="audio_pending")} context={context} globalPilot speechPreparationEnabled={speechPreparationEnabled} audioEnabled={audioEnabled} disabled={chatBusy} liveEnabled={liveEnabled} onPractice={lesson=>{if(hasConversation&&!window.confirm("Start a new conversation for this lesson? Save notes first if needed."))return;setHasConversation(false);setLessonDraft("Let's practise "+lesson.title+".");setGeneration(v=>v+1);setAdultPractice(false);}}/>}
  </div>}
  {tab==="lessons"&&<GuidedLanguageJourney key={selected} language={name} lessons={lessons[selected]??[]} context={context} speechPreparationEnabled={speechPreparationEnabled} unlockEnabled={unlockEnabled}/>}
 </main>;
}

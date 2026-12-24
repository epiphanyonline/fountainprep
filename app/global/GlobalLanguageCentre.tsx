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
const levels=[["foundation","Beginner"],["everyday","Everyday conversation"],["intermediate","Intermediate"],["advanced","Advanced"]] as const;
export default function GlobalLanguageCentre({language,lessons,liveEnabled,goal}:{language?:string;lessons:Record<string,LanguageLesson[]>;liveEnabled:boolean;goal?:string}){
 const [selected,setSelected]=useState<Language>(LANGUAGES.includes(language as Language)?language as Language:"spanish"),[level,setLevel]=useState<Level>("foundation"),[tab,setTab]=useState<"conversation"|"lessons">("conversation"),[scenario,setScenario]=useState(goal?"Let's practise "+goal+" conversation.":"Let's have a short conversation."),[generation,setGeneration]=useState(0),[lessonDraft,setLessonDraft]=useState(""),[hasConversation,setHasConversation]=useState(false);
 const context=parseLearningContext({kind:"language",language:selected,level:"foundation"}) as LearningContext;
 const name=LANGUAGE_LABELS[selected];
 function changeLanguage(value:Language){if(value===selected)return;if(hasConversation&&!window.confirm("Switch language and start a fresh conversation? Save notes first if needed."))return;setHasConversation(false);setSelected(value);setLessonDraft("");setGeneration(g=>g+1);}
 return <main className="mx-auto max-w-4xl px-4 py-5 text-slate-900 sm:px-6">
  <Link href="/global" className="text-sm font-semibold text-violet-800">← All learning centres</Link><h1 className="mt-3 text-2xl font-bold">Learn a language</h1><p className="mb-4 mt-1 text-sm text-slate-600">Build confidence through guided lessons, spoken practice and natural conversation.</p>
  <section className="mb-3 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2"><label className="text-sm font-medium">Language<select value={selected} onChange={e=>changeLanguage(e.target.value as Language)} className="mt-1 block w-full">{LANGUAGES.map(l=><option key={l} value={l}>{LANGUAGE_LABELS[l]}</option>)}</select></label><label className="text-sm font-medium">Conversation level<select value={level} onChange={e=>{if(!hasConversation||window.confirm("Change level? This starts a fresh conversation.")){setHasConversation(false);setLevel(e.target.value as Level);setGeneration(v=>v+1);}}} className="mt-1 block w-full">{levels.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></section>
  <nav aria-label="Language learning modes" className="mb-3 flex gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">{([["conversation","Conversation",MessageCircle],["lessons","Lessons & pronunciation",BookOpen]] as const).map(([id,label,Icon])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)} className={"flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold "+(tab===id?"bg-white text-violet-800 shadow-sm":"text-slate-600")}><Icon size={16}/>{label}</button>)}</nav>
  <div hidden={tab!=="conversation"}>
   <details className="mb-3 rounded-xl border border-slate-200 bg-white p-3"><summary className="cursor-pointer font-semibold text-sm">Choose a conversation situation</summary><label className="mt-2 block text-sm">Situation<select value={scenario} onChange={e=>setScenario(e.target.value)} className="mt-1 w-full"><option value="Let's have a short conversation.">Open conversation</option>{goal&&<option value={"Let's practise "+goal+" conversation."}>{goal} conversation</option>}{languageScenarios.map(([title,items])=><optgroup label={title} key={title}>{items.map(item=><option key={item} value={"Let's role-play: "+item+"."}>{item}</option>)}</optgroup>)}</select></label><button className="mt-2 text-sm font-semibold text-violet-800" onClick={()=>{if(!hasConversation||window.confirm("Start a new conversation for this situation?")){setHasConversation(false);setLessonDraft("");setGeneration(v=>v+1);}}}>Use this situation</button></details>
   <PrivateTopicChat key={selected+":"+level+":"+generation} title={name+" conversation"} context={context} mode="practise" languageLevel={level} assistantLabel="Tutor" initialQuestion={lessonDraft} startQuestion={lessonDraft||scenario} onSent={()=>setHasConversation(true)} suggestions={["Let’s practise introductions.","Help me order a meal.","Explain how to pronounce a phrase.","Explain a useful everyday phrase."]} voice active={tab==="conversation"} liveEnabled={liveEnabled}/>
   <p className="mt-2 text-xs text-slate-500">Speech-to-text is not pronunciation scoring. Use the pronunciation exercises for recording and feedback.</p>
  </div>
  {tab==="lessons"&&<LanguageCourse key={selected} language={name} lessons={lessons[selected]??[]} context={context} globalPilot disabled={false} liveEnabled={liveEnabled} onPractice={lesson=>{if(hasConversation&&!window.confirm("Start a new conversation for this lesson? Save notes first if needed."))return;setHasConversation(false);setLessonDraft("Let's practise "+lesson.title+".");setGeneration(v=>v+1);setTab("conversation");}}/>}
 </main>;
}

"use client";
import {useState} from "react";
export const languageScenarios = [
 ["Daily life",["Introduce yourself to a new neighbour","Order a meal at a café","Ask about opening times","Shop for groceries and compare prices","Describe your daily routine","Arrange to meet a friend","Explain a simple preference","Ask for help finding something"]],
 ["Travel",["Check in at a hotel","Ask for railway directions","Buy a return ticket","Ask a shopkeeper for a price","Explain a lost item at reception","Plan a weekend visit","Ask for a quieter room","Read a menu and discuss choices"]],
 ["Family & heritage",["Introduce your family", "Describe a family celebration","Talk about a childhood memory","Invite someone to dinner","Explain a family tradition","Discuss food from your culture","Ask an older relative a respectful question","Tell a short story about home"]],
 ["School & work",["Introduce yourself to classmates","Ask for clarification during a lesson","Explain your study goals","Arrange a meeting with a colleague","Describe a project","Give polite feedback","Discuss the advantages of working remotely","Explain an opinion and respond to a counterpoint"]],
] as const;
type Level="foundation"|"everyday"|"intermediate"|"advanced";
export default function LanguageConversationStudio({language,level,setLevel,onSelect,disabled}:{language:string;level:Level;setLevel:(l:Level)=>void;onSelect:(p:string)=>void;disabled:boolean}){
 const [group,setGroup]=useState(0);
 const [scenario,setScenario]=useState<string>(languageScenarios[0][1][0]);
 return <section className="mt-4 rounded-xl border border-violet-200 bg-white p-4">
  <h2 className="font-semibold">Conversation studio</h2><p className="mt-1 text-sm text-slate-600">32 real-life situations, personalised to your level. The AI tutor acts as your conversation partner and adapts as you answer.</p>
  <div className="mt-3 grid gap-2 sm:grid-cols-2">
   <label className="text-sm font-medium">My conversation level<select disabled={disabled} value={level} onChange={e=>setLevel(e.target.value as Level)} className="mt-1 block w-full rounded-lg border p-3"><option value="foundation">Complete beginner</option><option value="everyday">Everyday conversation</option><option value="intermediate">Independent conversation</option><option value="advanced">Advanced conversation</option></select></label>
   <label className="text-sm font-medium">Situation type<select disabled={disabled} value={group} onChange={e=>{const i=Number(e.target.value);setGroup(i);setScenario(languageScenarios[i][1][0]);}} className="mt-1 block w-full rounded-lg border p-3">{languageScenarios.map(([title],i)=><option key={title} value={i}>{title}</option>)}</select></label>
  </div>
  <label className="mt-3 block text-sm font-medium">Choose a situation<select disabled={disabled} value={scenario} onChange={e=>setScenario(e.target.value)} className="mt-1 block w-full rounded-lg border p-3">{languageScenarios[group][1].map(s=><option key={s}>{s}</option>)}</select></label>
  <button disabled={disabled} className="mt-3 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" onClick={()=>onSelect("Roleplay this situation with me in "+language+": "+scenario+". My level is "+level+". Start with one natural line, wait for my reply, then give one gentle correction and continue the conversation. Offer hints only if useful. Use fictional details; do not ask for personal information.")}>Prepare conversation</button>
  <p className="mt-2 text-xs text-slate-500">A guided scenario is generated when you send the request; each AI reply consumes 1 credit. Native-speaker review is still needed for dialect and tone accuracy.</p>
 </section>;
}

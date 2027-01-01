'use client'
import {useState} from 'react'
import {supabase} from '../lib/supabase'
const topics=[['language','Learn Spanish or Mandarin'],['credits','How do credits work?'],['pricing','Pricing'],['starting','Getting started'],['kids','Fountain Kids'],['tutors','Live tutors']] as const
export default function SupportAssistant({contact}:{contact:()=>void}){
 const [question,setQuestion]=useState(''),[answer,setAnswer]=useState(''),[busy,setBusy]=useState(false)
 async function ask(q:string,topic?:string){
  if(!q.trim()||busy)return
  setBusy(true);setQuestion(q);setAnswer('')
  try{
   const token=(await supabase.auth.getSession()).data.session?.access_token
   const r=await fetch('/api/support/assistant',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({question:q,topic})})
   const data=await r.json();setAnswer(data.answer||data.error||'Please contact our team.')
  }catch{setAnswer('Instant support is unavailable. Please contact our team.')}finally{setBusy(false)}
 }
 async function balance(){
  if(busy)return;setBusy(true);setAnswer('');setQuestion('My credit balance')
  try{
   const token=(await supabase.auth.getSession()).data.session?.access_token
   if(!token){setAnswer('Sign in to check your own credit balance.');return}
   const r=await fetch('/global/api/usage',{headers:{Authorization:'Bearer '+token},cache:'no-store'})
   const data=await r.json(),w=data.trialCredits
   if(!r.ok||data.source!=='wallet'||!Number.isSafeInteger(w?.remaining)){setAnswer('Open My AI credits for your current balance and payment status.');return}
   setAnswer('Your credit balance is '+w.remaining+'. '+(w.reviewRequired?'Your account needs review; please contact our team.':'You can view payment history and available packs in My AI credits.'))
  }catch{setAnswer('Open My AI credits to view your balance.')}finally{setBusy(false)}
 }
 return <div className="space-y-3 text-sm text-slate-700">
  <p>Ask FountainPrep Support for instant help. AI answers are for general guidance; a person can help with payments, cancellations and other account issues.</p>
  <div className="flex flex-wrap gap-2">{topics.map(([key,label])=><button type="button" disabled={busy} key={key} onClick={()=>void ask(label,key)} className="rounded-full border border-violet-200 px-3 py-2 font-semibold text-violet-800">{label}</button>)}<button type="button" disabled={busy} onClick={()=>void balance()} className="rounded-full border border-violet-200 px-3 py-2 font-semibold text-violet-800">My credit balance</button></div>
  <form className="space-y-2" onSubmit={event=>{event.preventDefault();void ask(question)}}><label className="block font-semibold" htmlFor="support-question">Your question</label><textarea id="support-question" className="w-full rounded-xl border border-slate-300 p-3" rows={3} maxLength={500} value={question} onChange={event=>setQuestion(event.target.value)} placeholder="How can I help?" required/><p className="text-xs">Do not enter passwords, card details or children’s personal information.</p><button type="submit" disabled={busy||!question.trim()} className="w-full rounded-xl bg-violet-700 px-4 py-3 font-bold text-white">{busy?'Checking…':'Ask support'}</button></form>
  {answer&&<div className="whitespace-pre-wrap rounded-xl bg-violet-50 p-4" role="status">{answer}</div>}
  <div className="flex flex-wrap items-center gap-3"><a className="font-semibold text-violet-800 underline" href="/global?learn=credits">My AI credits</a><button type="button" onClick={contact} className="font-semibold text-violet-800 underline">Contact our team →</button></div>
 </div>
}

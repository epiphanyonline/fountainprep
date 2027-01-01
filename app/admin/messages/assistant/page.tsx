'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {supabase} from '../../../lib/supabase'
type Event={id:string;created_at:string;kind:string;question:string;answer:string;state:string}
export default function SupportReport(){
 const [events,setEvents]=useState<Event[]>([]),[notice,setNotice]=useState('Loading…')
 async function load(){
  setNotice('Loading…')
  try{const token=(await supabase.auth.getSession()).data.session?.access_token
   if(!token){setEvents([]);setNotice('Sign in as an administrator.');return}
   const r=await fetch('/api/support/assistant/report',{headers:{Authorization:'Bearer '+token},cache:'no-store'})
   const data=await r.json();if(!r.ok){setEvents([]);setNotice(data.error||'Unable to load report.');return}
   setEvents(data.events);setNotice('')
  }catch{setNotice('Unable to load report.')}
 }
 useEffect(()=>{void load()},[])
 return <main className="mx-auto max-w-5xl p-5 text-slate-900"><Link href="/admin/messages" className="font-semibold text-violet-700">← Support inbox</Link><h1 className="mt-4 text-3xl font-bold">Instant support report</h1><p className="mt-2">Most recent 200 enquiries. Categorised for privacy; human support tickets remain in the inbox.</p><button onClick={()=>void load()} className="my-4 rounded-lg bg-violet-700 px-4 py-2 font-bold text-white">Refresh report</button>{notice&&<p role="status">{notice}</p>}{!notice&&<><div className="mb-4 grid grid-cols-3 gap-2">{[['Enquiries',events.length],['Answered',events.filter(e=>e.state==='answered').length],['Handoff / failed',events.filter(e=>e.state==='handoff'||e.state==='failed').length]].map(([label,n])=><div key={label} className="rounded-xl border p-3"><p className="text-sm">{label}</p><strong className="text-2xl">{n}</strong></div>)}</div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr>{['Date','Topic','Source','Status','Result'].map(t=><th key={t} className="border-b p-2">{t}</th>)}</tr></thead><tbody>{events.map(e=><tr key={e.id}><td className="border-b p-2">{new Date(e.created_at).toLocaleString()}</td><td className="border-b p-2">{e.question}</td><td className="border-b p-2">{e.kind}</td><td className="border-b p-2">{e.state}</td><td className="border-b p-2">{e.answer}</td></tr>)}</tbody></table></div>{!events.length&&<p>No enquiries recorded yet.</p>}</>}</main>
}

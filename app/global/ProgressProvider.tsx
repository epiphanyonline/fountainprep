"use client";
import {createContext,useContext,useEffect,useRef,useState,useCallback,type ReactNode} from "react";
import {supabase} from "@/app/lib/supabase";
import {parseProgress,type ProgressResult} from "./progressContract";
type Value={enabled:boolean;ready:boolean;results:ProgressResult[];message:string;record:(result:ProgressResult)=>void;refresh:()=>void;enable:()=>void;clear:()=>void;busy:boolean};
const ProgressContext=createContext<Value|null>(null);
export const useGlobalProgress=()=>useContext(ProgressContext);
export default function ProgressProvider({children}:{children:ReactNode}){
 const [enabled,setEnabled]=useState(false),[ready,setReady]=useState(false),[results,setResults]=useState<ProgressResult[]>([]),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const mounted=useRef(true), queue=useRef<Promise<void>>(Promise.resolve()),generation=useRef(0),controllers=useRef(new Set<AbortController>());
 const request=useCallback((method:string,body?:object)=>{
  const version=generation.current;
  setBusy(true);
  const run=async()=>{
   if(!mounted.current||version!==generation.current)return;
   const ctrl=new AbortController();controllers.current.add(ctrl);
   try{
    const token=(await supabase.auth.getSession()).data.session?.access_token;
    if(!token)throw Error("Sign in again to load account progress.");
    ctrl.signal.throwIfAborted();
    const response=await fetch("/global/api/progress",{method,cache:"no-store",signal:ctrl.signal,headers:{Authorization:"Bearer "+token,...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});
    if(!response.ok)throw Error(response.status===409?"Progress saving is disabled. Refresh the account settings.":"Could not sync account progress. Please try again.");
    const data=await response.json();
    if(typeof data.enabled!=="boolean"||!Array.isArray(data.results))throw Error("Invalid progress response");
    if(!mounted.current||version!==generation.current)return;
    setEnabled(data.enabled);setReady(true);setResults(data.results.map(parseProgress).filter((v:ProgressResult|null):v is ProgressResult=>!!v));
    setMessage(method==="DELETE"?"Account practice history deleted and sync stopped.":data.limited?"Most recent 1,000 records shown.":data.enabled?"Account progress synced.":"Account progress is private and off until you enable it.");
   }catch(err){if(mounted.current&&version===generation.current&&!ctrl.signal.aborted){setReady(true);setMessage(err instanceof Error?err.message:"Sync unavailable.");}}
   finally{controllers.current.delete(ctrl);if(mounted.current&&version===generation.current)setBusy(false);}
  };
  queue.current=queue.current.then(run,run);
 },[]);
 useEffect(()=>{
  mounted.current=true;request("GET");
  let userId:string|undefined;
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
   if(event==="INITIAL_SESSION"){userId=session?.user.id;return;}
   if(event==="SIGNED_OUT"||(event==="SIGNED_IN"&&userId!==session?.user.id)){
    userId=session?.user.id;generation.current++;controllers.current.forEach(c=>c.abort());setEnabled(false);setReady(false);setResults([]);setBusy(false);setMessage("");
    if(session)queueMicrotask(()=>request("GET"));
   }
  });
  return()=>{mounted.current=false;generation.current++;controllers.current.forEach(c=>c.abort());subscription.unsubscribe();};
 },[request]);
 const value:Value={enabled,ready,results,message,busy,record:result=>{if(enabled&&parseProgress(result))request("POST",{action:"record",result});},refresh:()=>request("GET"),enable:()=>request("POST",{action:"enable"}),clear:()=>request("DELETE")};
 return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
export function AccountProgressPanel(){
 const cloud=useGlobalProgress();const [confirm,setConfirm]=useState(false);
 if(!cloud)return null;
 return <details className="mx-auto mb-2 max-w-6xl rounded-xl border border-violet-100 bg-white px-4 py-3 text-sm"><summary className="cursor-pointer font-semibold text-violet-900">My learning progress {cloud.enabled?"· synced to account":""}</summary>
 <p className="mt-2">Save practice results to your signed-in account, so you can resume on another device. Only learning area, activity ID and latest practice score are stored; no chat, name, answer text, or audio. These are practice records, not certified grades.</p>
 <p aria-live="polite" className="mt-2 text-slate-600">{cloud.message}</p>
 <div className="mt-2 flex flex-wrap gap-2">
 <button disabled={cloud.busy} className="rounded border px-3 py-2" onClick={cloud.refresh}>Refresh from account</button>
 {cloud.ready&&!cloud.enabled&&<button disabled={cloud.busy} className="rounded bg-violet-700 px-3 py-2 text-white" onClick={cloud.enable}>Enable cross-device progress</button>}
 {cloud.enabled&&!confirm&&<button className="rounded border px-3 py-2" onClick={()=>setConfirm(true)}>Stop sync and delete account progress</button>}
 {confirm&&<><button disabled={cloud.busy} className="rounded bg-red-700 px-3 py-2 text-white" onClick={()=>{cloud.clear();setConfirm(false);}}>Delete saved account progress</button><button className="underline" onClick={()=>setConfirm(false)}>Cancel</button></>}
 </div>
 {cloud.enabled&&cloud.results.length>0&&<div className="mt-3"><strong>{cloud.results.length} saved activities</strong><ul className="mt-1 space-y-1">{cloud.results.slice(0,12).map(r=><li key={r.scope+":"+r.item}>{r.scope.replaceAll(":"," · ")} — {r.item.replaceAll("-"," ")}: {r.correct}/{r.total}</li>)}</ul></div>}
 </details>;
}

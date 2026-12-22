"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {getAcademySubscriptionAccess} from "@/app/fountaintalk/services/subscriptionAccess";
import {supabase} from "@/app/lib/supabase";
import {academyLearningAccess} from "./academyAccessPolicy";
export default function AcademyAccessPanel({studentId}:{studentId:string}){
 const [finance,setFinance]=useState("");
 const [status,setStatus]=useState("Checking academy access…");
 useEffect(()=>{
  let active=true;
  async function load(){
   try{
    const access=await getAcademySubscriptionAccess(studentId);
    const rights=academyLearningAccess(access,"professional-education",Date.now());
    const financial = academyLearningAccess(access,"financial-literacy",Date.now());
    if(active)setFinance(financial.advanced?"Premium financial learning available":"Free financial foundations available");
    if(active)setStatus(rights.professional?"Professional plan benefits available":rights.advanced?"Premium plan benefits available":"Free foundational learning available");
   }catch{if(active)setStatus("Subscription status unavailable. Free learning remains available.");}
  }
  void load();
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(event==="SIGNED_OUT"||event==="SIGNED_IN"||event==="USER_UPDATED"){active=false;setFinance("");setStatus("Refresh your dashboard to check academy access.");}});
  return ()=>{active=false;subscription.unsubscribe();};
 },[studentId]);
 return <section className="message-card"><h2>Academy access</h2><p>{status}</p>{finance&&<p>{finance}</p>}<p>Certificates require verified graduation.</p><Link href="/pricing">View academy plans</Link></section>;
}

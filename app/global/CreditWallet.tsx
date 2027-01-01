"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import Link from "next/link";
import {Wallet,RefreshCw,ShieldCheck} from "lucide-react";
import {supabase} from "@/app/lib/supabase";
import CreditPurchaseInformation from "./CreditPurchaseInformation";
import {creditTermsVersion} from "./purchaseTerms";
import {CREDIT_PACKS,creditPack,creditPrice,type CreditCurrency} from "./creditPacks";
type Order={id:string;credits:number;amount_pence:number;currency?:CreditCurrency;status:string;stripe_session_id:string|null};
type WalletData={mode:"test"|"live";pricingCurrency?:CreditCurrency;trialCredits:{remaining:number;usable?:number;capacityNotice?:string|null;free:number;paid:number;reviewRequired:boolean;purchasesEnabled:boolean;purchasePilot?:boolean;history:{feature:string;cost:number;status:string}[];orders:Order[]}};
export default function CreditWallet({sessionId,cancelled=false,preview=false}:{sessionId?:string;cancelled?:boolean;preview?:boolean}){
 const [wallet,setWallet]=useState<WalletData|null>(null),[message,setMessage]=useState(cancelled?"Checkout cancelled. No credits added.":""),[busy,setBusy]=useState(false);
 const [acceptedTerms,setAcceptedTerms]=useState(false);
 const requestId=useRef<{pack:string;id:string}|null>(null);
 const confirmed=useRef(false);
 async function api(path:string,body?:object){
   const token=(await supabase.auth.getSession()).data.session?.access_token;
   if(!token)throw Error("Please sign in again.");
   return fetch(path,{cache:"no-store",headers:{Authorization:"Bearer "+token,...(body?{"Content-Type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})});
 }
 const refresh=useCallback(async()=>{try{const response=await api("/global/api/usage");if(!response.ok)throw Error();const data=await response.json();if(data.source!=="wallet"||!Number.isSafeInteger(data.trialCredits?.remaining))throw Error();setWallet(data);}catch{setMessage("Unable to load your credit balance. Please try again.");}},[]);
 async function confirm(id:string){
   setBusy(true);setMessage("Verifying your payment with Stripe…");
   try{const r=await api("/global/api/credits/confirm",{sessionId:id});if(!r.ok)throw Error(r.status===409?"Payment not yet confirmed or requires review. Use Refresh payment status before buying again.":"Unable to verify payment. Please try again.");setMessage("Payment confirmed. Credits added to your wallet.");}
   catch(error){setMessage(error instanceof Error?error.message:"Could not verify payment.");}
   finally{await refresh();setBusy(false);}
 }
 useEffect(()=>{void refresh();if(sessionId&&!confirmed.current){confirmed.current=true;void confirm(sessionId);}},[refresh,sessionId]);
 async function buy(pack:string){
   if(busy||!acceptedTerms||!wallet?.trialCredits.purchasesEnabled||wallet.trialCredits.purchasePilot&&pack!=="starter")return;
   const checkoutCurrency=wallet.trialCredits.purchasePilot?"gbp":wallet.pricingCurrency??"gbp";
   const quotedPack=creditPack(pack,checkoutCurrency);
   if(!quotedPack)return;
   setBusy(true);setMessage("");
   if(requestId.current?.pack!==pack)requestId.current={pack,id:crypto.randomUUID()};
   try{const r=await api("/global/api/credits/checkout",{pack,requestId:requestId.current.id,acceptedTerms,termsVersion:creditTermsVersion(checkoutCurrency),quotedCurrency:checkoutCurrency,quotedAmount:quotedPack.amount});if(!r.ok){if(r.status===409){requestId.current=null;await refresh();}throw Error("Checkout could not be opened. Check the current price, capacity and recent payments before trying again.");}const result=await r.json();const url=new URL(result.url);if(url.protocol!=="https:"||url.hostname!=="checkout.stripe.com")throw Error("Invalid checkout address.");window.location.assign(url.href);}
   catch(error){setMessage(error instanceof Error?error.message:"Checkout unavailable.");setBusy(false);}
 }
 const credit=wallet?.trialCredits;
 const currency:CreditCurrency=!credit?.purchasePilot&&wallet?.pricingCurrency==="usd"?"usd":"gbp";
 return <main className="mx-auto max-w-4xl px-4 pb-12 pt-4 text-slate-900 sm:px-6">
   <Link href="/global" className="text-sm font-semibold text-violet-800">← All learning centres</Link>
   <h1 className="mt-3 text-2xl font-bold">My AI credits</h1>
   <p className="mt-1 text-sm text-slate-600">One balance for exam preparation, interview practice, language learning, financial questions, academic support and Fountain Kids when available.</p>
   {preview&&<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Test mode. No real money is collected. Test credits cannot be used on the live site.</p>}
   <section className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-violet-950 p-5 text-white"><div><div className="flex items-center gap-2 text-sm text-violet-200"><Wallet size={18}/>Credit balance</div><p className="mt-2 text-4xl font-bold">{credit?.remaining??"—"}</p>{credit&&<p className="mt-2 text-xs text-violet-200">{credit.free} starter · {credit.paid} purchased{typeof credit.usable==="number"&&credit.usable<credit.remaining&&<> · {credit.usable} currently usable</>}</p>}</div><button disabled={busy} onClick={()=>void refresh()} className="inline-flex items-center gap-2 rounded-lg border border-white/50 px-3 py-2 text-sm"><RefreshCw size={15}/>Refresh</button></section>
   {credit?.remaining===0&&!credit.reviewRequired&&<div role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-slate-900"><strong>You’re out of AI credits.</strong><p className="mt-1">{credit.purchasesEnabled?"Choose a credit pack below to continue AI tutoring, conversations and personalised feedback. Free practice is still available.":"Credit purchases are temporarily unavailable. Free practice is still available."}</p>{credit.purchasesEnabled&&<a href="#credit-packs" className="mt-2 inline-block font-semibold text-violet-800 underline">Choose a credit pack</a>}</div>}
   {credit?.capacityNotice&&<p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{credit.capacityNotice}</p>}
   {credit?.reviewRequired&&<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Your wallet requires payment review. Contact Fountain Prep support before purchasing or using credits.</p>}
   {message&&<p role="status" className="mt-3 rounded-lg bg-violet-50 p-3 text-sm text-violet-900">{message}</p>}
   <h2 id="credit-packs" className="mt-6 scroll-mt-32 text-lg font-bold">Buy more credits</h2>
   <p className="mt-1 text-xs text-slate-600">One-time purchases. No subscription or automatic top-up.</p>
   {currency==="usd"&&<p className="mt-2 text-xs text-slate-600">All prices in US dollars (USD). Your card provider may apply its own currency conversion fees.</p>}
   {wallet&&<CreditPurchaseInformation preview={preview} accepted={acceptedTerms} onChange={setAcceptedTerms} currency={currency}/>}
   {credit?.purchasePilot&&<p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Administrator live payment verification. One real £2.99 purchase is available; do not use a test card. Public credit purchases remain closed.</p>}
   <div className="mt-3 grid gap-3 sm:grid-cols-3">{CREDIT_PACKS.filter(pack=>!credit?.purchasePilot||pack.id==="starter").map(pack=><div key={pack.id} className="rounded-xl border border-slate-200 bg-white p-4"><h3 className="font-semibold">{pack.label}</h3><p className="mt-2 text-2xl font-bold">{wallet?creditPrice(creditPack(pack.id,currency)!.amount,currency):"Loading price…"}</p><button type="button" disabled={busy||!acceptedTerms||!credit?.purchasesEnabled} onClick={()=>void buy(pack.id)} className="mt-3 w-full rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500">{preview?"Test checkout":"Buy credits"}</button></div>)}</div>
   {credit&&!credit.purchasesEnabled&&!credit.reviewRequired&&<p className="mt-3 text-sm text-slate-600">Checkout is temporarily unavailable.</p>}
   <div className="mt-4 flex items-start gap-2 text-xs text-slate-600"><ShieldCheck className="shrink-0 text-violet-700" size={17}/><p>Secure Stripe checkout. Standard AI reply: 1 credit; detailed reply: 2 credits. Where Fountain Kids is available, each new lesson unlock uses 1 credit; repeats are free. Language courses: first five guided lessons per language are free; each available premium lesson unlock uses 1 credit, with free repeats. Where audio review is available, it uses 2 credits. Starter credits are granted once. Purchased credits do not reset daily. Fair-use and platform capacity limits apply; credits remain in your wallet when a temporary usage limit is reached. Starter credit use is subject to shared monthly capacity. Live tutor bookings and existing premium courses are sold separately.</p></div>
   <details className="mt-5 rounded-lg border border-slate-200 bg-white p-4"><summary className="cursor-pointer text-sm font-semibold">Recent payments</summary>{credit?.orders.length?<ul className="mt-2 divide-y divide-slate-100">{credit.orders.map(order=><li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span>{order.credits} credits · {creditPrice(order.amount_pence,order.currency??"gbp")} · {order.status}</span>{order.status==="pending"&&order.stripe_session_id&&<button disabled={busy} onClick={()=>void confirm(order.stripe_session_id!)} className="font-semibold text-violet-700">Check payment</button>}</li>)}</ul>:<p className="mt-2 text-sm text-slate-600">No purchases yet.</p>}</details>
   <details className="mt-3 rounded-lg border border-slate-200 bg-white p-4"><summary className="cursor-pointer text-sm font-semibold">Recent credit activity</summary>{credit?.history.length?<ul className="mt-2 space-y-1 text-sm">{credit.history.map((event,i)=><li key={i}>{event.feature==="kids_lesson"?"Fountain Kids lesson":event.feature==="language_lesson"?"Language lesson unlock":event.feature==="voice"?"Audio feedback":event.feature==="deep"?"Detailed reply":"AI reply"} · {event.cost} · {event.status}</li>)}</ul>:<p className="mt-2 text-sm text-slate-600">No credit activity yet.</p>}</details>
 </main>;
}
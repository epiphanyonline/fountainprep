"use client";
import Link from "next/link";
import type {CreditCurrency} from "./creditPacks";
export default function CreditPurchaseInformation({preview,accepted,onChange,currency="gbp"}:{preview:boolean;accepted:boolean;onChange:(checked:boolean)=>void;currency?:CreditCurrency}){
 return <section className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm">
  <h3 className="font-semibold">Before purchasing credits</h3>
  {preview&&<p className="mt-1 text-xs text-amber-800">Test purchase information · no real payment.</p>}
  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-700">
   <li>{currency==="usd"?"One-off purchase in US dollars (USD). The price shown is the USD amount charged by Stripe. Your card provider may charge currency conversion fees if your card uses another currency.":"One-off purchase in GBP."} No recurring charges. Credits are added after Stripe confirms payment.</li>
   <li>Credits are for AI learning only. Standard replies use 1 credit; detailed replies and available audio reviews use 2 credits.</li>
   <li>Credits are linked to your account and cannot be transferred or exchanged for cash. Temporary daily or monthly capacity limits do not remove your purchased credits.</li>
   <li>AI responses may be inaccurate. No exam result, job offer or official qualification is guaranteed.</li>
  </ul>
  <p className="mt-3 text-sm text-slate-700">Customers can request a refund of unused purchased credits within 14 days. Your statutory rights are not limited.</p>
  <details className="mt-3">
   <summary className="cursor-pointer font-semibold text-violet-800">Refunds, cancellation and support</summary>
   <div className="mt-2 space-y-2 text-slate-700">
    <p>If you change your mind within 14 days of purchase, contact support to request a refund for unused paid credits. Free credits are not refundable. Refunds are based on the original pack price, not the value of another pack. We will review the unused balance, and may temporarily pause the wallet while reconciling the refund. If you experience duplicate charges, missing credits or an unavailable service, contact us for investigation and the appropriate remedy.</p>
    <p>We refund the original payment method when a refund is due and will restore any unaffected credits after review. Nothing in this information limits mandatory consumer rights, including rights where a service is not supplied as agreed. Other local consumer rights may apply.</p>
    <p>Seller: FOUNTAIN PREP LIMITED. Email <a className="font-semibold text-violet-800 underline" href="mailto:support@fountainprep.com">support@fountainprep.com</a> with the payment confirmation or order reference. Do not send card details.</p>
    <p><Link href="/terms" className="underline">General terms</Link> · <Link href="/data-protection-policy" className="underline">Data protection</Link>.</p>
   </div>
  </details>
  <label className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3 text-sm"><input type="checkbox" checked={accepted} onChange={e=>onChange(e.target.checked)} className="shrink-0 accent-violet-700"/><span>I have read the credit purchase information and understand the amount, cancellation rights and how credits are used.</span></label>
 </section>;
}

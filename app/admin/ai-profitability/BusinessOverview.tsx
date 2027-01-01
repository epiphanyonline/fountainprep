import Link from "next/link";
import type {ReactNode} from "react";

export type BusinessReport={
 customerWallets:number;adminWallets:number;unclassifiedWallets:number;newCustomerWallets30d:number;activeCustomers30d:number;
 exhaustedStarter:number;outOfCredits:number;payingCustomers:number;checkoutCustomers:number;checkoutOrders:number;
 customerPaidOrders:number;customerPendingOrders:number;customerExpiredOrders:number;customerRefundedOrders:number;customerReviewOrders:number;
 adminOrders:number;allCheckoutOrders:number;allExpiredOrders:number;allRefundedOrders:number;
 customerUsage:{feature:string;requests:number;credits:number;learners:number}[];
 recentOrders:{id:string;full_name:string|null;email:string|null;role:string|null;pack:string;credits:number;amount_pence:number;currency:string;status:string;created_at:string;paid_at:string|null;checkout_created:boolean}[];
};
export type SupportReport={
 tickets:number;newTickets30d:number;resolved:number;outstanding:number;open:number;pending:number;unread:number;
 highPriority:number;awaitingFirstReply:number;overdueFirstReply:number;repliedTickets:number;avgFirstReplyHours:number|null;
 faqAnswers:number;aiAnswers:number;handoffs:number;
 supportEvents:{kind:string;state:string;event_count:number}[];
 categories:{category:string;tickets:number;outstanding:number}[];
 recentOutstanding:{ticket_number:string|null;category:string;status:string;priority:string;created_at:string;updated_at:string;admin_read:boolean|null;first_reply:string|null}[];
};
const rate=(n:number,d:number)=>d>0?(100*n/d).toFixed(1)+"%":"—";
const date=(value:string)=>new Date(value).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"})+" UTC";
const names:Record<string,string>={kids_lesson:"Fountain Kids",language_lesson:"Language lesson unlock",text:"Standard AI request",deep:"Extended AI request",voice:"Voice request"};
const money=(minor:number,currency:string)=>new Intl.NumberFormat("en-GB",{style:"currency",currency:currency==="usd"?"USD":"GBP"}).format(minor/100);
function Stat({label,value,note}:{label:string;value:ReactNode;note:string}){
 return <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4"><p className="text-sm font-medium text-slate-600">{label}</p><p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{value}</p><p className="mt-1 text-xs text-slate-600">{note}</p></div>;
}
const cards="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3";
const table="w-full min-w-[640px] text-left text-sm";
const cell="p-2.5";
function Empty({children}:{children:ReactNode}){return <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{children}</p>}
export function BusinessOverview({report,support,environment}:{report:BusinessReport|null;support:SupportReport|null;environment:"live"|"test"}){
 return <>
 <section className="mt-6" aria-labelledby="customers-heading">
  <h2 id="customers-heading" className="text-xl font-bold">Customer growth & conversion</h2>
  <p className="mt-1 text-sm text-slate-600">Learning-wallet activity in the selected environment. Administrator accounts are excluded from customer metrics; unclassified accounts are shown separately. Wallets are not all website registrations.</p>
  {!report?<p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Customer report unavailable. Refresh to try again; missing figures are not zero.</p>:<>
   <div className={cards}>
    <Stat label="Customer learning wallets" value={report.customerWallets} note={report.newCustomerWallets30d+" created in the last 30 days"}/>
    <Stat label="Active customers" value={report.activeCustomers30d} note="Used a credit in the last 30 days"/>
    <Stat label="Paying customers" value={report.payingCustomers} note="Unique customers with a confirmed, non-refunded order"/>
    <Stat label="Free-to-paid conversion" value={rate(report.payingCustomers,report.customerWallets)} note="Paying customers ÷ customer wallets (lifetime)"/>
    <Stat label="Starter credits exhausted" value={report.exhaustedStarter} note={report.outOfCredits+" customer wallets have no free or paid balance"}/>
    <Stat label="Checkout customers" value={report.checkoutCustomers} note={report.checkoutOrders+" customer Stripe checkout sessions recorded"}/>
    <Stat label="Successful customer purchases" value={report.customerPaidOrders} note={report.customerPendingOrders+" pending · "+report.customerExpiredOrders+" expired"}/>
    <Stat label="Customer payment exceptions" value={report.customerRefundedOrders+report.customerReviewOrders} note={report.customerRefundedOrders+" refunded · "+report.customerReviewOrders+" under review"}/>
    <Stat label="Administrator activity" value={report.adminWallets} note={report.adminOrders+" admin orders · "+report.unclassifiedWallets+" wallets without a classified profile"}/>
   </div>
   <h3 className="mt-5 font-bold">Customer credit usage by feature</h3>
   {report.customerUsage.length===0?<Empty>No non-admin customer credit consumption recorded yet.</Empty>:<div className="mt-2 overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr><th className={cell}>Feature</th><th className={cell}>Requests</th><th className={cell}>Credits</th><th className={cell}>Learners</th></tr></thead><tbody>{report.customerUsage.map(r=><tr className="border-t" key={r.feature}><td className={cell}>{names[r.feature]??r.feature}</td><td className={cell}>{r.requests}</td><td className={cell}>{r.credits}</td><td className={cell}>{r.learners}</td></tr>)}</tbody></table></div>}
   <h3 className="mt-5 font-bold">Recent credit orders</h3>
   <p className="mt-1 text-sm text-slate-600">Latest 20 order records, including administrator activity. {report.allCheckoutOrders} checkout sessions · {report.allExpiredOrders} expired orders · {report.allRefundedOrders} refunded orders. Amounts are in the original charge currency, not converted revenue.</p>
   {report.recentOrders.length===0?<Empty>No credit orders recorded.</Empty>:<div className="mt-2 overflow-x-auto rounded-xl border bg-white"><table className={table}><thead className="bg-slate-50"><tr><th className={cell}>Customer</th><th className={cell}>Amount</th><th className={cell}>Credits</th><th className={cell}>Status</th><th className={cell}>Created / paid</th></tr></thead><tbody>{report.recentOrders.map(o=><tr className="border-t" key={o.id}><td className={cell}><p className="font-medium">{o.full_name||o.email||"Unknown account"}</p>{o.full_name&&o.email&&<p className="break-all text-xs text-slate-500">{o.email}</p>}<p className="text-xs text-slate-600">{o.role==="ADMIN"?"Admin account":o.role||"Unclassified"} · {o.id.slice(0,8)}</p></td><td className={cell}>{money(o.amount_pence,o.currency)}</td><td className={cell}>{o.credits}</td><td className={cell}><span className={"inline-block rounded-full px-2 py-1 text-xs font-semibold "+(o.status==="paid"?"bg-emerald-100 text-emerald-800":o.status==="expired"||o.status==="refunded"?"bg-slate-100 text-slate-700":"bg-amber-100 text-amber-900")}>{o.status}</span>{!o.checkout_created&&<p className="mt-1 text-xs text-slate-500">No Stripe session</p>}</td><td className={cell}>{date(o.created_at)}{o.paid_at&&<p className="text-xs text-slate-600">Paid {date(o.paid_at)}</p>}</td></tr>)}</tbody></table></div>}
  </>}
 </section>
 <section className="mt-6" aria-labelledby="support-heading">
  <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="support-heading" className="text-xl font-bold">Customer service report</h2><Link href="/admin/messages" className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white">Open support inbox</Link></div>
  <p className="mt-1 text-sm text-slate-600">Site-wide lifetime customer service records, including live tutoring. This report is not filtered by the credit environment{environment==="test"?" and is not test-only":""}.</p>
  {!support?<p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Support report unavailable. Refresh to try again.</p>:<>
   <div className={cards}>
    <Stat label="Support tickets" value={support.tickets} note={support.newTickets30d+" created in the last 30 days"}/>
    <Stat label="Resolved tickets" value={support.resolved} note={rate(support.resolved,support.tickets)+" resolution rate (resolved or closed)"}/>
    <Stat label="Outstanding tickets" value={support.outstanding} note={support.open+" open · "+support.pending+" pending"}/>
    <Stat label="Unread tickets" value={support.unread} note={support.highPriority+" outstanding high-priority tickets"}/>
    <Stat label="Awaiting first admin reply" value={support.awaitingFirstReply} note={support.overdueFirstReply+" unresolved tickets over 24 hours without a recorded admin reply"}/>
    <Stat label="Average first reply" value={support.avgFirstReplyHours===null?"—":support.avgFirstReplyHours.toFixed(1)+"h"} note={"Based on "+support.repliedTickets+" tickets with a recorded admin reply; manual/email replies may be missing"}/>
    <Stat label="Instant FAQ answers" value={support.faqAnswers} note="Recorded support widget events"/>
    <Stat label="AI support answers" value={support.aiAnswers} note="Recorded answer events, not verified resolutions"/>
    <Stat label="Human handoffs" value={support.handoffs} note="Recorded handoff events, not necessarily unique tickets"/>
   </div>
   <h3 className="mt-5 font-bold">Enquiry categories</h3>
   {support.categories.length===0?<Empty>No support categories recorded.</Empty>:<div className="mt-2 overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr><th className={cell}>Category</th><th className={cell}>Tickets</th><th className={cell}>Outstanding</th></tr></thead><tbody>{support.categories.map(c=><tr className="border-t" key={c.category}><td className={cell}>{c.category}</td><td className={cell}>{c.tickets}</td><td className={cell}>{c.outstanding}</td></tr>)}</tbody></table></div>}
   <h3 className="mt-5 font-bold">Outstanding enquiries</h3>
   {support.recentOutstanding.length===0?<Empty>No outstanding tickets.</Empty>:<div className="mt-2 overflow-x-auto rounded-xl border bg-white"><table className={table}><thead className="bg-slate-50"><tr><th className={cell}>Reference</th><th className={cell}>Category</th><th className={cell}>Status</th><th className={cell}>Opened</th><th className={cell}>First reply</th></tr></thead><tbody>{support.recentOutstanding.map((t,i)=><tr className="border-t" key={t.ticket_number??i}><td className={cell}>{t.ticket_number??"—"}</td><td className={cell}>{t.category}</td><td className={cell}>{t.status} · {t.priority}{!t.admin_read?" · unread":""}</td><td className={cell}>{date(t.created_at)}</td><td className={cell}>{t.first_reply?date(t.first_reply):"Awaiting"}</td></tr>)}</tbody></table></div>}
  </>}
 </section>
 </>;
}

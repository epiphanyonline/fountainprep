"use client";
import Link from "next/link";
import PrivateTopicChat from "./PrivateTopicChat";
export default function FinanceQuestionPage({liveEnabled,topic}:{liveEnabled:boolean;topic?:string}){
 return <main className="mx-auto max-w-3xl px-4 py-5 text-slate-900"><Link className="text-sm font-semibold text-violet-800" href="/global?learn=finance">← Financial Literacy Centre</Link><h1 className="mt-3 text-2xl font-bold">Ask a finance question</h1><p className="mb-4 mt-1 text-sm text-slate-600">Learn about money, investing concepts and financial planning through clear explanations and examples.</p><PrivateTopicChat title="Finance learning assistant" context={{kind:"general",subject:"financial-literacy"}} initialQuestion={topic?"Explain "+topic+" with a practical example.":""} suggestions={["How does compound interest work?","Explain the main asset classes.","How does inflation affect purchasing power?","What is diversification?"]} liveEnabled={liveEnabled}/><p className="mt-3 text-xs text-slate-500">Educational information only, not personalised investment advice. Rates and regulations can change.</p></main>;
}

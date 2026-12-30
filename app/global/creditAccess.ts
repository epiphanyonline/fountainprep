export type CreditSnapshot={
 source:"wallet"|"pilot";
 remaining:number;
 usable:number;
 requestsRemaining:number;
 purchasesEnabled:boolean;
 reviewRequired:boolean;
 capacityNotice:string|null;
};
export type CreditState={status:"loading"}|{status:"unavailable"}|{status:"ready";credit:CreditSnapshot};
export type CreditBlock="loading"|"unavailable"|"review"|"balance"|"capacity"|null;
const nonnegative=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
export function parseCreditSnapshot(value:unknown):CreditSnapshot|null{
 if(!value||typeof value!=="object")return null;
 const body=value as Record<string,unknown>,raw=body.trialCredits;
 if((body.source!=="wallet"&&body.source!=="pilot")||!raw||typeof raw!=="object"||!nonnegative(body.remaining))return null;
 const credit=raw as Record<string,unknown>;
 if(!nonnegative(credit.remaining))return null;
 if(body.source==="wallet"&&(!nonnegative(credit.usable)||typeof credit.purchasesEnabled!=="boolean"||typeof credit.reviewRequired!=="boolean"))return null;
 const usable=body.remaining===0?0:body.source==="wallet"?Math.min(credit.remaining,credit.usable as number):credit.remaining;
 return {source:body.source,remaining:credit.remaining,usable,requestsRemaining:body.remaining,purchasesEnabled:body.source==="wallet"&&credit.purchasesEnabled===true,reviewRequired:credit.reviewRequired===true,capacityNotice:typeof credit.capacityNotice==="string"?credit.capacityNotice:null};
}
export function creditBlock(state:CreditState|null,cost:number):CreditBlock{
 if(!state)return null; // Non-global learning experiences must remain independent.
 if(state.status==="loading")return "loading";
 if(state.status==="unavailable")return "unavailable";
 const c=state.credit;
 if(c.reviewRequired)return "review";
 if(c.requestsRemaining===0)return "capacity";
 if(c.remaining<cost)return "balance";
 if(c.usable<cost)return "capacity";
 return null;
}
export function creditNotice(state:CreditState|null,cost:number){
 const block=creditBlock(state,cost);
 if(!block)return null;
 if(block==="loading")return {title:"Checking your AI credits…",description:"",action:"none"} as const;
 if(block==="unavailable")return {title:"Credit balance unavailable",description:"Refresh your balance before sending another AI request. Your question or answer stays on this screen.",action:"refresh"} as const;
 if(state?.status!=="ready")return null;
 const c=state.credit;
 if(block==="review")return {title:"Your wallet needs payment review",description:"Contact Fountain Prep support before buying or using more credits. Free practice remains available.",action:"support"} as const;
 if(block==="capacity")return {title:"AI usage limit reached",description:(c.capacityNotice??"Your AI request allowance is temporarily unavailable. Your remaining credits stay in your wallet.")+(c.remaining===0?" You also have no AI credits remaining; wait for capacity to reset before topping up.":"")+" You can continue free practice.",action:"refresh"} as const;
 if(c.source==="pilot")return {title:"Not enough pilot credits",description:"You can still use guided lessons and free practice.",action:"none"} as const;
 return {title:c.remaining===0?"You’re out of AI credits":`You have ${c.remaining} credit${c.remaining===1?"":"s"} remaining`,description:c.remaining===0?(c.purchasesEnabled?"Your free starter allowance has been used. Buy more credits to continue AI tutoring, conversations and personalised feedback. Free practice is still available. The credit shop opens in a new tab so you can return to this session.":"Your AI credit balance is zero. "+(c.capacityNotice??"Credit purchases are temporarily unavailable.")+" Free practice is still available."):`This feature requires ${cost} credits. ${c.purchasesEnabled?"Buy more credits, or choose a standard reply where available.":(c.capacityNotice??"Top-ups are currently unavailable.")}`,action:c.purchasesEnabled?"buy":"refresh"} as const;
}

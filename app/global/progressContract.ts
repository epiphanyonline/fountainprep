export type ProgressResult={scope:string;item:string;correct:number;total:number};
const id=/^[A-Za-z0-9:_-]{1,120}$/;
const allowedPrefixes=["study:","exam-centre:","language:","mock:","interview:","ayo:"];
export function parseProgress(raw:unknown):ProgressResult|null {
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
 const {scope,item,correct,total}=raw as Record<string,unknown>;
 if(typeof scope!=="string"||!id.test(scope)||!allowedPrefixes.some(p=>scope.startsWith(p))||typeof item!=="string"||!id.test(item)||["__proto__","prototype","constructor"].includes(item))return null;
 if(typeof total!=="number"||!Number.isInteger(total)||total<1||total>1000||typeof correct!=="number"||!Number.isInteger(correct)||correct<0||correct>total)return null;
 return {scope,item,correct,total};
}

// Only numeric usage metadata is retained, never prompts, replies or recordings.
export type GatewayCost={model:string;generationId?:string;costUsd?:number;inputTokens?:number;outputTokens?:number};
const obj=(x:unknown):Record<string,unknown>=>x&&typeof x==="object"&&!Array.isArray(x)?x as Record<string,unknown>:{};
function count(x:unknown){return typeof x==="number"&&Number.isSafeInteger(x)&&x>=0?x:undefined;}
function money(x:unknown){if(typeof x==="string"&&!/^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(x))return undefined;if(typeof x!=="string"&&typeof x!=="number")return undefined;const n=Number(x);return Number.isFinite(n)&&n>=0&&n<1000?n:undefined;}
function identifier(x:unknown){return typeof x==="string"&&/^[A-Za-z0-9/._:-]{1,180}$/.test(x)?x:undefined;}
export function gatewayCost(payload:unknown,model:string):GatewayCost{
 const p=obj(payload),choice=Array.isArray(p.choices)?obj(p.choices[0]):{},message=obj(choice.message??choice.delta),gateway=obj(obj(message.provider_metadata).gateway),usage=obj(p.usage);
 const cost=money(gateway.gatewayCost)??(money(gateway.cost)!==undefined?money(gateway.cost)!+(money(gateway.surchargeCost)??0):money(usage.cost));
 return {model,generationId:identifier(gateway.generationId)??identifier(p.id),costUsd:cost,inputTokens:count(usage.prompt_tokens),outputTokens:count(usage.completion_tokens)};
}
export function mergeGatewayCost(previous:GatewayCost|undefined,next:GatewayCost):GatewayCost{
 return {model:next.model,generationId:next.generationId??previous?.generationId,costUsd:next.costUsd??previous?.costUsd,inputTokens:next.inputTokens??previous?.inputTokens,outputTokens:next.outputTokens??previous?.outputTokens};
}

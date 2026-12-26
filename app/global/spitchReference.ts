import {createHash} from "node:crypto";
const voices={yoruba:{code:"yo",voice:"sade"},igbo:{code:"ig",voice:"ngozi"},hausa:{code:"ha",voice:"amina"}} as const;
type Language=keyof typeof voices;
export const MAX_REFERENCE_BYTES=500_000;
export function referencePreparationEnabled(env:Record<string,string|undefined>){
 return env.VERCEL_ENV==="production"&&env.FOUNTAIN_GLOBAL_SPITCH_TRIAL_ENABLED==="true"&&Boolean(env.SPITCH_API_KEY);
}
export function referenceCandidate(language:string,text:string){
 if(!Object.hasOwn(voices,language))return undefined;
 const phrase=text.normalize("NFC").trim();
 if(!phrase||phrase.length>180||/[\x00-\x1f]/.test(phrase))return undefined;
 const {code,voice}=voices[language as Language];
 return {id:createHash("sha256").update([language,phrase,voice,"v1"].join("\0")).digest("hex"),language:language as Language,code,voice,text:phrase};
}
export function trialBalanceAllowed(raw:unknown){
 if(!raw||typeof raw!=="object")return false;
 const {amount,currency}=raw as {amount?:unknown;currency?:unknown};
 if(typeof currency!=="string"||currency.toUpperCase()!=="USD"||!(typeof amount==="number"||typeof amount==="string"&&/^\d+(\.\d+)?$/.test(amount)))return false;
 const value=Number(amount);
 return Number.isFinite(value)&&value>=0.03&&value<=1;
}
export function isReferenceMp3(bytes:Uint8Array){
 return bytes.length>=128&&bytes.length<=MAX_REFERENCE_BYTES&&((bytes[0]===73&&bytes[1]===68&&bytes[2]===51)||(bytes[0]===255&&(bytes[1]&224)===224));
}

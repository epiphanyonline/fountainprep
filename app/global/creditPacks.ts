export const CREDIT_PACKS=[
 {id:"starter",credits:40,amount:299,label:"40 credits"},
 {id:"plus",credits:120,amount:699,label:"120 credits"},
 {id:"max",credits:300,amount:1499,label:"300 credits"},
] as const;
export type CreditPackId=typeof CREDIT_PACKS[number]["id"];
export function creditPack(id:unknown){return CREDIT_PACKS.find(p=>p.id===id);}
export const STARTER_CREDITS=10;
export const CREDIT_PRICING={text:1,deep:2,voice:2} as const;
export function creditPrice(amount:number){return "£"+(amount/100).toFixed(2);}
export const PAYMENT_TYPE="fountain_global_credit";
export function validUuid(id:unknown):id is string{return typeof id==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);}

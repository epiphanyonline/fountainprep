export const CREDIT_PACKS=[
 {id:"starter",credits:40,amount:299,label:"40 credits"},
 {id:"plus",credits:120,amount:699,label:"120 credits"},
 {id:"max",credits:300,amount:1499,label:"300 credits"},
] as const;
export type CreditPackId=typeof CREDIT_PACKS[number]["id"];
export type CreditCurrency="gbp"|"usd";
export const USD_CREDIT_PRICES={starter:399,plus:999,max:2199} as const;
export function isCreditCurrency(value:unknown):value is CreditCurrency{return value==="gbp"||value==="usd";}
export function creditPack(id:unknown,currency:CreditCurrency="gbp"){
 const pack=CREDIT_PACKS.find(p=>p.id===id);
 return pack?{...pack,amount:currency==="usd"?USD_CREDIT_PRICES[pack.id]:pack.amount}:undefined;
}
export function creditSalesCurrency(pilot:boolean,env:Record<string,string|undefined>):CreditCurrency{
 return !pilot&&env.FOUNTAIN_GLOBAL_USD_CREDIT_PRICING==="true"?"usd":"gbp";
}
export const STARTER_CREDITS=10;
export const CREDIT_PRICING={text:1,deep:2,voice:2} as const;
export function creditPrice(amount:number,currency:CreditCurrency="gbp"){return (currency==="usd"?"US$":"£")+(amount/100).toFixed(2);}
export const PAYMENT_TYPE="fountain_global_credit";
export function validUuid(id:unknown):id is string{return typeof id==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);}

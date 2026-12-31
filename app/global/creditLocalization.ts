import type {CreditPackId} from "./creditPacks";

export type CreditDisplayCurrency="GBP"|"USD"|"CAD"|"AUD"|"EUR";
export function creditLocalizationEnabled(mode:"test"|"live",pilot:boolean,env:Record<string,string|undefined>):boolean{
 return !pilot&&(mode==="test"||env.FOUNTAIN_GLOBAL_LOCAL_CREDIT_PRICING==="true");
}
const euroCountries=new Set(["AT","BE","BG","CY","DE","EE","ES","FI","FR","GR","HR","IE","IT","LT","LU","LV","MT","NL","PT","SI","SK"]);
function currencyForCountry(country:string):CreditDisplayCurrency{
 switch(country.toUpperCase()){case "US":return "USD";case "CA":return "CAD";case "AU":return "AUD";default:return euroCountries.has(country.toUpperCase())?"EUR":"GBP";}
}
export function creditDisplayCurrency(headers:Headers):CreditDisplayCurrency{
 const country=headers.get("x-vercel-ip-country")?.trim();
 if(country&&/^[A-Z]{2}$/i.test(country)&&country.toUpperCase()!=="XX")return currencyForCountry(country);
 // Browser language is an imperfect fallback; no precise location is requested.
 const language=headers.get("accept-language")?.split(",")[0]?.split(";")[0]?.trim();
 if(language){try{return currencyForCountry(new Intl.Locale(language).region??"");}catch{/* unsupported preference */}}
 return "GBP";
}
// Indicative merchandising estimates only. Stripe calculates the actual local
// currency total at checkout; these numbers NEVER enter payment verification.
const estimates:Record<Exclude<CreditDisplayCurrency,"GBP">,Record<CreditPackId,number>>={
 USD:{starter:399,plus:949,max:1999},CAD:{starter:599,plus:1299,max:2799},
 AUD:{starter:599,plus:1399,max:2999},EUR:{starter:349,plus:849,max:1799},
};
export function creditLocalEstimate(pack:CreditPackId,currency:CreditDisplayCurrency):string|null{
 if(currency==="GBP"||!Object.hasOwn(estimates,currency))return null;
 return new Intl.NumberFormat("en-GB",{style:"currency",currency,currencyDisplay:"code"}).format(estimates[currency][pack]/100);
}

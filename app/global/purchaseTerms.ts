import type {CreditCurrency} from "./creditPacks";
export const CREDIT_TERMS_VERSION="2026-12-credit-purchase-v2";
export const USD_CREDIT_TERMS_VERSION="2026-12-credit-purchase-v3-usd";
export function creditTermsVersion(currency:CreditCurrency){return currency==="usd"?USD_CREDIT_TERMS_VERSION:CREDIT_TERMS_VERSION;}
export function acceptedCreditTerms(value:unknown,version:string=CREDIT_TERMS_VERSION):boolean{
 if(!value||typeof value!=="object")return false;
 const input=value as Record<string,unknown>;
 return input.termsVersion===version&&input.acceptedTerms===true;
}

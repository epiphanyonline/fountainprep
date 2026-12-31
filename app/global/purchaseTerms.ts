export const CREDIT_TERMS_VERSION="2026-12-credit-purchase-v2";
export const LOCAL_CREDIT_TERMS_VERSION="2026-12-credit-purchase-v3-local";
export function creditTermsVersion(localized:boolean){return localized?LOCAL_CREDIT_TERMS_VERSION:CREDIT_TERMS_VERSION;}
export function acceptedCreditTerms(value:unknown,version:string=CREDIT_TERMS_VERSION):boolean{
 if(!value||typeof value!=="object")return false;
 const input=value as Record<string,unknown>;
 return input.termsVersion===version&&input.acceptedTerms===true;
}

export const CREDIT_TERMS_VERSION="2026-12-credit-purchase-v1";
export function acceptedCreditTerms(value:unknown):boolean{
 if(!value||typeof value!=="object")return false;
 const input=value as Record<string,unknown>;
 return input.termsVersion===CREDIT_TERMS_VERSION&&input.acceptedTerms===true;
}

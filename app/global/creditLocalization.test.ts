import {describe,expect,it} from "vitest";
import {creditDisplayCurrency,creditLocalEstimate,creditLocalizationEnabled} from "./creditLocalization";
import {acceptedCreditTerms,creditTermsVersion} from "./purchaseTerms";
describe("credit-local pricing",()=>{
 it("uses country before browser language",()=>{
  for(const [country,currency] of [["US","USD"],["CA","CAD"],["AU","AUD"],["GB","GBP"],["DE","EUR"],["NG","GBP"]]){
   expect(creditDisplayCurrency(new Headers({"x-vercel-ip-country":country,"accept-language":"en-US"}))).toBe(currency);
  }
 });
 it("uses language fallback and defaults to pounds",()=>{
  expect(creditDisplayCurrency(new Headers({"accept-language":"en-CA,en;q=0.9"}))).toBe("CAD");
  expect(creditDisplayCurrency(new Headers({"accept-language":"en"}))).toBe("GBP");
  expect(creditDisplayCurrency(new Headers())).toBe("GBP");
 });
 it("has indicative prices only outside GBP",()=>{
  expect(creditLocalEstimate("starter","GBP")).toBeNull();
  expect(creditLocalEstimate("starter","USD")).toMatch(/3\.99/);
  expect(creditLocalEstimate("plus","CAD")).toMatch(/12\.99/);
 });
 it("is off in production unless explicitly enabled, and leaves the GBP pilot alone",()=>{
  expect(creditLocalizationEnabled("test",false,{})).toBe(true);
  expect(creditLocalizationEnabled("live",false,{})).toBe(false);
  expect(creditLocalizationEnabled("live",false,{FOUNTAIN_GLOBAL_LOCAL_CREDIT_PRICING:"true"})).toBe(true);
  expect(creditLocalizationEnabled("live",true,{FOUNTAIN_GLOBAL_LOCAL_CREDIT_PRICING:"true"})).toBe(false);
 });
 it("requires the correct terms for the selected checkout mode",()=>{
  const terms={acceptedTerms:true,termsVersion:creditTermsVersion(true)};
  expect(acceptedCreditTerms(terms,creditTermsVersion(true))).toBe(true);
  expect(acceptedCreditTerms(terms,creditTermsVersion(false))).toBe(false);
 });
});

import {describe,expect,it} from "vitest";
import {CREDIT_PACKS,creditPack,creditPrice,creditSalesCurrency} from "./creditPacks";
import {acceptedCreditTerms,creditTermsVersion} from "./purchaseTerms";
describe("worldwide USD credit pricing",()=>{
 it("keeps old packs and assigns fixed USD amounts",()=>{
  expect(CREDIT_PACKS.map(p=>[p.credits,p.amount])).toEqual([[40,299],[120,699],[300,1499]]);
  expect(CREDIT_PACKS.map(p=>[p.credits,creditPack(p.id,"usd")?.amount])).toEqual([[40,399],[120,999],[300,2199]]);
  expect(creditPrice(399,"usd")).toBe("US$3.99");
  expect(creditPrice(299,"gbp")).toBe("£2.99");
 });
 it("requires deliberate activation and excludes the GBP pilot",()=>{
  expect(creditSalesCurrency(false,{})).toBe("gbp");
  expect(creditSalesCurrency(false,{FOUNTAIN_GLOBAL_USD_CREDIT_PRICING:"true"})).toBe("usd");
  expect(creditSalesCurrency(true,{FOUNTAIN_GLOBAL_USD_CREDIT_PRICING:"true"})).toBe("gbp");
 });
 it("does not accept GBP terms for a USD checkout",()=>{
  const terms={acceptedTerms:true,termsVersion:creditTermsVersion("usd")};
  expect(acceptedCreditTerms(terms,creditTermsVersion("usd"))).toBe(true);
  expect(acceptedCreditTerms(terms,creditTermsVersion("gbp"))).toBe(false);
 });
});

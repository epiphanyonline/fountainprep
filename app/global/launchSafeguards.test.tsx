import {renderToStaticMarkup} from "react-dom/server";
import {describe,it,expect,vi} from "vitest";
import {acknowledged,GLOBAL_ACK_VERSION,readCapacity,sharedCapacityAvailable,usableCredits,validCapacity} from "./launchSafeguards";
import {acceptedCreditTerms,CREDIT_TERMS_VERSION} from "./purchaseTerms";
import CreditPurchaseInformation from "./CreditPurchaseInformation";
import LearningAccess from "./LearningAccess";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
const capacity={dailyRequests:50,used:0,personalRemaining:50,sharedDailyRemaining:100,sharedMonthlyRemaining:1500,starterPoolRemaining:150};
describe("release protection",()=>{
 it("recognizes current version only and separates test from live acknowledgements",async()=>{
  const maybeSingle=vi.fn().mockResolvedValue({data:{version:GLOBAL_ACK_VERSION},error:null});
  const eq=vi.fn().mockReturnThis(),select=vi.fn().mockReturnThis();
  const user={id:"verified",db:{from:vi.fn().mockReturnValue({eq,select,maybeSingle})}} as never;
  expect(await acknowledged(user,"live")).toBe(true);
  expect(eq).toHaveBeenCalledWith("environment","live");
  expect(eq).toHaveBeenCalledWith("version",GLOBAL_ACK_VERSION);
  maybeSingle.mockResolvedValueOnce({data:null,error:null});
  expect(await acknowledged(user,"test")).toBe(false);
  expect(eq).toHaveBeenCalledWith("environment","test");
  maybeSingle.mockResolvedValueOnce({data:null,error:{message:"unavailable"}});
  expect(await acknowledged(user,"live")).toBe(false);
 });
 it("does not treat a depleted free pool as removing purchased credits",()=>{
  expect(usableCredits(7,170,{...capacity,starterPoolRemaining:0})).toBe(170);
  expect(usableCredits(7,170,{...capacity,starterPoolRemaining:2})).toBe(172);
  expect(sharedCapacityAvailable({...capacity,starterPoolRemaining:0})).toBe(true);
 });
 it("pauses new purchases when monthly or daily shared capacity is depleted",()=>{
  expect(sharedCapacityAvailable(capacity)).toBe(true);
  expect(sharedCapacityAvailable({...capacity,sharedDailyRemaining:0})).toBe(false);
  expect(sharedCapacityAvailable({...capacity,sharedMonthlyRemaining:0})).toBe(false);
  expect(usableCredits(7,170,{...capacity,sharedMonthlyRemaining:0})).toBe(0);
 });
 it("fails closed on capacity API errors and malformed data",async()=>{
  const rpc=vi.fn().mockResolvedValueOnce({data:capacity,error:null}).mockResolvedValueOnce({data:{},error:null}).mockResolvedValueOnce({data:capacity,error:{}});
  const user={id:"verified",db:{rpc}} as never;
  expect(await readCapacity(user,"test")).toEqual(capacity);
  expect(rpc).toHaveBeenCalledWith("fountain_global_capacity",{p_user_id:"verified",p_environment:"test"});
  expect(await readCapacity(user,"live")).toBeNull();
  expect(await readCapacity(user,"live")).toBeNull();
  expect(validCapacity({...capacity,sharedDailyRemaining:-1})).toBe(false);
 });
 it("requires explicit current purchase acknowledgement",()=>{
  expect(acceptedCreditTerms({termsVersion:CREDIT_TERMS_VERSION,acceptedTerms:true})).toBe(true);
  for(const invalid of [null,{}, {termsVersion:"old",acceptedTerms:true},{termsVersion:CREDIT_TERMS_VERSION,acceptedTerms:false},{termsVersion:CREDIT_TERMS_VERSION,acceptedTerms:"true"}])expect(acceptedCreditTerms(invalid)).toBe(false);
 });
 it("renders accessible opt-in controls and cancellation information without pre-checking",()=>{
  const access=renderToStaticMarkup(<LearningAccess preview/>);
  expect(access).toContain("aged 18 or over");expect(access).toContain("Children must not chat with the AI");expect(access).toContain("Administrator preview");
  expect(access).not.toContain('checked=""');
  expect(access).toContain("disabled");
  const purchase=renderToStaticMarkup(<CreditPurchaseInformation preview accepted={false} onChange={()=>{}}/>);
  expect(purchase).toContain("no real payment");expect(purchase).toContain("14 days");expect(purchase).not.toContain('checked=""');
 });
});

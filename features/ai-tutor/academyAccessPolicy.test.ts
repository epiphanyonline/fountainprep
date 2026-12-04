import {describe,it,expect} from "vitest";
import {academyLearningAccess,graduationAvailability} from "./academyAccessPolicy";
import type {AcademySubscriptionAccess} from "@/app/fountaintalk/services/subscriptionAccess";
const now=Date.parse("2026-12-01T00:00:00Z");
const access:AcademySubscriptionAccess={plan:{id:"professional",name:"Professional",description:null,billingInterval:"month",priceGbpPence:4999,includedLearnerCount:1,accessTier:"professional",academyAccess:["all"],marketplaceDiscountPercent:0,certificateAccess:true,professionalFeatures:true},status:"active",subscriptionId:"test",learnerCovered:true,currentPeriodEnd:"2027-01-01T00:00:00Z",trialEndsAt:null,cancelAtPeriodEnd:false};
describe("academy access",()=>{
 it("grants professional benefits to a covered active learner",()=>expect(academyLearningAccess(access,"professional-education",now).professional).toBe(true));
 it("preserves free access without a subscription",()=>expect(academyLearningAccess(null,"professional-education",now)).toEqual({foundation:true,advanced:false,professional:false,certificateAccess:false}));
 it("denies expired, uncovered and incomplete subscriptions",()=>{
 for(const candidate of [{...access,currentPeriodEnd:"2026-11-01"},{...access,learnerCovered:false},{...access,status:"incomplete" as const}])expect(academyLearningAccess(candidate,"professional-education",now).advanced).toBe(false);
 });
 it("denies excluded academies",()=>expect(academyLearningAccess({...access,plan:{...access.plan,academyAccess:["personal-finance"]}},"professional-education",now).professional).toBe(false));
 it("requires graduation evidence separately",()=>{
 expect(graduationAvailability(null)).toBe(false);
 expect(graduationAvailability({certificateId:"",completedAt:"2026-11-01"})).toBe(false);
 expect(graduationAvailability({certificateId:"FP-test",completedAt:"2026-11-01"})).toBe(true);
 });
});

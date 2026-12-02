import {AYO_FEATURES,type AyoFeature,pilotEntitlement} from "./pilotEntitlements";
export type VerifiedSubscription={userId:string;status:string;productId:string;expiresAt:string};
export type PlanPolicy={productId:string;features:readonly AyoFeature[];dailyRequests:number};
export type SubscriptionAccess={source:"pilot"|"subscription";features:readonly AyoFeature[];dailyRequests:number};
export function resolveSubscriptionAccess(input:{userId:string;pilotUsers?:string;commercialEnabled:boolean;subscription?:VerifiedSubscription;plans:readonly PlanPolicy[];now:number}):SubscriptionAccess|null{
 const pilot=pilotEntitlement(input.userId,input.pilotUsers);
 if(pilot)return {source:"pilot",features:pilot.features,dailyRequests:pilot.dailyRequests};
 if(!input.commercialEnabled||!input.userId||!Number.isFinite(input.now))return null;
 const sub=input.subscription;
 if(!sub||sub.userId!==input.userId||sub.status!=="active"||!(Date.parse(sub.expiresAt)>input.now))return null;
 const plan=input.plans.find(p=>p.productId===sub.productId);
 if(!plan||!Number.isSafeInteger(plan.dailyRequests)||plan.dailyRequests<=0||!plan.features.length||!plan.features.every(f=>AYO_FEATURES.includes(f)))return null;
 return {source:"subscription",features:[...new Set(plan.features)],dailyRequests:plan.dailyRequests};
}
// Inputs must originate from verified server-side billing records and server configuration.
// No commercial product mapping or payment integration is enabled by this module.

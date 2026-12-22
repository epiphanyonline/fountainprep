import type {AcademySubscriptionAccess} from "@/app/fountaintalk/services/subscriptionAccess";

export function academyLearningAccess(access:AcademySubscriptionAccess|null,academyCode:string,now:number){
 const free={foundation:true,advanced:false,professional:false,certificateAccess:false};
 if(!access||!Number.isFinite(now)||!access.learnerCovered||!access.subscriptionId)return free;
 if(access.status!=="active"&&access.status!=="trialing")return free;
 const end=Date.parse(access.currentPeriodEnd??"");
 if(!(end>now))return free;
 if(access.status==="trialing"&&!(Date.parse(access.trialEndsAt??"")>now))return free;
 const plan=access.plan;
 if(!plan.academyAccess.includes("all")&&!plan.academyAccess.includes(academyCode))return free;
 const advanced=plan.accessTier==="premium"||plan.accessTier==="professional";
 return {foundation:true,advanced,professional:plan.accessTier==="professional"&&plan.professionalFeatures,certificateAccess:advanced&&plan.certificateAccess};
}

// Existing academy graduation records remain the authority for issuance.
// Sample AYO knowledge checks never create or replace a graduation record.
export function graduationAvailability(record:{certificateId:string;completedAt:string}|null){
 return Boolean(record?.certificateId?.trim()&&Number.isFinite(Date.parse(record.completedAt)));
}

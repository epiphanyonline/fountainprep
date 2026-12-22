import {runtimePilotSettings} from "./pilotEnvironment";
import {unifiedLiveAllowed} from "./unifiedPreviewBoundary";
import {pilotIdentity} from "./pilotIdentity";
import {pilotEntitlement} from "./pilotEntitlements";
export function textPilotUserAllowed(userId:string,allowlist:string|undefined):boolean {
 return pilotEntitlement(userId,allowlist)?.features.includes("text")===true;
}
export async function textPilotAccess(request:Request){
 if(!unifiedLiveAllowed({...runtimePilotSettings(process.env),enabled:process.env.FOUNTAIN_UNIFIED_AI_ENABLED==="true",accessVerified:process.env.FOUNTAIN_UNIFIED_ACCESS_VERIFIED==="true",budgetApproved:process.env.FOUNTAIN_UNIFIED_BUDGET_APPROVED==="true"}))throw Error("Pilot disabled");
 const access=await pilotIdentity(request);
 if(!textPilotUserAllowed(access.userId,process.env.AYO_TEXT_PILOT_USERS))throw Error("Not authorised");
 return access;
}

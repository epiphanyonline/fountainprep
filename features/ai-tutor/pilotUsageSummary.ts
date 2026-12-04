import {PILOT_ALLOWANCES,AYO_FEATURES} from "./pilotEntitlements";
export type UsageRow={scope:string;used:number};
export function pilotUsageSummary(rows:readonly UsageRow[]){
 const count=(scope:string)=>rows.find(r=>r.scope===scope&&Number.isSafeInteger(r.used)&&r.used>=0)?.used??0;
 const metric=(used:number,limit:number)=>({used,limit,remaining:Math.max(0,limit-used)});
 return {platform:metric(count("global"),PILOT_ALLOWANCES.platformDaily),features:AYO_FEATURES.map(feature=>({feature,...metric(count("feature:"+feature),PILOT_ALLOWANCES.featureDaily[feature])}))};
}

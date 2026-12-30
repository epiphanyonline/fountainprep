import type {SupabaseClient} from "@supabase/supabase-js";
export const GLOBAL_ACK_VERSION="2026-12-learning-access-v1";
type Mode="test"|"live";
type User={id:string;db:SupabaseClient};
export type Capacity={dailyRequests:number;used:number;personalRemaining:number;sharedDailyRemaining:number;sharedMonthlyRemaining:number;starterPoolRemaining:number};
export async function acknowledged(user:User,mode:Mode){
 const {data,error}=await user.db.from("fountain_global_release_acknowledgements").select("version").eq("user_id",user.id).eq("environment",mode).eq("version",GLOBAL_ACK_VERSION).maybeSingle();
 return !error&&data?.version===GLOBAL_ACK_VERSION;
}
export function validCapacity(value:unknown):value is Capacity{
 if(!value||typeof value!=="object")return false;
 const row=value as Record<string,unknown>;
 return ["dailyRequests","used","personalRemaining","sharedDailyRemaining","sharedMonthlyRemaining","starterPoolRemaining"].every(k=>Number.isSafeInteger(row[k])&&Number(row[k])>=0);
}
export async function readCapacity(user:User,mode:Mode):Promise<Capacity|null>{
 const {data,error}=await user.db.rpc("fountain_global_capacity",{p_user_id:user.id,p_environment:mode});
 return !error&&validCapacity(data)?data:null;
}
export function sharedCapacityAvailable(capacity:Capacity){return capacity.sharedDailyRemaining>0&&capacity.sharedMonthlyRemaining>0;}
export function usableCredits(free:number,paid:number,capacity:Capacity){return sharedCapacityAvailable(capacity)&&capacity.personalRemaining>0?Math.min(free,capacity.starterPoolRemaining)+paid:0;}

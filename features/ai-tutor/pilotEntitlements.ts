export const AYO_FEATURES = ["text","voice","vision"] as const;
export type AyoFeature = typeof AYO_FEATURES[number];
export const PILOT_ALLOWANCES = Object.freeze({userDaily:10,platformDaily:100,featureDaily:Object.freeze({text:60,voice:30,vision:10})});
export function parseAyoFeature(value:unknown):AyoFeature|null {
 return AYO_FEATURES.find(feature=>feature===value)??null;
}
// Commercial entitlements must come from a verified server-side subscription,
// never from client claims. No paid plans or billing changes are enabled here.
export type AyoEntitlement = {userId:string;source:"pilot";features:readonly AyoFeature[];dailyRequests:number};
export function pilotEntitlement(userId:string,allowlist:string|undefined):AyoEntitlement|null {
 if(!userId||!(allowlist??"").split(",").map(v=>v.trim()).filter(Boolean).includes(userId))return null;
 return {userId,source:"pilot",features:AYO_FEATURES,dailyRequests:PILOT_ALLOWANCES.userDaily};
}

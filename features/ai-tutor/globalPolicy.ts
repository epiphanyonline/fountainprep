/** Fail closed: only the explicitly authorised private production pilot, never all admins. */
type Env = Record<string, string | undefined>;
export function globalPilotEnabled(env: Env, now=Date.now()) {
  const deadline=Date.parse(env.FOUNTAIN_GLOBAL_PILOT_UNTIL ?? "");
  return env.FOUNTAIN_GLOBAL_PILOT_ENABLED==="true" &&
    (env.VERCEL_ENV==="production" || (env.VERCEL_ENV==="preview" && env.VERCEL_GIT_COMMIT_REF==="pilot/global-production")) &&
    env.NEXT_PUBLIC_SUPABASE_URL==="https://cxuizqygogdzhcehhbmc.supabase.co" &&
    Number.isFinite(deadline) && deadline>now && deadline-now<=7*86400000 &&
    Boolean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY && env.SUPABASE_SERVICE_ROLE_KEY && env.FOUNTAIN_GLOBAL_PILOT_USERS);
}
export function globalLiveEnabled(env: Env, now=Date.now()) {
  return globalPilotEnabled(env,now) && env.FOUNTAIN_GLOBAL_AI_ENABLED==="true";
}
export function globalUserAllowed(id: string, list?: string) {
  return /^[a-f0-9-]{36}$/i.test(id) && (list??"").split(",").some(v=>v.trim()===id);
}
export function safeGlobalOrigin(request: Request) {
  try {const origin=new URL(request.headers.get("origin")??""); return origin.protocol==="https:" && origin.origin===new URL(request.url).origin;} catch {return false;}
}

function globalProjectReady(env:Env){return env.NEXT_PUBLIC_SUPABASE_URL==="https://cxuizqygogdzhcehhbmc.supabase.co"&&Boolean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY&&env.SUPABASE_SERVICE_ROLE_KEY);}
export function globalPublicEnabled(env:Env){return env.VERCEL_ENV==="production"&&globalProjectReady(env)&&env.FOUNTAIN_GLOBAL_PUBLIC_ENABLED==="true"&&env.FOUNTAIN_GLOBAL_PUBLIC_POLICY_APPROVED==="true";}
export function globalReleasePreviewEnabled(env:Env){return env.VERCEL_ENV==="preview"&&env.VERCEL_GIT_COMMIT_REF==="pilot/global-production"&&globalProjectReady(env)&&env.FOUNTAIN_GLOBAL_RELEASE_PREVIEW_ENABLED==="true"&&Boolean(env.FOUNTAIN_GLOBAL_PILOT_USERS);}
export function globalWalletMode(env:Env):"test"|"live"|null{return globalPublicEnabled(env)?"live":globalReleasePreviewEnabled(env)?"test":null;}
export function globalPortalEnabled(env:Env,now=Date.now()){return globalPilotEnabled(env,now)||globalWalletMode(env)!==null;}
export function globalPortalLiveEnabled(env:Env,now=Date.now()){
 const mode=globalWalletMode(env);
 return mode==="live"?env.FOUNTAIN_GLOBAL_PUBLIC_AI_ENABLED==="true"&&env.FOUNTAIN_GLOBAL_PUBLIC_POLICY_APPROVED==="true":mode==="test"?env.FOUNTAIN_GLOBAL_PREVIEW_AI_ENABLED==="true":globalLiveEnabled(env,now);
}
export function globalPurchasesEnabled(env:Env){
 const mode=globalWalletMode(env);
 return mode==="test"? Boolean(env.STRIPE_SECRET_KEY?.match(/^(sk|rk)_test_/)):mode==="live"&&env.FOUNTAIN_GLOBAL_LIVE_PURCHASES_ENABLED==="true"&&env.FOUNTAIN_GLOBAL_STRIPE_EVENTS_VERIFIED==="true"&&globalPortalLiveEnabled(env)&&Boolean(env.STRIPE_SECRET_KEY?.match(/^(sk|rk)_live_/));
}

/** One fixed live order for the single approved pilot administrator. Public checkout remains closed. */
export function globalAdminCheckoutPilot(env:Env,user:{id:string;admin:boolean},now=Date.now()):string|null{
 if(globalWalletMode(env)!=="live"||globalPurchasesEnabled(env)||!globalPortalLiveEnabled(env)||!user.admin||!env.STRIPE_SECRET_KEY?.match(/^(sk|rk)_live_/))return null;
 const allowlist=(env.FOUNTAIN_GLOBAL_PILOT_USERS??"").split(",").map(v=>v.trim()).filter(Boolean);
 if(allowlist.length!==1||!globalUserAllowed(user.id,allowlist[0]))return null;
 const [order,deadline,...extra]=(env.FOUNTAIN_GLOBAL_LIVE_CHECKOUT_PILOT_ORDER??"").split("|");
 const expiry=Date.parse(deadline??"");
 if(extra.length||!(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(order))||!Number.isFinite(expiry)||expiry<=now||expiry-now>48*60*60*1000)return null;
 return order;
}

/** Paid audio feedback is separately gated until real audio is verified. */
export function globalAudioEnabled(env:Env){return globalPortalLiveEnabled(env)&&(globalWalletMode(env)!=="live"||env.FOUNTAIN_GLOBAL_PUBLIC_AUDIO_ENABLED==="true");}

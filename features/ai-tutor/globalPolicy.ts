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

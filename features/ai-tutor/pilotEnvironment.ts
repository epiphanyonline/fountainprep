import { isIntegratedMvpPreview } from "./previewScope";

const PRODUCTION_PROJECT = "cxuizqygogdzhcehhbmc";
export type PilotEnvironment = Record<string, string | undefined> & {
  VERCEL_ENV?: string;
  VERCEL_GIT_COMMIT_REF?: string;
  AYO_ISOLATED_TEST_APPROVED?: string;
  AYO_ISOLATED_SUPABASE_PROJECT_REF?: string;
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
};
/** Server-only operational gate: integration must target an explicitly reviewed, non-production project.
 * The flag is not authorization to provision infrastructure or apply SQL. It is set only after verification.
 */
export function isolatedIntegrationVerified(env: PilotEnvironment): boolean {
  const ref=env.AYO_ISOLATED_SUPABASE_PROJECT_REF;
  if (!isIntegratedMvpPreview(env.VERCEL_ENV,env.VERCEL_GIT_COMMIT_REF) || env.AYO_ISOLATED_TEST_APPROVED!=="true" || !ref || !/^[a-z0-9]{20}$/.test(ref) || ref===PRODUCTION_PROJECT) return false;
  // Exact canonical endpoint, no alternate host, credentials, path or fallback.
  return env.NEXT_PUBLIC_SUPABASE_URL===`https://${ref}.supabase.co` && Boolean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY && env.SUPABASE_SERVICE_ROLE_KEY);
}
export type PilotBranchSettings={environment?:string;branch?:string;isolatedVerified?:boolean;globalVerified?:boolean};
export function isReviewedPilotBranch(settings:PilotBranchSettings):boolean {
  return settings.globalVerified===true || settings.environment==="preview" && (settings.branch==="feature/unified-ai-tutor" || (isIntegratedMvpPreview(settings.environment,settings.branch) && settings.isolatedVerified===true));
}
export function runtimePilotSettings(env:PilotEnvironment):PilotBranchSettings {
  return {environment:env.VERCEL_ENV,branch:env.VERCEL_GIT_COMMIT_REF,isolatedVerified:isolatedIntegrationVerified(env)};
}

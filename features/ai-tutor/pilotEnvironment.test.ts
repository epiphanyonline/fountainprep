import {describe,it,expect} from "vitest";
import {isolatedIntegrationVerified,isReviewedPilotBranch,runtimePilotSettings,type PilotEnvironment} from "./pilotEnvironment";
import {unifiedLiveAllowed} from "./unifiedPreviewBoundary";
import {voicePreviewAllowed} from "./unifiedVoice";
import {visionAllowed} from "./visionAttachment";
const base:PilotEnvironment={VERCEL_ENV:"preview",VERCEL_GIT_COMMIT_REF:"integration/unified-mvp-december-2026",AYO_ISOLATED_TEST_APPROVED:"true",AYO_ISOLATED_SUPABASE_PROJECT_REF:"abcdefghijklmnopqrst",NEXT_PUBLIC_SUPABASE_URL:"https://abcdefghijklmnopqrst.supabase.co",NEXT_PUBLIC_SUPABASE_ANON_KEY:"synthetic-anon",SUPABASE_SERVICE_ROLE_KEY:"synthetic-service"};
describe("isolated integration pilot",()=>{
 it("accepts only a specifically approved non-production project on the integrated preview",()=>{expect(isolatedIntegrationVerified(base)).toBe(true);for(const patch of [{AYO_ISOLATED_TEST_APPROVED:"false"},{VERCEL_ENV:"production"},{VERCEL_GIT_COMMIT_REF:"main"},{NEXT_PUBLIC_SUPABASE_URL:"https://cxuizqygogdzhcehhbmc.supabase.co"},{NEXT_PUBLIC_SUPABASE_URL:"https://abcdefghijklmnopqrst.supabase.co/path"},{SUPABASE_SERVICE_ROLE_KEY:""},{AYO_ISOLATED_SUPABASE_PROJECT_REF:"cxuizqygogdzhcehhbmc",NEXT_PUBLIC_SUPABASE_URL:"https://cxuizqygogdzhcehhbmc.supabase.co"}])expect(isolatedIntegrationVerified({...base,...patch})).toBe(false);});
 it("still requires explicit per-feature and spending approval",()=>{const settings={...runtimePilotSettings(base),enabled:true,accessVerified:true,budgetApproved:true};for(const gate of [unifiedLiveAllowed,voicePreviewAllowed,visionAllowed]){expect(gate(settings)).toBe(true);expect(gate({...settings,isolatedVerified:false})).toBe(false);expect(gate({...settings,budgetApproved:false})).toBe(false);expect(gate({...settings,accessVerified:false})).toBe(false);expect(gate({...settings,enabled:false})).toBe(false);}expect(isReviewedPilotBranch({...settings,environment:"production"})).toBe(false);});
});

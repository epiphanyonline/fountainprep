import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import GlobalHome from "./GlobalHome";
import {globalPublicEnabled,globalReleasePreviewEnabled,globalWalletMode,globalPurchasesEnabled,globalAdminCheckoutPilot,globalPortalLiveEnabled,globalAudioEnabled} from "@/features/ai-tutor/globalPolicy";
const base={NEXT_PUBLIC_SUPABASE_URL:"https://cxuizqygogdzhcehhbmc.supabase.co",NEXT_PUBLIC_SUPABASE_ANON_KEY:"fake",SUPABASE_SERVICE_ROLE_KEY:"fake",FOUNTAIN_GLOBAL_PILOT_USERS:"admin",FOUNTAIN_GLOBAL_RELEASE_PREVIEW_ENABLED:"true",VERCEL_GIT_COMMIT_REF:"pilot/global-production",VERCEL_ENV:"preview"};
describe("commercial release gates",()=>{
 it("never uses a live Stripe key in preview or a test key in production",()=>{
  expect(globalReleasePreviewEnabled(base)).toBe(true);
  expect(globalWalletMode(base)).toBe("test");
  expect(globalPurchasesEnabled({...base,STRIPE_SECRET_KEY:"sk_test_placeholder"})).toBe(true);
  expect(globalPurchasesEnabled({...base,STRIPE_SECRET_KEY:"sk_live_placeholder"})).toBe(false);
  expect(globalPublicEnabled(base)).toBe(false);
  expect(globalPortalLiveEnabled(base)).toBe(false);
  const prod={...base,VERCEL_ENV:"production",FOUNTAIN_GLOBAL_PUBLIC_ENABLED:"true",FOUNTAIN_GLOBAL_PUBLIC_AI_ENABLED:"true",FOUNTAIN_GLOBAL_LIVE_PURCHASES_ENABLED:"true",FOUNTAIN_GLOBAL_PUBLIC_POLICY_APPROVED:"true",FOUNTAIN_GLOBAL_STRIPE_EVENTS_VERIFIED:"true"};
  expect(globalWalletMode(prod)).toBe("live");
  expect(globalPurchasesEnabled({...prod,STRIPE_SECRET_KEY:"sk_test_placeholder"})).toBe(false);
  expect(globalPurchasesEnabled({...prod,STRIPE_SECRET_KEY:"sk_live_placeholder"})).toBe(true);
  expect(globalPurchasesEnabled({...prod,FOUNTAIN_GLOBAL_LIVE_PURCHASES_ENABLED:undefined,STRIPE_SECRET_KEY:"sk_live_placeholder"})).toBe(false);
  expect(globalWalletMode({...prod,FOUNTAIN_GLOBAL_PUBLIC_ENABLED:undefined})).toBeNull();
  expect(globalPurchasesEnabled({...prod,STRIPE_SECRET_KEY:"sk_live_placeholder",FOUNTAIN_GLOBAL_STRIPE_EVENTS_VERIFIED:undefined})).toBe(false);
  expect(globalPortalLiveEnabled({...prod,FOUNTAIN_GLOBAL_PUBLIC_POLICY_APPROVED:undefined})).toBe(false);
  expect(globalAudioEnabled(prod)).toBe(false);
  expect(globalAudioEnabled({...prod,FOUNTAIN_GLOBAL_PUBLIC_AUDIO_ENABLED:"true"})).toBe(true);
 });
 it("permits one bounded administrator payment order without opening public checkout",()=>{
  const user={id:"11111111-1111-4111-8111-111111111111",admin:true};
  const order="22222222-2222-4222-8222-222222222222",now=Date.parse("2026-12-30T12:00:00Z");
  const env={...base,VERCEL_ENV:"production",FOUNTAIN_GLOBAL_PUBLIC_ENABLED:"true",FOUNTAIN_GLOBAL_PUBLIC_AI_ENABLED:"true",FOUNTAIN_GLOBAL_PUBLIC_POLICY_APPROVED:"true",FOUNTAIN_GLOBAL_LIVE_PURCHASES_ENABLED:"false",FOUNTAIN_GLOBAL_STRIPE_EVENTS_VERIFIED:"false",FOUNTAIN_GLOBAL_PILOT_USERS:user.id,FOUNTAIN_GLOBAL_LIVE_CHECKOUT_PILOT_ORDER:order+"|2026-12-31T12:00:00Z",STRIPE_SECRET_KEY:"sk_live_placeholder"};
  expect(globalPurchasesEnabled(env)).toBe(false);
  expect(globalAdminCheckoutPilot(env,user,now)).toBe(order);
  expect(globalAdminCheckoutPilot(env,{...user,admin:false},now)).toBeNull();
  expect(globalAdminCheckoutPilot(env,{...user,id:order},now)).toBeNull();
  expect(globalAdminCheckoutPilot({...env,FOUNTAIN_GLOBAL_PILOT_USERS:user.id+","+order},user,now)).toBeNull();
  expect(globalAdminCheckoutPilot({...env,VERCEL_ENV:"preview"},user,now)).toBeNull();
  expect(globalAdminCheckoutPilot({...env,STRIPE_SECRET_KEY:"sk_test_placeholder"},user,now)).toBeNull();
  expect(globalAdminCheckoutPilot({...env,FOUNTAIN_GLOBAL_LIVE_CHECKOUT_PILOT_ORDER:order+"|2027-01-05T00:00:00Z"},user,now)).toBeNull();
  expect(globalAdminCheckoutPilot(env,user,Date.parse("2026-12-31T12:00:00Z"))).toBeNull();
  expect(globalAdminCheckoutPilot({...env,FOUNTAIN_GLOBAL_LIVE_PURCHASES_ENABLED:"true",FOUNTAIN_GLOBAL_STRIPE_EVENTS_VERIFIED:"true"},user,now)).toBeNull();
 });
 it("keeps the six clean learning links and existing tutor path",()=>{
  const html=renderToStaticMarkup(<GlobalHome mode="test" root/>);
  expect(html).toContain("Start with 10 free credits");expect(html).toContain('style="color:#4c1d95"');expect(html).toContain("test credits only");expect(html).toContain("/global?learn=human");expect(html).toContain("/global?learn=credits");
 });
});

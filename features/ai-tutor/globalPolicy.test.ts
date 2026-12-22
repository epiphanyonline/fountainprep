import {describe,it,expect} from "vitest";
import {globalPilotEnabled,globalLiveEnabled,globalUserAllowed,safeGlobalOrigin} from "./globalPolicy";
const now=Date.parse("2026-12-22T12:00:00Z");
const env={VERCEL_ENV:"production",NEXT_PUBLIC_SUPABASE_URL:"https://cxuizqygogdzhcehhbmc.supabase.co",NEXT_PUBLIC_SUPABASE_ANON_KEY:"dummy",SUPABASE_SERVICE_ROLE_KEY:"dummy",FOUNTAIN_GLOBAL_PILOT_USERS:"11111111-1111-1111-1111-111111111111",FOUNTAIN_GLOBAL_PILOT_ENABLED:"true",FOUNTAIN_GLOBAL_PILOT_UNTIL:"2026-12-25T12:00:00Z"};
describe("global pilot boundary",()=>{
 it("requires all conditions and separate live AI switch",()=>{
  expect(globalPilotEnabled(env,now)).toBe(true);expect(globalLiveEnabled(env,now)).toBe(false);
  expect(globalLiveEnabled({...env,FOUNTAIN_GLOBAL_AI_ENABLED:"true"},now)).toBe(true);
  for(const key of Object.keys(env))expect(globalPilotEnabled({...env,[key]:undefined},now)).toBe(false);
 });
 it("rejects wrong project, expiry, arbitrary preview branches and long windows",()=>{
  expect(globalPilotEnabled({...env,NEXT_PUBLIC_SUPABASE_URL:"https://other.supabase.co"},now)).toBe(false);
  expect(globalPilotEnabled(env,now+4*86400000)).toBe(false);
  expect(globalPilotEnabled({...env,FOUNTAIN_GLOBAL_PILOT_UNTIL:"2027-01-01"},now)).toBe(false);
  expect(globalPilotEnabled({...env,VERCEL_ENV:"preview",VERCEL_GIT_COMMIT_REF:"other"},now)).toBe(false);
 });
 it("only permits exact authorised identity",()=>{
  expect(globalUserAllowed(env.FOUNTAIN_GLOBAL_PILOT_USERS,env.FOUNTAIN_GLOBAL_PILOT_USERS)).toBe(true);
  expect(globalUserAllowed("22222222-2222-2222-2222-222222222222",env.FOUNTAIN_GLOBAL_PILOT_USERS)).toBe(false);
  expect(globalUserAllowed("admin","admin")).toBe(false);
 });
 it("requires same HTTPS origin",()=>{
  expect(safeGlobalOrigin(new Request("https://fountainprep.com/global/api/session",{headers:{origin:"https://fountainprep.com"}}))).toBe(true);
  expect(safeGlobalOrigin(new Request("https://fountainprep.com/global/api/session",{headers:{origin:"https://other.example"}}))).toBe(false);
  expect(safeGlobalOrigin(new Request("https://fountainprep.com/global/api/session"))).toBe(false);
 });
});

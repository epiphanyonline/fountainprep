import { describe, expect, it } from "vitest";
import { deviceStorageKey, emptyDeviceProgress, parseDeviceProgress, recordDeviceProgress } from "./deviceProgress";
describe("opt-in device practice", () => {
  it("restores only known valid practice results and drops personal data", () => {
    const stored = JSON.stringify({version:1,results:{known:{correct:2,total:3,email:"not stored"},unknown:{correct:1,total:1},bad:{correct:5,total:2}},transcript:"not stored"});
    expect(parseDeviceProgress(stored,["known","bad"])).toEqual({version:1,results:{known:{correct:2,total:3}}});
  });
  it("fails closed on bad JSON or invalid versions", () => {
    expect(parseDeviceProgress("{broken",["a"])).toBeNull();
    expect(parseDeviceProgress('{"version":2,"results":{}}',["a"])).toBeNull();
  });
  it("updates only the selected learning module and rejects invalid scores or ids", () => {
    const initial=emptyDeviceProgress();
    const valid=recordDeviceProgress(initial,"module",{correct:1,total:2},["module"]);
    expect(valid.results.module).toEqual({correct:1,total:2});
    expect(recordDeviceProgress(valid,"module",{correct:3,total:2},["module"])).toBe(valid);
    expect(recordDeviceProgress(valid,"other",{correct:1,total:1},["module"])).toBe(valid);
    expect(recordDeviceProgress(valid,"__proto__",{correct:1,total:1},["__proto__"])).toBe(valid);
  });
  it("separates learning scopes", () => {
    expect(deviceStorageKey("primary-maths")).not.toBe(deviceStorageKey("secondary-science"));
    expect(()=>deviceStorageKey("../other")).toThrow();
  });
});

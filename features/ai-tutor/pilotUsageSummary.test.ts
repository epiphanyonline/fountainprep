import {describe,it,expect} from "vitest";
import {pilotUsageSummary} from "./pilotUsageSummary";
describe("pilot usage summary",()=>{
 it("excludes learner identities and reports remaining capacity",()=>{
 const result=pilotUsageSummary([{scope:"global",used:12},{scope:"feature:text",used:12},{scope:"user:private-id",used:4}]);
 expect(result.platform.remaining).toBe(88);
 expect(result.features.find(f=>f.feature==="text")?.remaining).toBe(48);
 expect(JSON.stringify(result)).not.toContain("private-id");
 });
 it("never reports negative remaining capacity",()=>expect(pilotUsageSummary([{scope:"global",used:101}]).platform.remaining).toBe(0));
});

import {describe,it,expect} from "vitest";
import {parseProgress} from "./progressContract";
describe("private progress contract",()=>{
 it("accepts only practice summaries and strips untrusted identifiers",()=>expect(parseProgress({scope:"study:academic-secondary-physics",item:"speed",correct:1,total:2,user_id:"another-user",audio:"private"})).toEqual({scope:"study:academic-secondary-physics",item:"speed",correct:1,total:2}));
 it("rejects invalid scopes and impossible scores",()=>{for(const input of [{scope:"unrelated",item:"a",correct:1,total:1},{scope:"mock:jamb",item:"constructor",correct:1,total:1},{scope:"mock:jamb",item:"a",correct:3,total:2}])expect(parseProgress(input)).toBeNull();});
});

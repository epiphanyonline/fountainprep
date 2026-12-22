import {describe,it,expect} from "vitest";
import {careerModule} from "./careerFoundations";
import {professionalCurriculum} from "./professionalCurriculum";
describe("career foundation practice",()=>{it("has a marked original case for every advertised role",()=>{expect(professionalCurriculum).toHaveLength(10);for(const role of professionalCurriculum){const module=careerModule(role.id)!;expect(module.method.length).toBeGreaterThan(20);expect(module.questions[0].options.find(x=>x.id===module.questions[0].correctId)).toBeDefined();}expect(careerModule("invalid")).toBeUndefined();});});

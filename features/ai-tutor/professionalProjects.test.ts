import {describe,it,expect} from "vitest";
import {professionalProjects,findProfessionalProject} from "./professionalProjects";
import {professionalCurriculum} from "./professionalCurriculum";
describe("professional workplace projects",()=>{
 it("covers each of the ten existing career pathways exactly once",()=>{
 expect(professionalProjects).toHaveLength(10);
 expect(professionalProjects.map(p=>p.id).sort()).toEqual(professionalCurriculum.map(p=>p.id).sort());
 });
 it("provides actionable fictional workplace tasks",()=>{
 for(const project of professionalProjects){expect(project.scenario.length).toBeGreaterThan(20);expect(project.tasks.length).toBeGreaterThanOrEqual(3);expect(project.tasks.every(task=>task.trim().length>0)).toBe(true);}
 });
 it("rejects unknown pathways",()=>expect(findProfessionalProject("unknown")).toBeUndefined());
});

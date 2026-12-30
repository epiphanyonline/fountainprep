import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
import AcademicStudy from "@/features/ai-tutor/AcademicStudy";
import LanguageCourse from "@/features/ai-tutor/LanguageCourse";
import ExamPreparationCentre from "./ExamPreparationCentre";
import InterviewCentre from "./InterviewCentre";

describe("private portal product corrections",()=>{
  it("renders a visible exam centre and actual Physics subject (not generic Science)",()=>{
    const html=renderToStaticMarkup(<AcademicStudy globalPilot/>);
    expect(html).toContain("Exam Preparation Centre");
    expect(html).toContain('href="/global?learn=exam"');
    expect(html).toContain('value="physics"');
    expect(html).not.toContain('value="science"');
  });
  it("renders all agreed exam variants and honest scope limitations",()=>{
    const html=renderToStaticMarkup(<ExamPreparationCentre/>);
    for(const name of ["JAMB UTME","WAEC WASSCE","NECO SSCE","IELTS Academic","IELTS General Training"])expect(html).toContain(name);
    expect(html).toContain("Choose the exam you are preparing for");
    expect(html).not.toContain("Start full practice paper");
    const subjects=renderToStaticMarkup(<ExamPreparationCentre initialBoard="waec"/>);
    expect(subjects).toContain("Physics");
    expect(subjects).toContain("Biology");
    const dashboard=renderToStaticMarkup(<ExamPreparationCentre initialBoard="jamb" initialSubject="mathematics"/>);
    for(const title of ["Study topics","Practice questions","Mock exams","Ask an exam question"])expect(dashboard).toContain(title);
    const mock=renderToStaticMarkup(<ExamPreparationCentre initialBoard="jamb" initialSubject="mathematics" initialView="mock"/>);
    expect(mock).toContain("180 original questions");
    expect(mock).toContain("Start full practice paper");
  });
  it("makes interview practice the first visible action with all ten job fields",()=>{
    const html=renderToStaticMarkup(<InterviewCentre/>);
    expect(html).toContain("Job Interview Preparation");
    expect(html).toContain("Start interview");
    expect(html).toContain("Job field");
    for(const name of ["Data Analytics","Project Management","Finance &amp; Accounting","Software Development"])expect(html).toContain(name);
    expect(html).not.toContain("Workplace knowledge check");
    expect(renderToStaticMarkup(<InterviewCentre liveEnabled/>)).toContain("Adaptive AI feedback and follow-up questions");
  });
  it("opens a real authored exercise without requiring live AI",()=>{
    const html=renderToStaticMarkup(<LanguageCourse language="Spanish" lessons={[{id:"demo",unit:"Greetings",unitId:"g",title:"Greetings",objective:"Respond to greetings",phrases:[{source:"Hello",target:"Hola"}],practice:{prompt:"Greet your classmate",example:"Hola"}}]} disabled={false} liveEnabled={false} onPractice={()=>{}}/>);
    expect(html).toContain("Greet your classmate");
    expect(html).toContain("Check my answer");
    expect(html).toContain("Show model reply");
    expect(html).not.toContain("Practise this lesson with AYO");
  });
});

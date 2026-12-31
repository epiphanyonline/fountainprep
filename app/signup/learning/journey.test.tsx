import {describe,it,expect,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
vi.mock("@/app/lib/supabase",()=>({supabase:{}}));
import LearningSignupForm from "./LearningSignupForm";
import styles from "./LearningSignupForm.module.css";
import PilotSession from "@/app/global/PilotSession";
import {DEFAULT_LEARNING_NEXT, destinationLabel, learningAccount, learningLoginHref, learningMetadata, learningNext, learningSignupHref} from "./journey";

describe("simplified AI registration",()=>{
  it("preserves a specific selected learning centre through signup and callback",()=>{
    for (const next of ["/global?learn=exam&board=ielts-academic&subject=reading","/global?learn=professional","/global?learn=language&language=yoruba","/global?learn=finance","/global?learn=academic","/global?learn=kids","/global?learn=credits"]) {
      expect(learningNext(next)).toBe(next);
      const signup=new URL(learningSignupHref(next),"https://www.fountainprep.com");
      expect(signup.pathname).toBe("/signup/learning");
      expect(signup.searchParams.get("next")).toBe(next);
      const callback=new URL(learningLoginHref(next,true),"https://www.fountainprep.com");
      expect(callback.pathname).toBe("/login");
      expect(callback.searchParams.get("next")).toBe(next);
      expect(callback.searchParams.get("welcome")).toBe("1");
    }
  });
  it("rejects external, malformed and live-booking destinations",()=>{
    for(const next of [null,"https://example.com","//example.com","/global/../admin","/global?learn=exam\\evil","/global?learn=exam\n","/global?learn=human","/parent/students?mode=booking","/academies/financial-literacy/start","/global#x"]) expect(learningNext(next)).toBeNull();
    expect(new URLSearchParams(learningSignupHref(null).split("?")[1]).get("next")).toBe(DEFAULT_LEARNING_NEXT);
  });
  it("enforces the parent account for Fountain Kids even on an adult entry link",()=>{
    const next="/global?learn=kids";
    expect(learningAccount(next,"adult")).toBe("PARENT");
    expect(learningMetadata(" Test Parent ",next,"ADULT_LEARNER","Africa/Lagos")).toEqual({role:"PARENT",account_type:"PARENT",full_name:"Test Parent",country:"Other",timezone:"Africa/Lagos"});
    const html=renderToStaticMarkup(<LearningSignupForm next={next} initialAccount="ADULT_LEARNER"/>);
    expect(html).toContain("Parent or guardian account");
    expect(html).not.toContain('name="learningAccount"');
    expect(html).toContain("Use your own name and email");
  });
  it("does not request unnecessary live-booking information on academic or career signup",()=>{
    const next="/global?learn=professional";
    expect(destinationLabel(next)).toBe("Job Interview Preparation");
    expect(learningMetadata("Test Learner",next,"ADULT_LEARNER","Europe/London")).toEqual({role:"PARENT",account_type:"ADULT_LEARNER",full_name:"Test Learner",country:"Other",timezone:"Europe/London"});
    expect(learningMetadata("Test Parent",next,"PARENT","Europe/London").account_type).toBe("PARENT");
    const html=renderToStaticMarkup(<LearningSignupForm next={next}/>);
    for(const label of ["Create your free learning account","Full name","Email address","Password","I am 18 or older","Terms and Conditions","Data Protection Policy","10 free AI credits","No card or tutor booking required","I’m learning","I’m a parent or guardian"]) expect(html).toContain(label);
    for(const label of ["Yoruba","Learning goal","Phone number","Choose a tutor","Country of residence"]) expect(html).not.toContain(label);
    expect(html).toMatch(/type="checkbox"[^>]*required/);
    expect(html).toMatch(/type="submit"[^>]*disabled/);
  });
  it("uses the locally sized choice controls for radios and mandatory consent",()=>{
    const interview=renderToStaticMarkup(<LearningSignupForm next="/global?learn=professional"/>);
    const kids=renderToStaticMarkup(<LearningSignupForm next="/global?learn=kids"/>);
    const choiceInputs=(html:string)=>[...html.matchAll(/<input[^>]*type="(?:radio|checkbox)"[^>]*>/g)].map(match=>match[0]);
    expect(choiceInputs(interview)).toHaveLength(3);
    expect(choiceInputs(kids)).toHaveLength(1);
    for(const input of [...choiceInputs(interview), ...choiceInputs(kids)]) {
      expect(input).toContain(styles.choiceControl);
    }
    expect(interview).toContain(styles.choiceRow);
    expect(kids).toContain(styles.choiceRow);
    expect(interview).toContain(styles.choiceText);
    expect(kids).toContain(styles.choiceText);
  });
  it("offers a single free-account entry point while preserving the sign-in link",()=>{
    const next="/global?learn=kids";
    const html=renderToStaticMarkup(<PilotSession release returnTo={next}/>);
    expect(html).toContain("Create free account");
    expect(html).toContain("Already have an account? Sign in");
    expect(html).toContain(learningSignupHref(next));
    expect(html).toContain(learningLoginHref(next));
    expect(html).not.toContain("/signup/learner");
    expect(html).not.toContain("/signup/parent");
    const privatePreview=renderToStaticMarkup(<PilotSession release preview returnTo={next}/>);
    expect(privatePreview).not.toContain("Create free account");
    expect(privatePreview).toContain("Continue with signed-in account");
  });
});

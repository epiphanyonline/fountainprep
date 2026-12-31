import {afterEach,describe,expect,it,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import GlobalHome from "./GlobalHome";

afterEach(()=>vi.unstubAllEnvs());

describe("global homepage presentation",()=>{
 it("puts all enabled AI learning areas and wallet before the single live tutor call to action",()=>{
  vi.stubEnv("FOUNTAIN_KIDS_ENABLED","true");
  const html=renderToStaticMarkup(<GlobalHome root mode="live"/>);
  const tutor=html.indexOf('href="/global?learn=human"');
  expect(tutor).toBeGreaterThan(0);
  expect(html.match(/href="\/global\?learn=human"/g)).toHaveLength(1);
  for(const area of ["exam","professional","language","finance","academic","kids"]){
   const link=html.indexOf('href="/global?learn='+area+'"');
   expect(link).toBeGreaterThan(0);
   expect(link).toBeLessThan(tutor);
  }
  expect(html.indexOf("One AI credit wallet")).toBeLessThan(tutor);
  expect(html).toContain("Start with 10 free credits");
  expect(html).toContain('href="/global?learn=credits"');
  expect(html).toContain('href="/login"');
  expect(html).toContain('href="/financial-education"');
  expect(html).toContain('src="/images/home/final-cta-family.jpg"');
  expect(html).toContain('src="/images/home/hero-family-learning.jpg"');
 });
 it("preserves release gates and notices",()=>{
  vi.stubEnv("FOUNTAIN_KIDS_ENABLED","false");
  const preview=renderToStaticMarkup(<GlobalHome mode="test" aiAvailable={false}/>);
  expect(preview).not.toContain('href="/global?learn=kids"');
  expect(preview).toContain("View learning credits");
  expect(preview).toContain("Private release preview");
  const pilot=renderToStaticMarkup(<GlobalHome/>);
  expect(pilot).not.toContain("Start with 10 free credits");
  expect(pilot).toContain("Private administrator pilot");
 });
});

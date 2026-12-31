import {afterEach,describe,expect,it,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import GlobalHome from "./GlobalHome";
import {readFileSync} from "node:fs";
import postcss from "postcss";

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
 it("reserves a full text column and a separate credit-link row at mobile and tablet widths",()=>{
  const css=postcss.parse(readFileSync(new URL("./GlobalHome.module.css",import.meta.url),"utf8"));
  const areas:Record<string,string>={};
  css.walkRules(rule=>{
   if(rule.parent?.type==="root"&&[".walletIcon",".walletCopy",".walletLink"].includes(rule.selector)){
    rule.walkDecls("grid-area",decl=>{areas[rule.selector]=decl.value;});
   }
  });
  expect(areas).toEqual({".walletIcon":"icon",".walletCopy":"copy",".walletLink":"link"});
  const layouts:Record<string,Record<string,string>>={};
  css.walkRules(".wallet",rule=>{
   const parent=rule.parent;
   const key=parent?.type==="atrule"?parent.params:"desktop";
   layouts[key]={};
   rule.walkDecls(decl=>{layouts[key][decl.prop]=decl.value;});
  });
  expect(layouts.desktop.display).toBe("grid");
  expect(layouts.desktop["grid-template-areas"]).toBe('"icon copy link"');
  expect(layouts["(max-width: 900px)"]["grid-template-areas"]).toBe('"icon copy" ". link"');
  expect(layouts["(max-width: 640px)"]["grid-template-columns"]).toBe("41px minmax(0, 1fr)");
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

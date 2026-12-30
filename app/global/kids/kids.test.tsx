import {describe,it,expect,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {kidsCatalogue,kidsEnabled,kidsLesson,kidsPreview} from "./catalogue";
import {allKidsLessons} from "./lessons";
import {kidsDemoDocument,kidsPlayDocument} from "./lessonDocument";
import GlobalHome from "../GlobalHome";
import {readFileSync} from "node:fs";
describe("Fountain Kids introductory MVP",()=>{
 it("contains two coherent ten-lesson pathways with 100 validated unique activities",()=>{
  expect(kidsCatalogue).toHaveLength(20);
  expect(new Set(kidsCatalogue.map(l=>l.id)).size).toBe(20);
  expect(allKidsLessons.flatMap(l=>l.activities)).toHaveLength(100);
  for(const lesson of allKidsLessons){
   expect(lesson.activities).toHaveLength(5);
   for(const a of lesson.activities){
    expect(a.prompt).toBeTruthy();expect(a.hint).toBeTruthy();
    expect(a.choices[a.answer]).toBeDefined();expect(new Set(a.choices).size).toBe(a.choices.length);
   }
  }
  expect(kidsLesson("reading-11")).toBeUndefined();
  expect(kidsLesson("constructor")).toBeUndefined();
 });
 it("gates production entry independently and only enables free demo on the preview branch",()=>{
  expect(kidsEnabled({})).toBe(false);
  expect(kidsEnabled({FOUNTAIN_KIDS_ENABLED:"true"})).toBe(true);
  expect(kidsPreview({VERCEL_ENV:"production",VERCEL_GIT_COMMIT_REF:"preview/fountain-kids-mvp"})).toBe(false);
  expect(kidsPreview({VERCEL_ENV:"preview",VERCEL_GIT_COMMIT_REF:"preview/fountain-kids-mvp"})).toBe(true);
  vi.stubEnv("FOUNTAIN_KIDS_ENABLED","true");
  try{expect(renderToStaticMarkup(<GlobalHome mode="live"/>)).toContain("/global?learn=kids")}finally{vi.unstubAllEnvs();}
 });
 it("isolates lesson content from trackers, microphone, uploads, storage and network requests",async()=>{
  const response=kidsPlayDocument("maths-1");
  expect(response.headers.get("Content-Security-Policy")).toContain("connect-src 'none'");
  expect(response.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
  expect(response.headers.get("Permissions-Policy")).toContain("microphone=()");
  expect(response.headers.get("Cache-Control")).toContain("no-store");
  const html=await response.text();
  expect(html).toContain("Count object");expect(html).toContain("localService");
  expect(html).not.toMatch(/facebook\.net|googletagmanager|clarity\.ms|localStorage|sessionStorage|getUserMedia|\/global\?learn=credits|<form/);
  expect(kidsPlayDocument("invalid").status).toBe(404);
  const demo=await kidsDemoDocument().text();
  expect(demo).toContain("Learn to Read");expect(demo).toContain("Maths Confidence");
 });
 it("reserves and settles a single credit transaction with a unique account entitlement",()=>{
  const sql=readFileSync("docs/ai-tutor/fountain-kids-mvp.sql","utf8");
  expect(sql).toContain("primary key(user_id,environment,lesson_id)");
  expect(sql).toContain("pg_advisory_xact_lock(617231");
  expect(sql.indexOf("already_unlocked")).toBeLessThan(sql.indexOf("fountain_global_reserve_credit"));
  expect(sql).toContain("fountain_global_settle_credit");
  expect(sql).toContain("gateway_cost_usd=0");
  expect(sql).toContain("enable row level security");
  expect(sql).toContain("revoke all on function");
 });
});

describe("interactive lesson runtime",()=>{
 it("executes the learning script, counts, corrects a wrong answer, completes and restarts",async()=>{
  const {runInNewContext}=await import("node:vm");
  class El{
   textContent="";className="";disabled=false;type="";style:Record<string,string>={};attributes:Record<string,string>={};children:El[]=[];handlers:Record<string,()=>void>={};
   classList={add:(v:string)=>{this.className+=" "+v;},remove:(v:string)=>{this.className=this.className.split(" ").filter(x=>x!==v).join(" ");}};
   setAttribute(k:string,v:string){this.attributes[k]=v;}getAttribute(k:string){return this.attributes[k];}removeAttribute(k:string){delete this.attributes[k];}
   addEventListener(k:string,h:()=>void){this.handlers[k]=h;}click(){if(!this.disabled)this.handlers.click?.();}
   replaceChildren(){this.children=[];this.textContent="";}append(v:El){this.children.push(v);}querySelectorAll(){return this.children;}focus(){}
  }
  for(const lesson of allKidsLessons){
   const html=await kidsPlayDocument(lesson.id,true).text();
   const script=html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)?.[1];
   expect(script).toBeTruthy();
   const elements=new Map<string,El>();const get=(id:string)=>{if(!elements.has(id))elements.set(id,new El());return elements.get(id)!;};
   runInNewContext(script!,{document:{getElementById:get,createElement:()=>new El(),querySelector:()=>get("progress")},window:{addEventListener:()=>{}}});
   get("next").click();
   lesson.activities.forEach((a,j)=>{
    expect(get("question").textContent).toBe(a.prompt);
    if(a.count){get("visual").children[0].click();expect(get("feedback").textContent).toContain("Counted 1");}
    if(j===0){get("options").children.find((_,i)=>i!==a.answer)!.click();expect(get("feedback").textContent).toContain("Good try!");}
    get("options").children[a.answer].click();
    expect(get("feedback").textContent).toContain("Great work!");
    get("next").click();
   });
   expect(get("score").textContent).toBe("First-try answers: 4 of 5.");
   get("repeat").click();
   expect(get("question").textContent).toBe(lesson.activities[0].prompt);
  }
 });
});

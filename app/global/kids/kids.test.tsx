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

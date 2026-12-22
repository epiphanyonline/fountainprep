import {describe,it,expect} from "vitest";
import {matchesLanguageAnswer} from "./languageAnswer";
describe("reviewed phrase matching",()=>{
 it("accepts exact and explicitly listed variants",()=>{
  expect(matchesLanguageAnswer("  ¡Hola! ","Hola")).toBe(true);
  expect(matchesLanguageAnswer("Bonjour","Salut",["Bonjour"])).toBe(true);
  expect(matchesLanguageAnswer("","Hola")).toBe(false);
 });
 it("does not silently remove meaningful diacritics or translate",()=>{
  expect(matchesLanguageAnswer("E kaaro","Ẹ káàárọ̀")).toBe(false);
  expect(matchesLanguageAnswer("Hello","Hola")).toBe(false);
  expect(matchesLanguageAnswer("ni hao","你好",["ni hao"])).toBe(true);
 });
});

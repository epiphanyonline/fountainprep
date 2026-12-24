import {describe,it,expect} from "vitest";
import {chooseDeviceVoice} from "./deviceVoiceSelection";
describe("device speech voice selection",()=>{
 const online={lang:"es-ES",localService:false}, local={lang:"es-MX",localService:true}, exact={lang:"es-ES",localService:true}, wrong={lang:"en-GB",localService:true};
 it("prefers exact or same-language offline voices",()=>{
  expect(chooseDeviceVoice([online,local,exact,wrong],"es-ES")).toBe(exact);
  expect(chooseDeviceVoice([online,local,wrong],"es-ES",true)).toBe(local);
 });
 it("allows online fallback only when requested, never picks another language",()=>{
  expect(chooseDeviceVoice([online,wrong],"es-ES")).toBeUndefined();
  expect(chooseDeviceVoice([online,wrong],"es-ES",true)).toBe(online);
  expect(chooseDeviceVoice([wrong],"es-ES",true)).toBeUndefined();
 });
});

import {describe,it,expect} from "vitest";
import {encodeWav,validateWav,AUDIO_SAMPLE_RATE,validPracticeLanguage} from "./audioContract";
describe("bounded audio",()=>{
 it("encodes and validates canonical mono PCM",()=>{const samples=new Float32Array(AUDIO_SAMPLE_RATE);const wav=encodeWav(samples);expect(validateWav(wav)).toBe(true);wav[22]=2;expect(validateWav(wav)).toBe(false);});
 it("rejects arbitrary payloads and unknown languages",()=>{expect(validateWav(new Uint8Array(10000))).toBe(false);expect(validPracticeLanguage("yoruba")).toBe(true);expect(validPracticeLanguage("other")).toBe(false);});
});

export const AUDIO_SAMPLE_RATE=16000;
export const AUDIO_MAX_SECONDS=15;
export const AUDIO_MAX_BYTES=44+AUDIO_SAMPLE_RATE*2*AUDIO_MAX_SECONDS;
export const practiceLanguages=["spanish","mandarin","yoruba","igbo","hausa","french","english"] as const;
export type PracticeLanguage=typeof practiceLanguages[number];
export function validPracticeLanguage(value:unknown):value is PracticeLanguage{return typeof value==="string"&&practiceLanguages.includes(value as PracticeLanguage);}
export function validateWav(bytes:Uint8Array):boolean{
 // Only canonical 44-byte header + mono signed 16-bit 16 kHz PCM. Reject appended bytes and malformed headers.
 if(bytes.length<44+AUDIO_SAMPLE_RATE/2||bytes.length>AUDIO_MAX_BYTES||bytes.length%2!==0)return false;
 const b=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const tag=(offset:number,text:string)=>[...text].every((c,i)=>bytes[offset+i]===c.charCodeAt(0));
 return tag(0,"RIFF")&&tag(8,"WAVE")&&tag(12,"fmt ")&&tag(36,"data")&&b.getUint32(4,true)===bytes.length-8&&b.getUint32(16,true)===16&&b.getUint16(20,true)===1&&b.getUint16(22,true)===1&&b.getUint32(24,true)===AUDIO_SAMPLE_RATE&&b.getUint32(28,true)===AUDIO_SAMPLE_RATE*2&&b.getUint16(32,true)===2&&b.getUint16(34,true)===16&&b.getUint32(40,true)===bytes.length-44;
}
export function encodeWav(samples:Float32Array):Uint8Array{
 const count=Math.min(samples.length,AUDIO_SAMPLE_RATE*AUDIO_MAX_SECONDS),buffer=new ArrayBuffer(44+count*2),view=new DataView(buffer);
 const tag=(offset:number,value:string)=>[...value].forEach((char,i)=>view.setUint8(offset+i,char.charCodeAt(0)));
 tag(0,"RIFF");view.setUint32(4,buffer.byteLength-8,true);tag(8,"WAVE");tag(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,AUDIO_SAMPLE_RATE,true);view.setUint32(28,AUDIO_SAMPLE_RATE*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);tag(36,"data");view.setUint32(40,count*2,true);
 for(let i=0;i<count;i++){const v=Math.max(-1,Math.min(1,Number.isFinite(samples[i])?samples[i]:0));view.setInt16(44+2*i,v<0?v*32768:v*32767,true);}
 return new Uint8Array(buffer);
}

import { mkdir,writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import ffmpeg from '@ffmpeg-installer/ffmpeg';
if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='preview/fountain-kids-voice-sample'||!process.env.FOUNTAIN_KIDS_VOICE_BATCH_KEY||process.env.FOUNTAIN_KIDS_VOICE_BATCH_KEY==='disabled') throw new Error('Requires dedicated preview branch and temporary batch key');
process.env.AI_GATEWAY_API_KEY=process.env.FOUNTAIN_KIDS_VOICE_BATCH_KEY;
const {gateway}=await import('@ai-sdk/gateway');
const {default:WebSocket}=await import('ws');
const modelId='openai/gpt-realtime-mini';
const model=gateway.experimental_realtime(modelId);
const wanted=JSON.parse(readFileSync(new URL('./keys.json',import.meta.url),'utf8'));
if(!Array.isArray(wanted)||wanted.length>100||new Set(wanted).size!==wanted.length||wanted.some(k=>typeof k!=='string'||k.length>240||!(/^(text|sound)\|/.test(k))))throw new Error('Invalid finite recording list');
if(spawnSync(ffmpeg.path,['-version'],{stdio:'ignore'}).status!==0)throw Error('MP3 encoder unavailable');
const sounds={
 m:'Hold the pure voiced nasal /m/ sound for about one second with lips closed, like the first sound in moon; no vowel, no letter name em.',
 a:'Produce the short vowel /æ/, exactly the sound at the beginning of ant and middle of cat, not the letter name ay.',
 s:'Hold a pure unvoiced hissing /s/ for about one second like the start of sun, without saying ess or suh.',
 t:'Produce the brief unvoiced /t/ release at the start of tap, without a letter name or added uh sound.',
 i:'Produce the short vowel /ɪ/ as at the beginning of ink and middle of sit, not eye or ee.',
 n:'Hold the pure voiced nasal /n/ like the beginning of nest, tongue behind the upper teeth, no extra vowel or letter name en.'
};
Object.assign(sounds,{
  "p": "Produce a single brief unvoiced /p/ release, as at the start of pin, without an added vowel or letter name.",
  "f": "Sustain the pure unvoiced fricative /f/ for about one second, as at the start of fan. No vowel or letter name.",
  "o": "Produce one short British English /ɒ/ vowel, as at the beginning of on or in pot. Not the letter name oh.",
  "c": "Produce the brief unvoiced /k/ stop, as at the beginning of cat, with no added vowel.",
  "d": "Produce the brief voiced /d/ as at the start of dog, no extra vowel.",
  "h": "Produce a short unvoiced /h/ breath sound, as at the beginning of hat, not the letter name.",
  "e": "Produce the short English /ɛ/ vowel, as in egg and bed, not the letter name.",
  "r": "Produce the initial British English /ɹ/ sound of red, without adding a vowel, not the letter name.",
  "u": "Produce the short British English /ʌ/ vowel, as in up and cup, not the letter name.",
  "b": "Produce a brief voiced /b/ stop as at the beginning of bat, no added vowel or letter name.",
  "l": "Sustain the pure voiced /l/ sound, as at the start of lip, with no added vowel or letter name.",
  "g": "Produce the brief voiced /ɡ/ sound as at the start of gap, no extra vowel.",
  "k": "Produce a brief unvoiced /k/ release, as at the start of kit, with no extra vowel.",
  "ck": "Produce a single brief /k/ sound, as at the end of duck, no extra vowel.",
  "j": "Produce the brief /dʒ/ sound as at the start of jam, not jay, no added vowel.",
  "v": "Sustain pure voiced /v/ for about one second, as at the start of van, without adding a vowel.",
  "w": "Produce the short voiced /w/ glide as the first sound of wet. No other vowel or letter name.",
  "y": "Produce the short /j/ glide as the first sound of yes, without adding any vowel.",
  "x": "Produce the joined /ks/ sounds as at the end of box, no vowel, not the letter name ex.",
  "z": "Sustain a voiced /z/ buzzing sound as at the start of zip, no extra vowel.",
  "qu": "Produce the joined /kw/ sounds as the beginning of quit, but no vowel and no letter names.",
  "sh": "Sustain the pure unvoiced /ʃ/ sound, as at the start of ship, no extra vowel.",
  "ch": "Produce the brief unvoiced /tʃ/ affricate as at the start of chip, no extra vowel.",
  "th": "Sustain the pure unvoiced /θ/ sound as at the start of thin, with tongue lightly between teeth, no vowel.",
  "ng": "Sustain the pure voiced velar nasal /ŋ/ sound as at the end of ring, no extra g release or vowel."
});
Object.assign(sounds,{p:'Make only the sound /p/: press lips together and release a tiny unvoiced puff, as if beginning to say pin but do not continue into the vowel. Extremely brief. Do not say pee.',y:'Give a short voiced y-glide /j/ at the beginning of yes, without the rest of the word, repeat only once. Do not say why or spell it.'});
const promptFor=k=>k.startsWith('sound|')?
 'You are recording one English phonics reference for a young learner. British English. '+sounds[k.slice(6)]+' Make the isolated sound once, then stop. No other words, explanation, greeting, or imitation of the letter name.':
 'Record the following text verbatim, once, as naturally spoken British English at a normal pace. No stretching, no repetitions, no other speech: '+JSON.stringify(k.slice(5));
async function generate(key){
 const {token,url}=await gateway.experimental_realtime.getToken({model:modelId});
 const config=model.getWebSocketConfig({token,url});
 const chunks=[];
 let transcript='';
 const pcm=await new Promise((resolve,reject)=>{
  const ws=new WebSocket(config.url,config.protocols);
  let settled=false,count=0;
  const timeout=setTimeout(()=>end(Error('Voice session timed out')),45000);
  function end(err,b){if(settled)return;settled=true;clearTimeout(timeout);try{ws.close()}catch{};err?reject(err):resolve(b)}
  const send=async event=>ws.send(JSON.stringify(await model.serializeClientEvent(event)));
  ws.on('open',async()=>{
   try{
    await send({type:'session-update',config:{instructions:'You are a professional voice recording engine, not a conversational assistant. Produce exactly the requested spoken recording, once, no acknowledgement, no preface, no extra sounds, no signoff. British English, natural clear pace. Do not speak stage directions.',turnDetection:{type:'disabled'}}});
    await send({type:'conversation-item-create',item:{type:'text-message',role:'user',text:promptFor(key)}});
    await send({type:'response-create'});
   }catch{end(Error('Could not request speech'))}
  });
  ws.on('message',data=>{
   try{
    const raw=JSON.parse(data.toString());
    const parsed=model.parseServerEvent(raw);
    for(const e of Array.isArray(parsed)?parsed:[parsed]){
     if(!e)continue;
     if(e.type==='error')return end(Error('Gateway rejected voice request'));
     if(e.type==='audio-transcript-delta'&&typeof e.delta==='string')transcript+=e.delta;
     if(e.type==='audio-delta'){
      const part=typeof e.delta==='string'?Buffer.from(e.delta,'base64'):Buffer.from(e.delta);
      count+=part.length;if(count>1440000)return end(Error('Audio exceeds pilot length'));chunks.push(part);
     }
     if(e.type==='response-done'){
      const status=e.status??raw.response?.status;
      if(status&&status!=='completed')return end(Error('Speech did not complete'));
      const audio=Buffer.concat(chunks);if(audio.length<2400||audio.length%2)return end(Error('No valid PCM audio received'));end(null,audio);
     }
    }
   }catch{end(Error('Could not decode voice event'))}
  });
  ws.on('error',()=>end(Error('Voice websocket unavailable')));
  ws.on('close',()=>end(Error('Voice session closed early')));
 });
 const encoded=spawnSync(ffmpeg.path,['-hide_banner','-loglevel','error','-f','s16le','-ar','24000','-ac','1','-i','pipe:0','-codec:a','libmp3lame','-b:a','32k','-f','mp3','pipe:1'],{input:pcm,maxBuffer:1024*1024});
 if(encoded.status!==0||encoded.stdout.length<200)throw Error('MP3 encoding failed');
 return {key,src:'data:audio/mpeg;base64,'+encoded.stdout.toString('base64'),seconds:pcm.length/48000,transcript:transcript.trim().slice(0,400),sha256:createHash('sha256').update(encoded.stdout).digest('hex')};
}
let cursor=0;const results=Array(wanted.length),failure=[];
async function worker(){while(cursor<wanted.length){const i=cursor++;try{results[i]=await generate(wanted[i]);console.log('Recorded clip '+(i+1)+'/'+wanted.length);}catch{failure.push(wanted[i]);console.log('Recording failed for clip '+(i+1));}}}
await Promise.all(Array.from({length:3},worker));
const clips=results.filter(Boolean);
if(!clips.length)throw Error('No voice clips were generated');
await mkdir('dist',{recursive:true});
const parts=[];let part=[],size=0;
for(const clip of clips){const bytes=JSON.stringify(clip).length;if(part.length&&size+bytes>90000){parts.push(part);part=[];size=0;}part.push(clip);size+=bytes;}
if(part.length)parts.push(part);
for(let i=0;i<parts.length;i++)await writeFile('dist/part-'+i+'.json',JSON.stringify(parts[i]));
await writeFile('dist/index.json',JSON.stringify({model:modelId,count:clips.length,expected:wanted.length,parts:parts.length,failed:failure,clips:clips.map(({src,...meta})=>meta)}));
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
await writeFile('dist/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fountain Kids recordings</title><style>body{font:16px system-ui;background:#f4efff;margin:0;padding:22px;color:#292040}main{max-width:700px;margin:auto}h1{color:#5e2bae}article{background:white;border-radius:16px;padding:18px;margin:12px 0}audio{width:100%}small{color:#655c70}</style><main><h1>Fountain Kids voice recordings</h1><p>Grown-up review • expanded reading and maths curriculum. These are candidates; check individual sounds before release. Replays use no AI credit.</p>'+clips.map(c=>'<article><h2>'+esc(c.key.startsWith('sound|')?'Sound: '+c.key.slice(6):c.key.slice(5))+'</h2><audio controls preload="none" src="'+c.src+'"></audio><small>'+c.seconds.toFixed(1)+' s · '+esc(c.transcript)+'</small></article>').join('')+'</main></html>');
console.log('Completed '+clips.length+' of '+wanted.length+' fixed clips; '+failure.length+' failed.');

import { mkdir,writeFile } from 'node:fs/promises';
if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='preview/fountain-kids-voice-sample'||!process.env.FOUNTAIN_KIDS_VOICE_PILOT_KEY||process.env.FOUNTAIN_KIDS_VOICE_PILOT_KEY==='disabled') throw new Error('Requires dedicated preview branch and temporary pilot key');
process.env.AI_GATEWAY_API_KEY=process.env.FOUNTAIN_KIDS_VOICE_PILOT_KEY;
const {gateway}=await import('@ai-sdk/gateway');
const modelId='openai/gpt-realtime-mini';
const model=gateway.experimental_realtime(modelId);
let credentials;try{credentials=await gateway.experimental_realtime.getToken({model:modelId});}catch(e){throw new Error('Gateway token request failed ('+(Number(e?.statusCode)||'unknown')+')');}const {token,url}=credentials;
const config=model.getWebSocketConfig({token,url});
const chunks=[];
const pcm=await new Promise((resolve,reject)=>{
 const ws=new WebSocket(config.url,config.protocols);
 let settled=false;
 const timeout=setTimeout(()=>end(new Error('Voice session timed out')),25000);
 function end(err,b){if(settled)return;settled=true;clearTimeout(timeout);try{ws.close()}catch{};err?reject(err):resolve(b)}
 ws.addEventListener('open',async()=>{
  try{
   ws.send(JSON.stringify(await model.serializeClientEvent({type:'conversation-item-create',item:{type:'text-message',role:'user',text:'You are a calm early years phonics teacher with British English pronunciation. Speak precisely the following: Listen. [hold the pure nasal /m/ sound for one second, lips closed; do not say the name em, do not append uh or any vowel]. Your turn. Moon. Stop. The bracketed direction is not spoken. Use a gentle, unhurried voice. No other speech.'}})));
   ws.send(JSON.stringify({type:'response.create',response:{output_modalities:['audio'],max_output_tokens:160,audio:{output:{format:{type:'audio/pcm',rate:24000},voice:'alloy'}}}}));
  }catch{end(new Error('Could not request speech'))}
 });
 ws.addEventListener('message',async e=>{
  try{
   const event=JSON.parse(typeof e.data==='string'?e.data:await e.data.text());
   if(event.type==='error')return end(new Error('Gateway rejected voice request'));
   if(event.type==='response.output_audio.delta'||event.type==='response.audio.delta'){chunks.push(Buffer.from(event.delta,'base64'));if(chunks.reduce((n,c)=>n+c.length,0)>480000)return end(new Error('Audio exceeds pilot length'))}
   if(event.type==='response.done'){if(event.response?.status!=='completed')return end(new Error('Speech not completed'));const audio=Buffer.concat(chunks);if(audio.length<2400||audio.length%2) return end(new Error('No valid PCM audio received'));end(null,audio)}
  }catch{end(new Error('Could not decode speech event'))}
 });
 ws.addEventListener('error',()=>end(new Error('Voice websocket unavailable')));
 ws.addEventListener('close',()=>end(new Error('Voice session closed early')));
});
const wav=Buffer.alloc(44+pcm.length);
wav.write('RIFF',0);wav.writeUInt32LE(36+pcm.length,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(24000,24);wav.writeUInt32LE(48000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(pcm.length,40);pcm.copy(wav,44);
await mkdir('dist',{recursive:true});
await writeFile('dist/sample.wav',wav);
await writeFile('dist/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Fountain Kids voice pilot</title><style>body{font:18px system-ui;background:#f4efff;color:#27213f;margin:0;padding:25px}main{max-width:600px;margin:auto;background:white;border-radius:24px;padding:30px}h1{color:#5e2bae}b{font-size:80px;display:block;text-align:center;padding:20px;background:#f2eafa;border-radius:20px}audio{width:100%;margin-top:20px}p{line-height:1.5}</style><main><h1>Fountain Kids</h1><p>Grown-up review • GPT phonics sample</p><b>m</b><audio controls preload="none" src="/sample.wav"></audio><p>Listen for a held, closed-lip sound, without the letter name or an extra vowel. This is an unreviewed candidate, not yet part of the children's lessons.</p><p>Replay is free; no microphone, child data or further AI requests.</p></main></html>`);
console.log('One GPT voice sample generated.');

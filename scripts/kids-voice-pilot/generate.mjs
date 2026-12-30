import { mkdir,writeFile } from 'node:fs/promises';
if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='preview/fountain-kids-voice-sample'||!process.env.FOUNTAIN_KIDS_VOICE_PILOT_KEY||process.env.FOUNTAIN_KIDS_VOICE_PILOT_KEY==='disabled') throw new Error('Requires dedicated preview branch and temporary pilot key');
process.env.AI_GATEWAY_API_KEY=process.env.FOUNTAIN_KIDS_VOICE_PILOT_KEY;
const {gateway}=await import('@ai-sdk/gateway');
const {default:WebSocket}=await import('ws');
const modelId='openai/gpt-realtime-mini';
const model=gateway.experimental_realtime(modelId);
let credentials;try{credentials=await gateway.experimental_realtime.getToken({model:modelId});}catch(e){throw new Error('Gateway token request failed ('+(Number(e?.statusCode)||'unknown')+')');}const {token,url}=credentials;
const config=model.getWebSocketConfig({token,url});
const chunks=[];
const pcm=await new Promise((resolve,reject)=>{
 const ws=new WebSocket(config.url,config.protocols);
 let settled=false, seen=new Set(), count=0;
 const timeout=setTimeout(()=>end(new Error('Voice session timed out after events: '+[...seen].join(', '))),35000);
 function end(err,b){if(settled)return;settled=true;clearTimeout(timeout);try{ws.close()}catch{};err?reject(err):resolve(b)}
 const send=async event=>ws.send(JSON.stringify(await model.serializeClientEvent(event)));
 ws.on('open',async()=>{
  console.log('Voice socket connected');
  try{
   await send({type:'conversation-item-create',item:{type:'text-message',role:'user',text:'Speak exactly as a calm early-years phonics teacher in British English: Listen. [hold a pure, nasal m sound for one second with your lips closed, not the letter name em, and no extra vowel.] Your turn. Moon. Stop. Do not speak the bracketed direction or add any words.'}});
   await send({type:'response-create'});
  }catch{end(new Error('Could not request speech'))}
 });
 ws.on('message',data=>{
  try{
   const raw=JSON.parse(data.toString());
   const parsed=model.parseServerEvent(raw);
   for(const e of Array.isArray(parsed)?parsed:[parsed]){
    if(!e)continue;
    if(!seen.has(e.type)){seen.add(e.type);console.log('Voice event:',String(e.type).replace(/[^a-z0-9_.-]/gi,''));}
    if(e.type==='error')return end(new Error('Gateway rejected voice request'));
    if(e.type==='audio-delta'){
     const part=typeof e.delta==='string'?Buffer.from(e.delta,'base64'):Buffer.from(e.delta);
     count+=part.length;if(count>640000)return end(new Error('Audio exceeds pilot length'));chunks.push(part);
    }
    if(e.type==='response-done'){
     const status=e.status??raw.response?.status;
     if(status&&status!=='completed')return end(new Error('Speech did not complete'));
     const audio=Buffer.concat(chunks);if(audio.length<2400||audio.length%2)return end(new Error('No valid PCM audio received'));end(null,audio);
    }
   }
  }catch{end(new Error('Could not decode speech event'))}
 });
 ws.on('error',()=>end(new Error('Voice websocket unavailable')));
 ws.on('close',()=>end(new Error('Voice session closed early')));
});
const wav=Buffer.alloc(44+pcm.length);
wav.write('RIFF',0);wav.writeUInt32LE(36+pcm.length,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(24000,24);wav.writeUInt32LE(48000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(pcm.length,40);pcm.copy(wav,44);
await mkdir('dist',{recursive:true});
await writeFile('dist/sample.wav',wav);
await writeFile('dist/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Fountain Kids voice pilot</title><style>body{font:18px system-ui;background:#f4efff;color:#27213f;margin:0;padding:25px}main{max-width:600px;margin:auto;background:white;border-radius:24px;padding:30px}h1{color:#5e2bae}b{font-size:80px;display:block;text-align:center;padding:20px;background:#f2eafa;border-radius:20px}audio{width:100%;margin-top:20px}p{line-height:1.5}</style><main><h1>Fountain Kids</h1><p>Grown-up review • GPT phonics sample</p><b>m</b><audio controls preload="none" src="/sample.wav"></audio><p>Listen for a held, closed-lip sound, without the letter name or an extra vowel. This is an unreviewed candidate, not yet part of the children's lessons.</p><p>Replay is free; no microphone, child data or further AI requests.</p></main></html>`);
console.log('One GPT voice sample generated.');

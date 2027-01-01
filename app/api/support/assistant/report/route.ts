import {supportDb,supportIdentity,supportResponse} from '../../identity'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 try{
  const identity=await supportIdentity(req)
  if(!identity||identity.role!=='ADMIN')return supportResponse(403,{error:'Admin access required.'})
  const {data,error}=await supportDb.from('support_ai_events').select('id,created_at,kind,question,answer,state').order('created_at',{ascending:false}).limit(200)
  if(error)return supportResponse(503,{error:'Unable to load report.'})
  return supportResponse(200,{events:data??[]})
 }catch{return supportResponse(503,{error:'Unable to load report.'})}
}

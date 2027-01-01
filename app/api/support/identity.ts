import {createClient} from '@supabase/supabase-js'
export const supportDb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}})
export async function supportIdentity(req:Request){
 const token=req.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1]
 if(!token)return null
 const {data,error}=await supportDb.auth.getUser(token)
 if(error||!data.user||data.user.is_anonymous||!data.user.email_confirmed_at)return null
 const {data:profile,error:profileError}=await supportDb.from('user_profiles').select('role,is_active').eq('id',data.user.id).maybeSingle()
 if(profileError||profile?.is_active!==true)return null
 return {user:data.user,role:String(profile.role)}
}
export function supportResponse(status:number,body:object){return Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})}

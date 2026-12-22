import {isIntegratedMvpPreview} from "./previewScope";
import {isolatedIntegrationVerified} from "./pilotEnvironment";
import { createClient } from "@supabase/supabase-js";

export async function pilotIdentity(request: Request) {
  if(isIntegratedMvpPreview(process.env.VERCEL_ENV,process.env.VERCEL_GIT_COMMIT_REF)&&!isolatedIntegrationVerified(process.env))throw Error("Isolated pilot unavailable");
  const token = request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !url || !anon || !key) throw Error("Access unavailable");
  const options = { auth: { persistSession: false, autoRefreshToken: false } };
  const { data, error } = await createClient(url, anon, options).auth.getUser(token);
  if (error || !data.user || data.user.is_anonymous) throw Error("Not authorised");
  return { userId: data.user.id, db: createClient(url, key, options) };
}

import {kidsPreview} from "../catalogue";
import {kidsDemoDocument,kidsPlayDocument} from "../lessonDocument";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 if(!kidsPreview(process.env))return new Response("Not found",{status:404});
 const id=new URL(request.url).searchParams.get("lesson");
 return id===null?kidsDemoDocument():kidsPlayDocument(id,true);
}

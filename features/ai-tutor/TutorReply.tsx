import type {ReactNode} from "react";
function inline(text:string):ReactNode[]{
 return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part,i)=>part.startsWith("**")&&part.endsWith("**")?<strong key={i}>{part.slice(2,-2)}</strong>:part.startsWith("`")&&part.endsWith("`")?<code key={i} className="rounded bg-slate-200 px-1">{part.slice(1,-1)}</code>:part);
}
export default function TutorReply({text}:{text:string}){
 return <div className="space-y-2 whitespace-normal break-words">{text.split("\n").map((line,i)=>{
 const heading=line.match(/^#{1,6}\s+(.+)$/);
 if(heading)return <h3 key={i} className="mt-3 text-base font-semibold">{inline(heading[1])}</h3>;
 if(!line.trim())return null;
 const bullet=line.match(/^\s*[-*]\s+(.+)$/);
 if(bullet)return <p key={i} className="flex gap-2"><span aria-hidden="true">•</span><span>{inline(bullet[1])}</span></p>;
 return <p key={i} className="whitespace-pre-wrap">{inline(line)}</p>;
 })}</div>;
}

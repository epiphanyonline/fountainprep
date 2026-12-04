import type {ReactNode} from "react";
function inline(text:string):ReactNode[]{
 return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part,i)=>part.startsWith("**")&&part.endsWith("**")?<strong key={i}>{part.slice(2,-2)}</strong>:part.startsWith("`")&&part.endsWith("`")?<code key={i} className="rounded bg-slate-200 px-1">{part.slice(1,-1)}</code>:part);
}
export default function TutorReply({text}:{text:string}){
 const lines=text.split("\n");
 const cells=(line:string)=>line.trim().replace(/^\||\|$/g,"").split("|").map(x=>x.trim());
 const tableStarts=new Map<number,{headers:string[];rows:string[][]}>();const skipped=new Set<number>();
 for(let i=0;i<lines.length-1;i++){if(!lines[i].includes("|")||!lines[i+1].includes("|"))continue;const headers=cells(lines[i]);const separators=cells(lines[i+1]);if(headers.length<2||headers.length!==separators.length||!separators.every(x=>/^:?-{3,}:?$/.test(x)))continue;const rows:string[][]=[];let j=i+2;while(j<lines.length&&lines[j].includes("|")&&cells(lines[j]).length===headers.length){rows.push(cells(lines[j]));j++;}tableStarts.set(i,{headers,rows});for(let k=i+1;k<j;k++)skipped.add(k);i=j-1;}
 return <div className="space-y-2 whitespace-normal break-words">{lines.map((line,i)=>{
 if(skipped.has(i))return null;const table=tableStarts.get(i);if(table)return <div key={i} className="max-w-full overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr>{table.headers.map((h,j)=><th key={j} scope="col" className="border border-slate-300 bg-slate-200 p-2">{inline(h)}</th>)}</tr></thead><tbody>{table.rows.map((row,j)=><tr key={j}>{row.map((cell,k)=><td key={k} className="border border-slate-300 p-2">{inline(cell)}</td>)}</tr>)}</tbody></table></div>;
 const heading=line.match(/^#{1,6}\s+(.+)$/);
 if(heading)return <h3 key={i} className="mt-3 text-base font-semibold">{inline(heading[1])}</h3>;
 if(!line.trim())return null;
 const bullet=line.match(/^\s*[-*]\s+(.+)$/);
 if(bullet)return <p key={i} className="flex gap-2"><span aria-hidden="true">•</span><span>{inline(bullet[1])}</span></p>;
 return <p key={i} className="whitespace-pre-wrap">{inline(line)}</p>;
 })}</div>;
}

import Link from 'next/link'
import {notFound} from 'next/navigation'
import type {Metadata} from 'next'
const courses={
 spanish:{name:'Spanish',phrase:'Hola, ¿cómo estás?',reading:'Hello, how are you?',reply:'¡Muy bien, gracias!',replyReading:'Very well, thank you!',heading:'Speak Spanish with confidence.',intro:'Build practical Spanish for travel, work and everyday life, one conversation at a time.',topics:['Introduce yourself naturally','Order a meal and ask for directions','Practise everyday conversation']},
 mandarin:{name:'Mandarin',phrase:'你好，你好吗？',reading:'Nǐ hǎo, nǐ hǎo ma? · Hello, how are you?',reply:'我很好，谢谢！',replyReading:'Wǒ hěn hǎo, xièxie! · I’m very well, thank you!',heading:'Start speaking Mandarin.',intro:'Discover Mandarin Chinese through everyday expressions, pinyin, tones and guided conversation.',topics:['Recognise characters and pinyin','Practise tones and useful phrases','Rehearse real-life conversations']}
} as const
type Props={params:Promise<{language:string}>}
function courseFor(language:string){return language==='spanish'||language==='mandarin'?courses[language]:null}
export function generateStaticParams(){return [{language:'spanish'},{language:'mandarin'}]}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {language}=await params;const course=courseFor(language);return course?{title:'Learn '+course.name+' | FountainPrep',description:course.intro,alternates:{canonical:'https://www.fountainprep.com/languages/'+language}}:{}}
export default async function LanguageLanding({params}:Props){
 const {language}=await params,course=courseFor(language)
 if(!course)notFound()
 const href='/global?learn=language&language='+language
 return <main className="mx-auto max-w-6xl px-4 pb-12 pt-8 text-slate-900 sm:px-6">
 <Link href="/" className="text-sm font-semibold text-violet-800">← FountainPrep</Link>
 <section className="mt-5 grid items-center gap-8 rounded-3xl border border-violet-100 bg-white p-6 shadow-sm md:grid-cols-2 md:p-12">
  <div><p className="font-bold text-violet-700">FountainPrep Language Centre</p><h1 className="my-4 text-4xl font-black tracking-tight sm:text-5xl">{course.heading}</h1><p className="text-lg leading-relaxed text-slate-600">{course.intro}</p><Link href={href} className="mt-6 inline-block rounded-xl bg-violet-700 px-6 py-4 font-bold text-white hover:bg-violet-800">Start learning {course.name} →</Link><p className="mt-3 text-sm text-slate-600">10 starter credits for eligible new accounts, subject to shared limits. No card needed to register.</p></div>
  <div className="rounded-3xl bg-violet-950 p-5 text-white sm:p-8"><p className="font-bold text-violet-200">Example conversation</p><div className="mt-6 rounded-2xl rounded-tl-sm bg-white p-4 text-slate-900"><p className="text-xs font-bold text-violet-700">AI practice partner</p><p lang={language==='spanish'?'es':'zh-CN'} className="mt-2 text-2xl font-bold">{course.phrase}</p><p className="mt-2 text-sm text-slate-600">{course.reading}</p></div><div className="ml-5 mt-4 rounded-2xl rounded-tr-sm bg-violet-700 p-4"><p className="text-xs font-bold text-violet-200">Your practice reply</p><p lang={language==='spanish'?'es':'zh-CN'} className="mt-2 text-2xl font-bold">{course.reply}</p><p className="mt-2 text-sm text-violet-100">{course.replyReading}</p></div></div>
 </section>
 <section className="mt-9"><h2 className="text-2xl font-bold">Learn through practical situations</h2><div className="mt-4 grid gap-3 sm:grid-cols-3">{course.topics.map(t=><div key={t} className="rounded-2xl border border-violet-100 bg-white p-5 font-semibold"><span className="mr-2 text-violet-700">✓</span>{t}</div>)}</div></section>
 <section className="mt-8 grid gap-4 md:grid-cols-2"><div className="rounded-2xl border bg-white p-6"><h2 className="text-xl font-bold">35 guided foundation lessons</h2><p className="mt-2 text-slate-600">Build vocabulary and practise useful phrases, with audio when supported by your device.</p></div><div className="rounded-2xl border bg-white p-6"><h2 className="text-xl font-bold">AI conversation practice</h2><p className="mt-2 text-slate-600">Choose from everyday situations and conversation levels. Practise at your own pace.</p></div></section>
 <section className="mt-8 rounded-2xl bg-violet-50 p-6"><h2 className="text-xl font-bold">Learn whenever it suits you</h2><p className="mt-2 text-slate-600">Use one shared AI credit wallet for language learning and other learning centres. Credit packs are one-off purchases; live tutoring is separate.</p><Link href={href} className="mt-4 inline-block rounded-xl bg-violet-700 px-5 py-3 font-bold text-white">Try {course.name} now</Link> <Link href="/global?learn=credits" className="ml-3 font-semibold text-violet-800">View credits</Link></section>
 </main>
}

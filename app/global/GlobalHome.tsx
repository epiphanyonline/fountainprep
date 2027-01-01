import Image from "next/image";
import Link from "next/link";
import {ArrowRight,BookOpen,Blocks,BriefcaseBusiness,ChartNoAxesCombined,GraduationCap,Languages,Video,Wallet} from "lucide-react";
import {kidsEnabled} from "./kids/catalogue";
import styles from "./GlobalHome.module.css";

export const globalDestinations=[
 {title:"Exam Preparation Centre",href:"/global?learn=exam",description:"Study topics, practise questions and take timed mocks.",icon:GraduationCap,tone:"purple"},
 {title:"Job Interview Preparation",href:"/global?learn=professional",description:"Practise role-specific interviews and get feedback.",icon:BriefcaseBusiness,tone:"blue"},
 {title:"Learn a Language",href:"/global?learn=language",description:"Guided lessons, conversation and speaking practice.",icon:Languages,tone:"pink"},
 {title:"Financial Literacy Centre",href:"/global?learn=finance",description:"Build practical money and investing knowledge.",icon:ChartNoAxesCombined,tone:"green"},
 {title:"Live 1 to 1 Tutors",href:"/global?learn=human",description:"Book personalised lessons with a real tutor.",icon:Video,tone:"purple"},
 {title:"Academic Support",href:"/global?learn=academic",description:"Learn concepts, solve problems and practise schoolwork.",icon:BookOpen,tone:"blue"},
 {title:"Fountain Kids",href:"/global?learn=kids",description:"Interactive reading and maths for ages 3–7.",icon:Blocks,tone:"amber"},
] as const;

export default function GlobalHome({mode,root=false,aiAvailable=true}:{mode?:"test"|"live"|null;root?:boolean;aiAvailable?:boolean}={}){
 const learningAreas=globalDestinations.filter(x=>x.href!=="/global?learn=human"&&(x.href!=="/global?learn=kids"||!!mode&&kidsEnabled(process.env)));
 return <main className={styles.home}>
  <section className={styles.hero} aria-labelledby="global-home-title">
   <div className={styles.heroContent}>
    <h1 id="global-home-title">The Learning Partner for Families Around the World.</h1>
    <p>Personalised AI learning, exam and career preparation, languages, financial literacy and live tutoring. Learn at your own pace, wherever you are.</p>
    {mode&&<div className={styles.heroActions}>
     <Link href="/global?learn=credits" className={styles.heroButton}>{aiAvailable?"Start with 10 free credits":"View learning credits"} <ArrowRight size={18} aria-hidden/></Link>
     <Link href="#learning-centres" className={styles.heroExplore}>Explore learning centres</Link>
    </div>}
   </div>
   <div className={styles.heroVisual}>
    <Image src="/images/home/final-cta-family.jpg" alt="A parent and child learning together at home" width={1536} height={1024} className={styles.heroImage} unoptimized fetchPriority="high"/>
   </div>
  </section>
  <section id="learning-centres" className={styles.learningSection} aria-labelledby="learning-heading">
   <h2 id="learning-heading">What would you like to learn?</h2>
   <nav aria-label="Learning areas" className={styles.learningGrid}>
    {learningAreas.map(({title,href,description,icon:Icon,tone})=><Link key={href} href={href} data-tone={tone} className={styles.learningCard}>
     <span className={styles.learningIcon}><Icon size={25} aria-hidden/></span>
     <div className={styles.cardText}><h3>{title}</h3>{mode&&<p>{description}</p>}</div>
     <ArrowRight aria-hidden className={styles.cardArrow} size={19}/>
    </Link>)}
   </nav>
   {mode&&<div style={{display:'flex',flexWrap:'wrap',gap:12,marginTop:18}}><Link href="/languages/spanish" style={{color:'#6d28d9',fontWeight:700}}>Learn Spanish →</Link><Link href="/languages/mandarin" style={{color:'#6d28d9',fontWeight:700}}>Learn Mandarin →</Link></div>}
  </section>
  {mode&&<section className={styles.wallet} aria-labelledby="wallet-heading">
   <span className={styles.walletIcon}><Wallet size={25} aria-hidden/></span>
   <div className={styles.walletCopy}><h2 id="wallet-heading">One AI credit wallet</h2><p>Use credits across AI learning areas. Starter-credit availability is subject to shared limits. Live lessons and premium academy access are separate.</p></div>
   <Link href="/global?learn=credits" className={styles.walletLink}>View credits and packs <ArrowRight size={16} aria-hidden/></Link>
  </section>}
  <section className={styles.tutor} aria-labelledby="live-tutor-heading">
   <div className={styles.tutorVisual}><Image src="/images/home/hero-family-learning.jpg" alt="A learner enjoying an online lesson with a tutor" width={1672} height={941} className={styles.tutorImage} unoptimized loading="lazy"/></div>
   <div className={styles.tutorContent}>
    <span className={styles.tutorIcon}><Video size={23} aria-hidden/></span>
    <h2 id="live-tutor-heading">Live 1 to 1 Tutors</h2>
    <p>Prefer a real teacher? Book personalised online lessons, built around your learning needs and schedule.</p>
    <Link href="/global?learn=human" className={styles.tutorButton}>Find a live tutor <ArrowRight size={18} aria-hidden/></Link>
   </div>
  </section>
  {mode==="test"&&<p className={styles.notice}>Private release preview · test credits only · no live charges.</p>}
  {!mode&&<p className={styles.notice}>Private administrator pilot · No new charges or public access enabled.</p>}
  {root&&<div className={styles.bottomLinks}><Link href="/login">Already have an account? Sign in</Link><Link href="/financial-education">Existing Financial Literacy Academy</Link></div>}
 </main>;
}

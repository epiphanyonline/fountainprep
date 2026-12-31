"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, UserRound, UsersRound } from "lucide-react";
import { supabase } from "@/app/lib/supabase";
import { destinationLabel, learningAccount, learningLoginHref, learningMetadata, requiresParent, type LearningAccount } from "./journey";
import styles from "./LearningSignupForm.module.css";

const inputStyle = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-200";

export default function LearningSignupForm({next, initialAccount}: {next: string; initialAccount?: LearningAccount}) {
  const parentOnly = requiresParent(next);
  const [account, setAccount] = useState<LearningAccount>(parentOnly ? "PARENT" : initialAccount ?? learningAccount(next));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [resendUntil, setResendUntil] = useState(0);
  const loginHref = learningLoginHref(next);
  const destination = destinationLabel(next);

  function confirmationUrl() {
    const origin = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, "");
    return origin + learningLoginHref(next, true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || sentTo) return;
    const cleanName = name.trim(), cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !cleanEmail || password.length < 8 || !accepted) {
      setError("Enter your name, email and a password of at least 8 characters, and accept the terms.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const {data, error: signupError} = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: confirmationUrl(),
          data: learningMetadata(cleanName, next, account, timezone),
        },
      });
      if (signupError || !data.user) {
        if (signupError?.status === 429) setError("Too many attempts. Please wait a little before trying again.");
        else if (signupError?.code === "weak_password") setError("Choose a stronger password and try again.");
        else setError("We couldn’t complete registration. Please try again, or sign in if you already have an account.");
        return;
      }
      // Supabase may return an obfuscated user for an existing address.
      // Only report a conversion for a genuinely created identity.
      if (data.user.identities?.length) {
        const fbq = (window as Window & {fbq?: (...args: unknown[]) => void}).fbq;
        if (typeof fbq === "function") {
          try { fbq("track", "CompleteRegistration", {content_name: "Fountain Prep Learning Account", status: "created"}); } catch { /* analytics must not interrupt signup */ }
        }
      }
      if (data.session && data.user.email_confirmed_at) {
        window.location.assign(next);
        return;
      }
      setPassword("");
      setSentTo(cleanEmail);
      setResendUntil(Date.now() + 60_000);
    } catch {
      setError("Registration is unavailable right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (busy || !sentTo) return;
    if (Date.now() < resendUntil) {
      setNotice("Please wait at least one minute between verification emails.");
      return;
    }
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const {error: resendError} = await supabase.auth.resend({
        type: "signup", email: sentTo, options: {emailRedirectTo: confirmationUrl()},
      });
      setResendUntil(Date.now() + 60_000);
      if (resendError) setError("We couldn’t resend the email yet. Please try again in a minute.");
      else setNotice("If confirmation is still required, a new email is on its way.");
    } catch {
      setError("Unable to resend right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="mx-auto max-w-2xl px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
    <Link href="/global" className={styles.link + " inline-flex items-center gap-2 text-sm font-semibold"}><ArrowLeft size={16}/> All learning centres</Link>
    <section className="mt-4 overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
      <header className="bg-gradient-to-br from-[#28124f] to-[#6930be] px-6 py-7 text-white sm:px-8">
        <p className="text-sm font-semibold text-violet-100">Fountain Prep · {destination}</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{sentTo ? "Check your email" : "Create your free learning account"}</h1>
        {!sentTo && <p className="mt-3 text-sm leading-relaxed text-violet-100">Start with 10 free AI credits, subject to shared capacity. No card or tutor booking required.</p>}
      </header>
      {sentTo ? <div className="space-y-5 px-6 py-7 sm:px-8">
        <div className="flex items-start gap-3">
          <Mail className="mt-1 shrink-0 text-violet-700" size={26}/>
          <div><h2 className="text-lg font-semibold">Verify your email address</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">Check <strong className="break-all">{sentTo}</strong> for the confirmation link. Follow it to continue to {destination}. If you already have an account, sign in instead.</p></div>
        </div>
        <p className="text-sm text-slate-600">Can’t find the email? Check your spam or junk folder.</p>
        <Link href={loginHref} className={styles.lightLink + " flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 font-semibold"}>Continue to sign in <ArrowRight size={17}/></Link>
        <button type="button" disabled={busy} onClick={()=>void resend()} className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm font-semibold text-violet-800 disabled:opacity-60">{busy ? "Sending…" : "Resend verification email"}</button>
        {notice && <p role="status" className="text-sm text-slate-600">{notice}</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      </div> : <form onSubmit={submit} className="space-y-5 px-6 py-7 sm:px-8">
        {parentOnly ? <div className="flex items-start gap-3 rounded-xl bg-violet-50 p-4 text-sm">
          <UsersRound className="shrink-0 text-violet-700" size={22}/>
          <div><strong>Parent or guardian account</strong><p className="mt-1 text-slate-600">You manage your child’s learning and credits. Use your own name and email.</p></div>
        </div> : <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-semibold">Who is learning?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([{type:"ADULT_LEARNER",label:"I’m learning",description:"Adult learner, aged 18+",Icon:UserRound},{type:"PARENT",label:"I’m a parent or guardian",description:"Manage learning for my family",Icon:UsersRound}] as const).map(({type,label,description,Icon})=><label key={type} className={styles.choiceRow + " rounded-xl border p-3 " + (account===type?"border-violet-600 bg-violet-50":"border-slate-300")}>
              <input name="learningAccount" type="radio" value={type} checked={account===type} onChange={()=>setAccount(type)} className={styles.choiceControl}/>
              <div className={styles.choiceText}><Icon className="mb-1 text-violet-700" size={20}/><strong className="block text-sm">{label}</strong><span className="text-xs text-slate-600">{description}</span></div>
            </label>)}
          </div>
        </fieldset>}
        <label className="block text-sm font-semibold">Full name<input className={inputStyle} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/></label>
        <label className="block text-sm font-semibold">Email address<input className={inputStyle} type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254} placeholder="you@example.com"/></label>
        <label className="block text-sm font-semibold">Password<input className={inputStyle} type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} maxLength={128} aria-describedby="learning-password-help"/><span id="learning-password-help" className="mt-1 block text-xs font-normal text-slate-600">At least 8 characters.</span></label>
        <label className={styles.choiceRow + " rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-700"}><input type="checkbox" className={styles.choiceControl} required checked={accepted} onChange={e=>setAccepted(e.target.checked)}/><span className={styles.choiceText}>I am 18 or older and agree to the <Link href="/terms" target="_blank" rel="noreferrer" className={styles.link + " font-semibold"}>Terms and Conditions</Link> and <Link href="/data-protection-policy" target="_blank" rel="noreferrer" className={styles.link + " font-semibold"}>Data Protection Policy</Link>.</span></label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button type="submit" disabled={busy || !accepted} className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3.5 font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500">{busy ? "Creating account…" : "Create free account"} <ArrowRight size={18}/></button>
        <p className="flex items-center gap-2 text-xs text-slate-600"><CheckCircle2 className="shrink-0 text-violet-700" size={16}/> One account for all eligible learning centres.</p>
        <p className="border-t border-slate-100 pt-4 text-center text-sm text-slate-700">Already have an account? <Link href={loginHref} className={styles.link + " font-semibold"}>Sign in</Link></p>
      </form>}
    </section>
  </main>;
}

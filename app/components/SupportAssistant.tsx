'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, CreditCard, GraduationCap, Languages, LifeBuoy, MessageCircle, Send, ShieldCheck, Wallet, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import styles from './SupportPanel.module.css'

const topics = [
  { key: 'language', label: 'Spanish & Mandarin', question: 'Learn Spanish or Mandarin', Icon: Languages },
  { key: 'credits', label: 'How credits work', question: 'How do credits work?', Icon: Wallet },
  { key: 'pricing', label: 'Pricing', question: 'Pricing', Icon: CreditCard },
  { key: 'starting', label: 'Getting started', question: 'Getting started', Icon: Zap },
  { key: 'kids', label: 'Fountain Kids', question: 'Fountain Kids', Icon: BookOpen },
  { key: 'tutors', label: 'Live tutors', question: 'Live tutors', Icon: GraduationCap },
] as const

export default function SupportAssistant({ contact }: { contact: () => void }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [activeTopic, setActiveTopic] = useState('')
  const requestInFlight = useRef(false)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (answer || busy) resultRef.current?.scrollIntoView({ block: 'nearest' })
  }, [answer, busy])

  async function ask(q: string, topic?: string) {
    if (!q.trim() || requestInFlight.current) return
    requestInFlight.current = true
    setBusy(true)
    setActiveTopic(topic || '')
    setQuestion(q)
    setAnswer('')
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token
      const r = await fetch('/api/support/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
        body: JSON.stringify({ question: q, topic }),
      })
      const data = await r.json()
      setAnswer(data.answer || data.error || 'Please contact our team.')
    } catch {
      setAnswer('Instant support is unavailable. Please contact our team.')
    } finally {
      requestInFlight.current = false
      setBusy(false)
    }
  }

  async function balance() {
    if (requestInFlight.current) return
    requestInFlight.current = true
    setBusy(true)
    setActiveTopic('balance')
    setAnswer('')
    setQuestion('My credit balance')
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token
      if (!token) {
        setAnswer('Sign in to check your own credit balance.')
        return
      }
      const r = await fetch('/global/api/usage', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      const data = await r.json(), w = data.trialCredits
      if (!r.ok || data.source !== 'wallet' || !Number.isSafeInteger(w?.remaining)) {
        setAnswer('Open My AI credits for your current balance and payment status.')
        return
      }
      setAnswer('Your credit balance is ' + w.remaining + '. ' + (w.reviewRequired ? 'Your account needs review; please contact our team.' : 'You can view payment history and available packs in My AI credits.'))
    } catch {
      setAnswer('Open My AI credits to view your balance.')
    } finally {
      requestInFlight.current = false
      setBusy(false)
    }
  }

  return (
    <div className={styles.assistant}>
      <p className={styles.intro}>Get instant AI guidance on Fountain Prep. For payments, cancellations or account issues, contact our team.</p>

      <section aria-label="Popular support topics">
        <h3 className={styles.sectionLabel}>Popular topics</h3>
        <div className={styles.topics}>
          {topics.map(({ key, label, question: q, Icon }) => (
            <button key={key} type="button" className={styles.topic} disabled={busy} aria-pressed={activeTopic === key} onClick={() => void ask(q, key)}>
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          <button type="button" className={styles.topic + ' ' + styles.topicWide} disabled={busy} aria-pressed={activeTopic === 'balance'} onClick={() => void balance()}>
            <Wallet size={16} aria-hidden="true" />
            <span>My credit balance</span>
          </button>
        </div>
      </section>

      <form className={styles.questionForm} onSubmit={event => { event.preventDefault(); void ask(question) }}>
        <div className={styles.labelRow}>
          <label htmlFor="support-question">Your question</label>
          <span className={styles.charCount}>{question.length}/500</span>
        </div>
        <textarea id="support-question" className={styles.input} rows={3} maxLength={500} value={question} onChange={event => { setQuestion(event.target.value); setActiveTopic('') }} placeholder="Type your question here..." required />
        <p className={styles.privacy}><ShieldCheck size={15} aria-hidden="true" /><span>Do not share passwords, card details or children’s personal information.</span></p>
        <button type="submit" disabled={busy || !question.trim()} className={styles.primaryButton}>
          {busy ? 'Checking…' : 'Ask support'}<Send size={16} aria-hidden="true" />
        </button>
      </form>

      {(busy || answer) && (
        <div className={styles.answer} ref={resultRef} role="status" aria-live="polite" aria-busy={busy}>
          <div className={styles.answerHeading}><MessageCircle size={16} aria-hidden="true" /> AI support response</div>
          <p className={styles.answerText + (busy ? ' ' + styles.answerBusy : '')}>{busy ? 'Finding an answer…' : answer}</p>
        </div>
      )}

      <div className={styles.footer}>
        <a href="/global?learn=credits"><Wallet size={14} aria-hidden="true" /> My AI credits</a>
        <button type="button" onClick={contact}><LifeBuoy size={14} aria-hidden="true" /> Contact our team <ArrowRight size={13} aria-hidden="true" /></button>
      </div>
    </div>
  )
}

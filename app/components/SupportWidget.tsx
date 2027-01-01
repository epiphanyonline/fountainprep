'use client'

import { useEffect, useRef, useState } from 'react'
import { CheckCircle, CircleHelp, Headphones, MessageCircle, Send, ShieldCheck, Sparkles, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import SupportAssistant from './SupportAssistant'
import styles from './SupportPanel.module.css'

const categories = [
  ['general', 'General enquiry'],
  ['tutor application', 'Tutor application'],
  ['pricing', 'Pricing'],
  ['booking', 'Booking'],
  ['payment', 'Payment'],
  ['lesson', 'Lesson'],
  ['complaint', 'Complaint'],
  ['safeguarding', 'Safeguarding'],
  ['technical', 'Technical issue'],
] as const

export default function SupportWidget() {
  const [open, setOpen] = useState(false)
  const [assistant, setAssistant] = useState(true)
  const [visitorName, setVisitorName] = useState('')
  const [visitorEmail, setVisitorEmail] = useState('')
  const [visitorPhone, setVisitorPhone] = useState('')
  const [role, setRole] = useState('VISITOR')
  const [category, setCategory] = useState('general')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [ticketNumber, setTicketNumber] = useState('')
  const [signedInEmail, setSignedInEmail] = useState('')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const requestInFlight = useRef(false)

  useEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (dialog && !dialog.open) dialog.showModal()
    closeRef.current?.focus({ preventScroll: true })
    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setSignedInEmail(data.session?.user.email || '')
    }).catch(() => {})
    return () => {
      active = false
      document.body.style.overflow = previousOverflow
      if (dialog?.open) dialog.close()
      launcherRef.current?.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    bodyRef.current?.scrollTo({ top: 0 })
  }, [assistant, submitted, open])

  async function submitEnquiry() {
    if (requestInFlight.current) return
    setStatus('')
    setTicketNumber('')

    if (!subject.trim() || !message.trim()) {
      setStatus('Please enter a subject and message.')
      return
    }
    requestInFlight.current = true
    setSending(true)
    setStatus('Sending…')

    try {
      const session = (await supabase.auth.getSession()).data.session
      if (!visitorEmail.trim() && !session?.user.email) {
        setStatus('Please enter your email so we can reply.')
        return
      }
      const token = session?.access_token
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
        body: JSON.stringify({ visitorName, visitorEmail, visitorPhone, role: role || 'VISITOR', category, subject, message }),
      })
      const result = await res.json()
      if (!res.ok) {
        setStatus(result.error || 'Unable to send message.')
        return
      }
      setTicketNumber(result.ticketNumber || '')
      setSubmitted(true)
      setStatus('')
      setSubject('')
      setMessage('')
      setVisitorName('')
      setVisitorEmail('')
      setVisitorPhone('')
      setCategory('general')
      setRole('VISITOR')
    } catch {
      setStatus('Unable to send message right now. Please try again.')
    } finally {
      setSending(false)
      requestInFlight.current = false
    }
  }

  function closePanel() {
    setOpen(false)
    setAssistant(true)
    setSubmitted(false)
    setStatus('')
    setTicketNumber('')
    setSignedInEmail('')
  }

  return (
    <>
      <button ref={launcherRef} type="button" className={styles.launcher} onClick={() => setOpen(true)} aria-label="Open Fountain Prep support" aria-haspopup="dialog" aria-expanded={open}>
        <span className={styles.launcherIcon}><CircleHelp size={22} aria-hidden="true" /></span>
        <span className={styles.launcherText}>Need help?</span>
      </button>

      {open && (
        <dialog
          ref={dialogRef}
          className={styles.dialog}
          aria-labelledby="support-heading"
          aria-modal="true"
          onCancel={event => { event.preventDefault(); closePanel() }}
          onClick={event => {
            if (event.target === event.currentTarget) {
              const rect = event.currentTarget.getBoundingClientRect()
              if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closePanel()
            }
          }}
        >
          <header className={styles.header}>
            <span className={styles.headerIcon}><Headphones size={23} aria-hidden="true" /></span>
            <div className={styles.heading}>
              <p className={styles.eyebrow}>Fountain Prep Support</p>
              <h2 id="support-heading">How can we help?</h2>
            </div>
            <button ref={closeRef} type="button" className={styles.closeButton} onClick={closePanel} aria-label="Close support"><X size={21} aria-hidden="true" /></button>
          </header>

          {!submitted && (
            <div className={styles.tabs} role="group" aria-label="Support options">
              <button type="button" onClick={() => setAssistant(true)} aria-pressed={assistant} className={styles.tab}><Sparkles size={16} aria-hidden="true" /> Instant support</button>
              <button type="button" onClick={() => setAssistant(false)} aria-pressed={!assistant} className={styles.tab}><MessageCircle size={16} aria-hidden="true" /> Contact our team</button>
            </div>
          )}

          <div className={styles.body} ref={bodyRef}>
            {!submitted ? (
              <>
                <div hidden={!assistant}><SupportAssistant contact={() => setAssistant(false)} /></div>
                <div hidden={assistant}>
                  <form className={styles.contactForm} onSubmit={event => { event.preventDefault(); void submitEnquiry() }}>
                    <p className={styles.intro}>Send a message to our team. We’ll reply by email, typically within 24 hours.</p>
                    <div className={styles.fieldGrid}>
                      <div className={styles.field}>
                        <label htmlFor="support-name">Name <span className={styles.optional}>(optional)</span></label>
                        <input id="support-name" className={styles.input} value={visitorName} onChange={e => setVisitorName(e.target.value)} placeholder="Your name" autoComplete="name" maxLength={200} />
                      </div>
                      <div className={styles.field}>
                        <label htmlFor="support-phone">Phone <span className={styles.optional}>(optional)</span></label>
                        <input id="support-phone" className={styles.input} value={visitorPhone} onChange={e => setVisitorPhone(e.target.value)} placeholder="Phone number" type="tel" autoComplete="tel" maxLength={80} />
                      </div>
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="support-email">Email address</label>
                      <input id="support-email" className={styles.input} value={signedInEmail || visitorEmail} onChange={e => setVisitorEmail(e.target.value)} placeholder="you@example.com" type="email" autoComplete="email" maxLength={254} readOnly={!!signedInEmail} required={!signedInEmail} />
                    </div>
                    <div className={styles.fieldGrid}>
                      <div className={styles.field}>
                        <label htmlFor="support-role">I am a</label>
                        <select id="support-role" className={styles.input} value={role} onChange={e => setRole(e.target.value)}>
                          <option value="VISITOR">Visitor / learner</option>
                          <option value="PARENT">Parent</option>
                          <option value="TUTOR">Tutor</option>
                        </select>
                      </div>
                      <div className={styles.field}>
                        <label htmlFor="support-category">Enquiry type</label>
                        <select id="support-category" className={styles.input} value={category} onChange={e => setCategory(e.target.value)}>
                          {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="support-subject">Subject</label>
                      <input id="support-subject" className={styles.input} value={subject} onChange={e => setSubject(e.target.value)} placeholder="Briefly describe the issue" maxLength={200} required />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="support-message">Message</label>
                      <textarea id="support-message" className={styles.input} value={message} onChange={e => setMessage(e.target.value)} placeholder="Tell us how we can help…" rows={4} maxLength={8000} required />
                    </div>
                    <p className={styles.privacy}><ShieldCheck size={15} aria-hidden="true" /><span>Do not include passwords, card details or unnecessary children’s personal information.</span></p>
                    {status && <p role="status" className={styles.status + (sending ? ' ' + styles.sendingStatus : '')}>{status}</p>}
                    <button type="submit" className={styles.primaryButton} disabled={sending}>{sending ? 'Sending…' : 'Send message'}<Send size={16} aria-hidden="true" /></button>
                  </form>
                </div>
              </>
            ) : (
              <div className={styles.success} role="status">
                <span className={styles.successIcon}><CheckCircle size={27} aria-hidden="true" /></span>
                <h3>Message received</h3>
                <p>Thank you for contacting Fountain Prep. Our team typically responds within 24 hours.</p>
                {ticketNumber && <div className={styles.reference}><span>Your support reference</span><strong>{ticketNumber}</strong></div>}
                <p>Keep your reference number for any follow-up enquiries.</p>
                <button type="button" className={styles.primaryButton} onClick={closePanel}>Close</button>
              </div>
            )}
          </div>
        </dialog>
      )}
    </>
  )
}

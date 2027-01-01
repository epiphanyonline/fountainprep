import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import SupportAssistant from './SupportAssistant'
import SupportWidget from './SupportWidget'
vi.mock('../lib/supabase', () => ({ supabase: { auth: { getSession: vi.fn() } } }))

describe('support presentation', () => {
  it('retains all seven support shortcuts and the credit link', () => {
    const html = renderToStaticMarkup(<SupportAssistant contact={() => {}} />)
    for (const label of ['Spanish &amp; Mandarin', 'How credits work', 'Pricing', 'Getting started', 'Fountain Kids', 'Live tutors', 'My credit balance']) expect(html).toContain(label)
    expect(html).toContain('href="/global?learn=credits"')
    expect(html).toContain('Contact our team')
  })
  it('labels and limits questions, preserves privacy instructions, and disables blank sends', () => {
    const html = renderToStaticMarkup(<SupportAssistant contact={() => {}} />)
    expect(html).toContain('for="support-question"')
    expect(html).toContain('maxLength="500"')
    expect(html).toContain('0/500')
    expect(html).toContain('Do not share passwords, card details or children’s personal information.')
    expect(html).toMatch(/<button[^>]+type="submit"[^>]+disabled=""/)
    expect(html).toContain('Ask support')
  })
  it('exposes an accessible launcher without showing a dialog until opened', () => {
    const html = renderToStaticMarkup(<SupportWidget />)
    expect(html).toContain('aria-label="Open Fountain Prep support"')
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('<dialog')
  })
})

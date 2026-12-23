import { useEffect, useMemo, useRef } from 'react'
import { TogglePricingCards, type PricingPlan } from './vendor/TogglePricingCards'
import './PricingPage.css'
import { appUrl } from '../siteUrls'

const images = import.meta.glob('./pricing-art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const art = (name: string) => images['./pricing-art/' + name + '.webp']

const individualPlans: PricingPlan[] = [
  { name: 'Free', price: 0, yearlyPrice: 0, description: 'For getting started', artwork: art('free'), features: ['Worksheet workspace', 'Live fit checks', 'Everyday AI models', 'Creative design tools', 'Standard exports'], action: { label: 'Start free', href: appUrl('/') } },
  { name: 'Educator', price: 4, yearlyPrice: 3.2, yearlyTotal: 38.4, description: 'For everyday teaching', artwork: art('educator'), popular: true, features: ['Everything in Free', 'Powerful open-source AI models', 'Expanded worksheet library', 'Cloud workspace sync', 'More Creative templates'], action: { label: 'Enquire about Educator', href: 'mailto:sales@sheshat.tech?subject=Educator%20plan' } },
  { name: 'Scholar', price: 20, yearlyPrice: 16, yearlyTotal: 192, description: 'For advanced creative work', artwork: art('scholar'), features: ['Everything in Educator', 'Frontier AI models', 'Advanced template tools', 'Expanded AI usage', 'Priority support'], action: { label: 'Enquire about Scholar', href: 'mailto:sales@sheshat.tech?subject=Scholar%20plan' } },
]
const schoolPlans: PricingPlan[] = [
  { name: 'School Unlimited', price: 4000, unit: 'year', description: 'One annual price per school', artwork: art('school'), features: ['Unlimited teacher and student seats', 'Shared school workspace', 'Centralized administration', 'Onboarding support'], action: { label: 'Enquire about schools', href: 'mailto:sales@sheshat.tech?subject=School%20Unlimited%20enquiry' } },
  { name: 'Custom', price: -1, description: 'For districts and school networks', artwork: art('custom'), features: ['Multi-school arrangements', 'Deployment planning', 'Custom onboarding', 'Dedicated support options'], action: { label: 'Contact sales', href: 'mailto:sales@sheshat.tech?subject=Custom%20school%20enquiry' } },
]
const comparison: Array<[string, string, string, string]> = [
  ['Worksheet workspace', 'Included', 'Included', 'Included'],
  ['Live fit checks', 'Included', 'Included', 'Included'],
  ['Creative tools', 'Included', 'Expanded', 'Advanced'],
  ['AI model access', 'Everyday models', 'Powerful open-source models', 'Frontier models'],
  ['Workspace sync', 'Local', 'Cloud', 'Cloud'],
  ['Template library', 'Standard', 'Expanded', 'Advanced'],
  ['Support', 'Standard', 'Standard', 'Priority'],
]

export default function PricingPage() {
  const plans = useMemo(() => individualPlans, [])
  const notice = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    let acknowledged = false
    try { acknowledged = sessionStorage.getItem('sheshat-pricing-notice') === 'dismissed' } catch { /* Storage may be unavailable. */ }
    if (!acknowledged && !notice.current?.open) notice.current?.showModal()
  }, [])
  const acknowledgeNotice = () => {
    try { sessionStorage.setItem('sheshat-pricing-notice', 'dismissed') } catch { /* Storage may be unavailable. */ }
  }
  return <div className="sh-pricing"><div className="sh-pricing-wrap">
    <dialog ref={notice} className="sh-pricing-notice" aria-labelledby="pricing-notice-title" aria-describedby="pricing-notice-description" onClose={acknowledgeNotice}>
      <div className="sh-notice-label"><span aria-hidden="true">!</span> Pricing notice</div>
      <h2 id="pricing-notice-title">THIS IS A DEMO PAGE</h2>
      <p id="pricing-notice-description"><strong>Sheshat is currently free for everyone.</strong> The plans and prices shown here are examples only.</p>
      <button type="button" onClick={() => notice.current?.close()}>Got it</button>
    </dialog>
    <section className="sh-pricing-hero" aria-labelledby="pricing-title">
      <div className="sh-pricing-kicker"><i /> Sheshat pricing <span>Demo</span></div>
      <h1 id="pricing-title">Plans for teachers<br />and schools.</h1>
      <p>Start with the classroom workspace. Choose a plan as your needs grow.</p>
    </section>
    <section aria-label="Individual plans">
      <TogglePricingCards className="sh-pricing-cards" plans={plans} discountLabel="Save 20%" />
    </section>
    <section className="sh-school-section" aria-labelledby="school-title">
      <div className="sh-section-heading"><div><div className="sh-pricing-kicker"><i /> Institutions</div><h2 id="school-title">For schools</h2></div>
        <p>Annual licensing for a whole school or a group of schools.</p></div>
      <TogglePricingCards className="sh-pricing-cards sh-school-cards" plans={schoolPlans} hideToggle />
    </section>
    <section className="sh-compare-section" aria-labelledby="compare-title">
      <h2 id="compare-title">Compare individual plans</h2>
      <div className="sh-compare-scroll"><table className="sh-compare">
        <thead><tr><th scope="col">Feature</th>{plans.map(p => <th key={p.name} scope="col">{p.name}</th>)}</tr></thead>
        <tbody>{comparison.map(([feature, ...values]) => <tr key={feature}><th scope="row">{feature}</th>{values.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
    <section className="sh-pricing-faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Pricing questions</h2>
      {[
        ['Is School Unlimited priced per seat?', 'The demo plan is a flat $4,000 per year with unlimited seats for one school.'],
        ['Who is the Custom plan for?', 'Districts and school networks can discuss their requirements with the Sheshat sales team.'],
        ['How much do I save yearly?', 'Yearly billing saves 20% on Educator and Scholar. School plans use annual agreements.'],
        ['Can I purchase a plan here?', 'This page is a pricing demo. Paid plans do not collect payment or activate subscriptions.'],
      ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>
    <p className="sh-demo-note">Demo pricing and proposed features. No payments are collected on this page.</p>
  </div></div>
}

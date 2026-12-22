import { useEffect, useRef, useState } from 'react'
import ArrowRight from 'reicon-react/icons/ArrowRight'
import Check from 'reicon-react/icons/Check'
import { appUrl } from '../siteUrls'
import './PricingPage.css'

type Plan = {
  name: string
  price: number | null
  description: string
  features: string[]
  action: string
  featured?: boolean
}

const individualPlans: Plan[] = [
  { name: 'Free', price: 0, description: 'For getting started', features: ['Worksheet workspace', 'Live fit checks', 'Creative design tools', 'Standard exports'], action: 'Start free' },
  { name: 'Educator', price: 4, description: 'For everyday teaching', features: ['Everything in Free', 'Expanded worksheet library', 'Cloud workspace sync', 'More Creative templates'], action: 'Preview Educator', featured: true },
  { name: 'Scholar', price: 20, description: 'For power users', features: ['Everything in Educator', 'Advanced template tools', 'Expanded AI usage', 'Priority support'], action: 'Preview Scholar' },
]

const schoolPlans: Plan[] = [
  { name: 'School Unlimited', price: 4000, description: 'One annual price per school', features: ['Unlimited teacher and student seats', 'Shared school workspace', 'Centralized administration', 'Onboarding support'], action: 'Enquire about schools' },
  { name: 'Custom', price: null, description: 'For districts and school networks', features: ['Multi-school arrangements', 'Deployment planning', 'Custom onboarding', 'Dedicated support options'], action: 'Contact sales' },
]

const comparison: Array<[string, string, string, string]> = [
  ['Worksheet workspace', 'Included', 'Included', 'Included'],
  ['Live fit checks', 'Included', 'Included', 'Included'],
  ['Creative tools', 'Included', 'Expanded', 'Advanced'],
  ['Workspace sync', 'Local', 'Cloud', 'Cloud'],
  ['Template library', 'Standard', 'Expanded', 'Advanced'],
  ['Support', 'Standard', 'Standard', 'Priority'],
]

export default function PricingPage() {
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly')
  const [selected, setSelected] = useState<Plan | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal()
    if (!selected && dialog.current?.open) dialog.current.close()
  }, [selected])

  const priceLabel = (plan: Plan, school = false) => {
    if (plan.price === null) return 'Custom'
    if (school) return '$4,000'
    return '$' + plan.price
  }
  const card = (plan: Plan, school = false) => (
    <article key={plan.name} className={'sh-pricing-card' + (plan.featured ? ' is-featured' : '') + (school ? ' is-school' : '')}>
      <header className="sh-plan-header">
        <div className="sh-plan-name"><h3>{plan.name}</h3>{plan.featured && <span>Popular</span>}</div>
        <div className="sh-plan-price">
          <strong>{priceLabel(plan, school)}</strong>
          {plan.price !== null && plan.price > 0 && <span>{school ? '/ year' : '/ month'}</span>}
        </div>
        <p>{!school && plan.price && period === 'yearly' ? '$' + (plan.price * 12) + ' billed yearly' : plan.description}</p>
      </header>
      <ul className="sh-plan-features">
        {plan.features.map(feature => <li key={feature}><Check size={16} /><span>{feature}</span></li>)}
      </ul>
      {plan.name === 'Free' ? <a className="sh-plan-action" href={appUrl('/')}>{plan.action}<ArrowRight size={15} /></a> :
        <button className="sh-plan-action" type="button" onClick={() => setSelected(plan)}>{plan.action}<ArrowRight size={15} /></button>}
    </article>
  )

  const schoolSelected = selected && schoolPlans.includes(selected)
  return (
    <div className="sh-pricing">
      <div className="sh-pricing-wrap">
        <section className="sh-pricing-hero" aria-labelledby="pricing-title">
          <div className="sh-pricing-kicker"><i /> Sheshat pricing <span>Demo</span></div>
          <h1 id="pricing-title">Plans for teachers<br />and schools.</h1>
          <div className="sh-pricing-intro">
            <p>Start with the classroom workspace. Choose a plan as your needs grow.</p>
            <div className="sh-billing-switch" role="group" aria-label="Billing period">
              <button type="button" aria-pressed={period === 'monthly'} onClick={() => setPeriod('monthly')}>Monthly</button>
              <button type="button" aria-pressed={period === 'yearly'} onClick={() => setPeriod('yearly')}>Yearly</button>
            </div>
          </div>
        </section>
        <section aria-label="Individual plans" className="sh-plan-grid">
          {individualPlans.map(plan => card(plan))}
        </section>
        <section className="sh-school-section" aria-labelledby="school-title">
          <div className="sh-section-heading">
            <div><div className="sh-pricing-kicker"><i /> Institutions</div><h2 id="school-title">For schools</h2></div>
            <p>Annual licensing for a whole school or a group of schools.</p>
          </div>
          <div className="sh-school-grid">{schoolPlans.map(plan => card(plan, true))}</div>
        </section>
        <section className="sh-compare-section" aria-labelledby="compare-title">
          <h2 id="compare-title">Compare individual plans</h2>
          <div className="sh-compare-scroll"><table className="sh-compare">
            <thead><tr><th scope="col">Feature</th>{individualPlans.map(p => <th key={p.name} scope="col">{p.name}</th>)}</tr></thead>
            <tbody>{comparison.map(([feature, ...values]) => <tr key={feature}><th scope="row">{feature}</th>{values.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody>
          </table></div>
        </section>
        <section className="sh-pricing-faq" aria-labelledby="faq-title">
          <h2 id="faq-title">Pricing questions</h2>
          {[
            ['Is School Unlimited priced per seat?', 'No. The demo plan is a flat $4,000 per year with unlimited seats for one school.'],
            ['Who is the Custom plan for?', 'Districts and school networks can discuss their requirements with the Sheshat sales team.'],
            ['Can I switch between monthly and yearly?', 'The billing switch shows the proposed individual plan totals. School plans use annual agreements.'],
            ['Can I purchase a plan here?', 'This page is a pricing demo. Paid plans do not collect payment or activate subscriptions.'],
          ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
        <p className="sh-demo-note">Demo pricing and proposed features. No payments are collected on this page.</p>
      </div>
      <dialog ref={dialog} className="sh-plan-dialog" aria-labelledby="plan-dialog-title" onClose={() => setSelected(null)} onClick={e => { if (e.target === e.currentTarget) setSelected(null) }}>
        {selected && <>
          <button className="sh-dialog-close" type="button" aria-label="Close plan preview" onClick={() => setSelected(null)}>×</button>
          <div className="sh-pricing-kicker"><i /> {schoolSelected ? 'School enquiry' : 'Plan preview'}</div>
          <h2 id="plan-dialog-title">{selected.name}</h2>
          <p>{selected.price === null ? 'Custom annual agreement' : schoolSelected ? '$4,000 per year · unlimited seats' : '$' + selected.price + ' per month' + (period === 'yearly' ? ' · $' + selected.price * 12 + ' billed yearly' : '')}</p>
          <p>{schoolSelected ? 'Contact Sheshat to discuss your school’s needs.' : 'This is a demo preview. No subscription will be created.'}</p>
          {schoolSelected ? <a className="sh-plan-action" href={'mailto:sales@sheshat.tech?subject=' + encodeURIComponent(selected.name + ' enquiry')}>Email sales <ArrowRight size={15} /></a> :
            <button className="sh-plan-action" type="button" onClick={() => setSelected(null)}>Done <Check size={15} /></button>}
        </>}
      </dialog>
    </div>
  )
}

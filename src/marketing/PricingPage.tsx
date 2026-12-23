import { useEffect, useMemo, useRef, useState } from 'react'
import { TogglePricingCards, type PricingPlan } from './vendor/TogglePricingCards'
import './PricingPage.css'
import { appUrl } from '../siteUrls'

const images = import.meta.glob('./pricing-art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const art = (name: string) => images['./pricing-art/' + name + '.webp']

const individualPlans: PricingPlan[] = [
  { name: 'Free', price: 0, yearlyPrice: 0, description: 'For getting started', artwork: art('free'), features: ['Worksheet workspace', 'Live fit checks', 'Everyday AI models', 'Creative design tools', 'Standard exports'], action: { label: 'Start free', href: appUrl('/') } },
  { name: 'Educator', price: 4, yearlyPrice: 3.2, yearlyTotal: 38.4, description: 'For everyday teaching', artwork: art('educator'), popular: true, features: ['Everything in Free', 'Powerful open-source AI models', 'Expanded worksheet library', 'Cloud workspace sync', 'More Creative templates'], action: { label: 'Subscribe to Educator', onClick: undefined } },
  { name: 'Scholar', price: 20, yearlyPrice: 16, yearlyTotal: 192, description: 'For advanced creative work', artwork: art('scholar'), features: ['Everything in Educator', 'Frontier AI models', 'Advanced template tools', 'Expanded AI usage', 'Priority support'], action: { label: 'Subscribe to Scholar', onClick: undefined } },
]
const schoolPlans: PricingPlan[] = [
  { name: 'School Unlimited', price: 4000, unit: 'year', description: 'One annual price per school', artwork: art('school'), features: ['Unlimited teacher and student seats', 'Shared school workspace', 'Centralized administration', 'Onboarding support'], action: { label: 'Subscribe for your school', onClick: undefined } },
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

type RazorpaySuccess = {
  razorpay_payment_id: string
  razorpay_subscription_id: string
  razorpay_signature: string
}
type RazorpayOptions = {
  key: string
  subscription_id: string
  name: string
  description: string
  image: string
  theme: { color: string }
  handler: (result: RazorpaySuccess) => void
  modal: { ondismiss: () => void }
}
type RazorpayCheckout = { open: () => void; on: (event: 'payment.failed', handler: (result: { error?: { description?: string } }) => void) => void }
type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayCheckout
let razorpayScript: Promise<void> | undefined

function loadRazorpay(): Promise<void> {
  const existing = (window as Window & { Razorpay?: RazorpayConstructor }).Razorpay
  if (existing) return Promise.resolve()
  if (razorpayScript) return razorpayScript
  const pending: Promise<void> = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Razorpay checkout could not load. Please try again.'))
    document.head.appendChild(script)
  })
  const retryable = pending.catch((error: unknown): never => {
    razorpayScript = undefined
    throw error
  })
  razorpayScript = retryable
  return retryable
}

export default function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly')
  const [paymentsReady, setPaymentsReady] = useState<boolean | null>(null)
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState('')
  const [noticeDismissed, setNoticeDismissed] = useState(false)
  const plans = useMemo(() => individualPlans, [])
  const notice = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    let active = true
    fetch('/api/payments/status')
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Status unavailable')))
      .then(data => { if (active) setPaymentsReady(data.ready === true) })
      .catch(() => { if (active) setPaymentsReady(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (paymentsReady === null || paymentsReady || noticeDismissed) return
    let acknowledged = false
    try { acknowledged = sessionStorage.getItem('sheshat-pricing-notice') === 'dismissed' } catch { /* Storage may be unavailable. */ }
    if (acknowledged) setNoticeDismissed(true)
    else if (!notice.current?.open) notice.current?.showModal()
  }, [paymentsReady, noticeDismissed])
  const acknowledgeNotice = () => {
    setNoticeDismissed(true)
    try { sessionStorage.setItem('sheshat-pricing-notice', 'dismissed') } catch { /* Storage may be unavailable. */ }
  }

  const launchCheckout = async (tier: 'educator' | 'scholar' | 'school') => {
    if (checkoutBusy) return
    setCheckoutBusy(true)
    setCheckoutMessage('Preparing Razorpay checkout…')
    try {
      const response = await fetch('/api/payments/subscriptions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ tier, period: tier === 'school' ? 'yearly' : billingPeriod }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Razorpay checkout could not start.')
      await loadRazorpay()
      const Constructor = (window as Window & { Razorpay?: RazorpayConstructor }).Razorpay
      if (!Constructor) throw new Error('Razorpay checkout could not load. Please try again.')
      const planName = tier === 'school' ? 'School Unlimited' : tier === 'educator' ? 'Educator' : 'Scholar'
      const yearly = tier === 'school' || billingPeriod === 'yearly'
      const priceDescription = tier === 'school' ? '$4,000 per year' : tier === 'educator' ? (yearly ? '$3.20/month, billed $38.40 yearly' : '$4/month') : (yearly ? '$16/month, billed $192 yearly' : '$20/month')
      const checkout = new Constructor({
        key: data.keyId,
        subscription_id: data.subscriptionId,
        name: 'Sheshat',
        description: planName + ' · ' + priceDescription + ' · recurring subscription',
        image: '/sheshat-mark.png',
        theme: { color: '#17352f' },
        handler: async result => {
          try {
            const verification = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                checkoutToken: data.checkoutToken,
                razorpay_payment_id: result.razorpay_payment_id,
                razorpay_subscription_id: result.razorpay_subscription_id,
                razorpay_signature: result.razorpay_signature,
              }),
            })
            const verified = await verification.json()
            if (!verification.ok || !verified.verified) throw new Error(verified.error || 'Could not verify the Razorpay confirmation.')
            setCheckoutMessage('Subscription authorised. Razorpay will manage recurring billing and send its payment updates.')
          } catch (error) {
            setCheckoutMessage(error instanceof Error ? error.message : 'Could not verify the Razorpay confirmation.')
          } finally {
            setCheckoutBusy(false)
          }
        },
        modal: { ondismiss: () => { setCheckoutBusy(false); setCheckoutMessage('Checkout closed.') } },
      })
      checkout.on('payment.failed', result => {
        setCheckoutBusy(false)
        setCheckoutMessage(result.error?.description || 'Payment did not complete. You can try again.')
      })
      checkout.open()
    } catch (error) {
      setCheckoutBusy(false)
      setCheckoutMessage(error instanceof Error ? error.message : 'Razorpay checkout could not start.')
    }
  }

  const paidAction = (name: 'educator' | 'scholar' | 'school', label: string) => ({
    label: checkoutBusy ? 'Opening checkout…' : label,
    disabled: checkoutBusy || paymentsReady === false,
    onClick: () => { void launchCheckout(name) },
  })
  const checkoutPlans = useMemo(() => [
    plans[0],
    { ...plans[1], action: paidAction('educator', 'Subscribe to Educator') },
    { ...plans[2], action: paidAction('scholar', 'Subscribe to Scholar') },
  ], [plans, billingPeriod, checkoutBusy, paymentsReady])
  const checkoutSchoolPlans = useMemo(() => [
    { ...schoolPlans[0], action: paidAction('school', 'Subscribe for your school') },
    schoolPlans[1],
  ], [billingPeriod, checkoutBusy, paymentsReady])
  return <div className="sh-pricing"><div className="sh-pricing-wrap">
    <dialog ref={notice} className="sh-pricing-notice" aria-labelledby="pricing-notice-title" aria-describedby="pricing-notice-description" onClose={acknowledgeNotice}>
      <div className="sh-notice-label"><span aria-hidden="true">!</span> Pricing notice</div>
      <h2 id="pricing-notice-title">PRICING PREVIEW</h2>
      <p id="pricing-notice-description"><strong>Sheshat is currently free for everyone.</strong> Online checkout will be available when Razorpay is configured.</p>
      <button type="button" onClick={() => notice.current?.close()}>Got it</button>
    </dialog>
    <section className="sh-pricing-hero" aria-labelledby="pricing-title">
      <div className="sh-pricing-kicker"><i /> Sheshat pricing {!paymentsReady && <span>Preview</span>}</div>
      <h1 id="pricing-title">Plans for teachers<br />and schools.</h1>
      <p>Start with the classroom workspace. Choose a plan as your needs grow.</p>
    </section>
    <section aria-label="Individual plans">
      <TogglePricingCards className="sh-pricing-cards" plans={checkoutPlans} defaultYearly={billingPeriod === 'yearly'} onYearlyChange={yearly => setBillingPeriod(yearly ? 'yearly' : 'monthly')} discountLabel="Save 20%" />
      {checkoutMessage && <p className="sh-checkout-message" role="status" aria-live="polite">{checkoutMessage}</p>}
    </section>
    <section className="sh-school-section" aria-labelledby="school-title">
      <div className="sh-section-heading"><div><div className="sh-pricing-kicker"><i /> Institutions</div><h2 id="school-title">For schools</h2></div>
        <p>Annual licensing for a whole school or a group of schools.</p></div>
      <TogglePricingCards className="sh-pricing-cards sh-school-cards" plans={checkoutSchoolPlans} hideToggle />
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
        ['Can I purchase a plan here?', paymentsReady ? 'Yes. Educator, Scholar and School Unlimited subscriptions use Razorpay checkout.' : 'Not yet. Sheshat is currently free and checkout will be available after Razorpay is configured.'],
        ['How does recurring billing work?', 'Subscriptions renew automatically at the selected monthly or yearly interval. Razorpay collects the initial authorisation in checkout.'],
      ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>
    <p className="sh-demo-note">{paymentsReady ? 'Paid plans are recurring subscriptions, processed securely by Razorpay.' : 'Sheshat is currently free for everyone. Paid checkout is not configured yet.'}</p>
  </div></div>
}

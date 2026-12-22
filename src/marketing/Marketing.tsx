import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import ArrowRight from 'reicon-react/icons/ArrowRight'
import ArrowUpRight from 'reicon-react/icons/ArrowUpRight'
import Cpu from 'reicon-react/icons/Cpu'
import Check from 'reicon-react/icons/Check'
import AlertCircle from 'reicon-react/icons/AlertCircle'
import ClipboardCheck from 'reicon-react/icons/ClipboardCheck'
import Clock3 from 'reicon-react/icons/Clock3'
import Database from 'reicon-react/icons/Database'
import Eye from 'reicon-react/icons/Eye'
import Gauge from 'reicon-react/icons/Gauge'
import Globe from 'reicon-react/icons/Globe'
import Layers from 'reicon-react/icons/Layers'
import Checklist from 'reicon-react/icons/Checklist'
import LockKeyhole from 'reicon-react/icons/LockKeyhole'
import Messages3 from 'reicon-react/icons/Messages3'
import Display from 'reicon-react/icons/Display'
import PenLine from 'reicon-react/icons/PenLine'
import Printer from 'reicon-react/icons/Printer'
import Route from 'reicon-react/icons/Route'
import EyeScan from 'reicon-react/icons/EyeScan'
import ShieldCheck from 'reicon-react/icons/ShieldCheck'

const Bot = Cpu
const CircleAlert = AlertCircle
const ListChecks = Checklist
const MessagesSquare = Messages3
const MonitorPlay = Display
const ScanEye = EyeScan
import Aurora from './Aurora/Aurora'
import GradientBlinds from './GradientBlinds/GradientBlinds'
import Prism from './Prism/Prism'
import SlicedWaves from './SlicedWaves/SlicedWaves'
import CountUp from './ReactBits/CountUp/CountUp'
import DecryptedText from './ReactBits/DecryptedText/DecryptedText'
import GradientText from './ReactBits/GradientText/GradientText'
import ShinyText from './ReactBits/ShinyText/ShinyText'
import { registerLandingTools } from '../webmcp'
import { appUrl, creativeUrl } from '../siteUrls'
import { animateMobileNavigation, mountMarketingMotion } from './marketingMotion'
import './Marketing.css'
import './Hoplite.css'

export type MarketingPageKind = 'overview' | 'webmcp' | 'creative' | 'privacy' | 'about' | 'terms' | 'changelog' | 'blog' | 'contact' | 'support' | 'unavailable' | 'pricing'

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  children: ReactNode
}

function navigate(path: string) {
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
}

function internalClick(event: MouseEvent<HTMLAnchorElement>, path: string) {
  if (!path.startsWith('/')) return
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigate(path)
}

function Link({ href, children, onClick, ...rest }: LinkProps) {
  return (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        const wasPrevented = event.defaultPrevented
        internalClick(event, href)
        if (!wasPrevented) onClick?.(event)
      }}
    >
      {children}
    </a>
  )
}

const pageMeta: Record<MarketingPageKind, { title: string; description: string }> = {
  overview: {
    title: 'Sheshat · Worksheet fit checks for real classrooms',
    description: 'Sheshat keeps source material, teacher edits, agent actions, and four live worksheet constraints on the same board.',
  },
  webmcp: {
    title: 'WebMCP · Sheshat',
    description: 'Registered browser tools let agents inspect, mutate, print, and verify the visible worksheet state.',
  },
  creative: {
    title: 'Creative suite · Included with Sheshat',
    description: 'A creative suite for presentations, classroom visuals, documents, exports, and editable design assets.',
  },
  privacy: {
    title: 'Privacy · Sheshat',
    description: 'What Sheshat collects, how your worksheets and designs are stored, and the choices you have.',
  },
  about: {
    title: 'About · Sheshat',
    description: 'Sheshat is a teacher-controlled worksheet workspace with live fit checks, WebMCP tools, and an included Creative suite.',
  },
  terms: {
    title: 'Terms · Sheshat',
    description: 'The terms for using the Sheshat website, worksheet workspace, and Creative studio.',
  },
  changelog: {
    title: 'Changelog · Sheshat',
    description: 'Current product changes across the worksheet workspace, WebMCP tools, and Creative suite.',
  },
  blog: {
    title: 'Blog · Sheshat',
    description: 'Short product notes about the Sheshat worksheet loop, WebMCP, and Creative suite.',
  },
  contact: {
    title: 'Contact · Sheshat',
    description: 'Contact Sheshat about classroom pilots, product questions, and the worksheet workspace.',
  },
  support: {
    title: 'Support · Sheshat',
    description: 'Support paths for the Sheshat worksheet workspace, WebMCP tools, and Creative suite.',
  },
  unavailable: {
    title: 'Service Unavailable · Sheshat',
    description: 'Sheshat is currently unavailable in your country.',
  },
  pricing: {
    title: 'Pricing · Sheshat',
    description: 'Simple, transparent pricing for teachers and schools. Free tier, individual plans, and unlimited school licenses.',
  },
}

const navigation: Array<{ href: string; label: string; page: MarketingPageKind }> = [
  { href: '/', label: 'Product', page: 'overview' },
  { href: '/creative', label: 'Creative', page: 'creative' },
  { href: '/webmcp', label: 'WebMCP', page: 'webmcp' },
  { href: '/pricing', label: 'Pricing', page: 'pricing' },
]

const sheshatEmails = {
  contact: 'contact@sheshat.tech',
  sales: 'sales@sheshat.tech',
  support: 'support@sheshat.tech',
} as const

const publicContactEmails = [
  { address: sheshatEmails.contact, subject: 'Sheshat inquiry', label: 'General questions' },
  { address: sheshatEmails.sales, subject: 'Sheshat classroom pilot', label: 'Classroom pilots and sales' },
  { address: sheshatEmails.support, subject: 'Sheshat support', label: 'Workspace support' },
] as const

function mailto(address: string, subject: string) {
  return `mailto:${address}?subject=${encodeURIComponent(subject)}`
}


function AnimatedLead({ text, className = '' }: { text: string; className?: string }) {
  return <p className={className}>{text}</p>
}


function AnimatedToolName({ tool, animateOn = 'hover' }: { tool: string; animateOn?: 'view' | 'hover' }) {
  return (
    <DecryptedText
      text={tool}
      animateOn={animateOn}
      effect="scramble"
      speed={34}
      maxIterations={8}
      sequential
      revealDirection="start"
      useOriginalCharsOnly
      parentClassName="reactbits-decrypted"
    />
  )
}

function AccentText({ children }: { children: ReactNode }) {
  return (
    <GradientText
      colors={['#385f4d', '#52715a', '#23362c']}
      animationSpeed={9}
      scale={2.8}
      yoyo={false}
      glow={0.04}
    >
      {children}
    </GradientText>
  )
}

function AnimatedCount({ to, decimals = 0, prefix = '', suffix = '' }: { to: number; decimals?: number; prefix?: string; suffix?: string }) {
  const reduceMotion = useReducedMotion()
  const finalValue = `${prefix}${to.toFixed(decimals)}${suffix}`
  if (reduceMotion) return <span>{finalValue}</span>
  return (
    <span className="reactbits-countup-shell" aria-label={finalValue}>
      <span aria-hidden="true">
        <CountUp
          to={to}
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
          duration={1.35}
          easing="expo"
          trigger="view"
          className="reactbits-countup"
        />
      </span>
    </span>
  )
}

function SectionHeading({ title, children, align = 'left' }: { title: string; children?: ReactNode; align?: 'left' | 'center' }) {
  return (
    <div className={`section-heading section-heading--${align}`} data-reveal>
      <h2>{title}</h2>
      {children ? <p>{children}</p> : null}
    </div>
  )
}

function Section({ className = '', id, children }: { className?: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className={`marketing-section ${className}`}>
      <div className="wrap">{children}</div>
    </section>
  )
}

function MarketingShell({ page, children }: { page: MarketingPageKind; children: ReactNode }) {
  const [prismBaseWidth, setPrismBaseWidth] = useState(12)

  useEffect(() => {
    const syncPrismWidth = () => setPrismBaseWidth(Math.max(3.25, Math.min(12, window.innerWidth / 80)))
    syncPrismWidth()
    window.addEventListener('resize', syncPrismWidth)
    return () => window.removeEventListener('resize', syncPrismWidth)
  }, [])
  const [menuOpen, setMenuOpen] = useState(false)
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => registerLandingTools(), [])

  useEffect(() => {
    const syncPath = () => setCurrentPath(window.location.pathname)
    window.addEventListener('popstate', syncPath)
    return () => window.removeEventListener('popstate', syncPath)
  }, [])

  useEffect(() => {
    let cancelled = false
    const momentsPath = '/assets/moments/moments.js'
    void import(/* @vite-ignore */ momentsPath).then((mod) => {
      if (!cancelled) mod.mountAll(document)
    }).catch(() => undefined)
    return () => { cancelled = true }
  }, [page])

  useEffect(() => {
    document.title = pageMeta[page].title
    document.querySelector('meta[name="description"]')?.setAttribute('content', pageMeta[page].description)
  }, [page])

  useEffect(() => {
    const sectionId = currentPath === '/workflow'
      ? 'workflow'
      : currentPath === '/checks'
        ? 'checks'
        : ''
    if (!sectionId) return undefined
    const timer = window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ block: 'start' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [page, currentPath])

  useEffect(() => {
    document.body.classList.add('marketing-route')
    return () => document.body.classList.remove('marketing-route')
  }, [])

  useLayoutEffect(() => {
    if (!rootRef.current) return undefined
    return mountMarketingMotion(rootRef.current)
  }, [page])

  useEffect(() => {
    if (!menuOpen) return undefined
    const menu = rootRef.current?.querySelector<HTMLElement>('#marketing-links')
    if (menu) animateMobileNavigation(menu)
    document.querySelector<HTMLAnchorElement>('#marketing-links .marketing-links__mobile a')?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return (
    <MotionConfig reducedMotion="user">
    <div ref={rootRef} className="marketing-site" data-page={page}>
      <a className="marketing-skip" href="#marketing-main">Skip to content</a>
      <Link href="/creative" className="marketing-announcement"><AuroraGround banner className="marketing-announcement__ground" /><span>Creative suite is now included</span> <ArrowRight size={14} /></Link>
      <header className="marketing-nav" data-enter>
        <Link href="/" className="marketing-brand" onClick={() => setMenuOpen(false)}>
          <img src="/sheshat-logo-transparent.webp" alt="Sheshat" />
        </Link>
        <nav id="marketing-links" className={`marketing-links ${menuOpen ? 'is-open' : ''}`} aria-label="Website">
          <div className="marketing-links__desktop">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className={item.page === page ? 'is-active' : ''} aria-current={item.page === page ? 'page' : undefined}>{item.label}</Link>
            ))}
          </div>
          <div className="marketing-links__mobile">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className={item.page === page ? 'is-active' : ''} aria-current={item.page === page ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{item.label}</Link>
            ))}
          </div>
        </nav>
        <div className="marketing-nav__actions">
          <Link href={appUrl('/')} className="button-arrow">Open workspace <ArrowUpRight size={15} /></Link>
          <button type="button" ref={menuButtonRef} className="marketing-menu" aria-expanded={menuOpen} aria-controls="marketing-links" aria-label="Toggle navigation" onClick={() => setMenuOpen((open) => !open)}>
            <span /><span />
          </button>
        </div>
      </header>
      <main id="marketing-main">{children}</main>
      <footer className="marketing-footer">
        <div className="marketing-footer__grid">
          <nav aria-label="Product">
            <strong>Product</strong>
            <Link href="/">Sheshat Worksheets</Link>
            <Link href="/creative">Sheshat Creative</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/support">Support</Link>
          </nav>
          <nav aria-label="Company">
            <strong>Company</strong>
            <Link href="/about">About</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/changelog">Changelog</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <nav aria-label="Contact">
            <strong>Contact</strong>
            {publicContactEmails.map((item) => (
              <a key={item.address} href={mailto(item.address, item.subject)} title={item.label}>{item.address}</a>
            ))}
          </nav>
        </div>
        <div className="marketing-footer__word" aria-hidden="true"><img src="/marketing/sheshat-footer-mark.webp" alt="" /></div>
        <div className="marketing-footer__beam" aria-hidden="true">
          <Prism
            animationType="rotate"
            timeScale={0.25}
            height={3.5}
            baseWidth={prismBaseWidth}
            scale={4}
            hueShift={0}
            colorFrequency={1}
            glow={0.28}
            offset={{ y: 20 }}
            interactive={false}
            resolution={0.5}
            lightMode
          />
        </div>
      </footer>
    </div>
    </MotionConfig>
  )
}

function AuroraGround({ children, className = '', dark = false, banner = false, vivid = false }: { children?: ReactNode; className?: string; dark?: boolean; banner?: boolean; vivid?: boolean }) {
  if (banner) {
    return (
      <div className={`aurora-ground ${className}`} aria-hidden="true">
        <Aurora
          colorStops={['#fff7ec', '#ff8d3c', '#ffd8a8', '#8d7cff', '#5548e8']}
          amplitude={0.28}
          blend={0.62}
          speed={0.12}
          height={0.95}
          scale={0.72}
          glow={0.82}
          brightness={1.05}
          layers={1}
          mouseInteraction={false}
          intro={false}
        />
        {children}
      </div>
    )
  }

  return (
    <div className={`aurora-ground ${dark ? 'aurora-ground--dark' : ''} ${className}`} aria-hidden="true">
      <GradientBlinds
        gradientColors={dark ? ['#111214', '#33231d', '#5b37dc', '#ff6a28', '#111214'] : banner ? ['#fffdf8', '#ffe7cf', '#ffc28d', '#a99cf7', '#7b6cf2', '#fffdf8', '#fffdf8', '#fffdf8'] : vivid ? ['#fffdf8', '#ffd06f', '#ff8a1f', '#ff6a28', '#e7492e', '#e7492e', '#2436f5', '#fffdf8'] : ['#fffdf8', '#fffdf8', '#fffdf8', '#fffdf8', '#ffd06f', '#ff6a28', '#5548e8', '#fffdf8']}
        angle={banner ? 0 : -24}
        noise={dark ? 0.34 : banner ? 0.04 : vivid ? 0.06 : 0.18}
        blindCount={banner ? 3 : vivid ? 28 : 18}
        blindMinWidth={banner ? 260 : vivid ? 44 : 64}
        mouseDampening={0.18}
        spotlightRadius={0.52}
        spotlightSoftness={1.1}
        spotlightOpacity={dark ? 0.44 : banner ? 0.12 : 0.34}
        shine={banner ? 0.18 : vivid ? 0.34 : 0.72}
        relief={banner ? 0.18 : vivid ? 0.2 : 0.56}
        glow={dark ? 0.72 : 0.38}
        sway={banner ? 0 : 0.18}
        speed={banner ? 0.2 : 0.58}
        gradientSpeed={banner ? 0 : 0.04}
        hoverTilt={banner ? 0 : 0.34}
        clickEffect="none"
        lightMode={!dark}
        intro
      />
      {children}
    </div>
  )
}

function ProductShot({
  src,
  alt,
  label,
  className = '',
  spotlight = false,
}: {
  src: string
  alt: string
  label: string
  className?: string
  spotlight?: boolean
}) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.figure
      className={`product-shot ${className}`}
      data-moment={spotlight ? 'cursor-spotlight' : undefined}
      data-moment-opts={spotlight ? '{"rest": [0.72, 0.28], "radius": 460}' : undefined}
      data-ui="true"
      whileHover={reduceMotion ? undefined : { y: -9, scale: 1.014, rotate: -0.35 }}
      transition={{ type: 'spring', duration: 0.42, bounce: 0 }}
    >
      <div className="product-shot__bar" aria-hidden="true"><i /><i /><i /><span>{label}</span></div>
      <img src={src} alt={alt} />
    </motion.figure>
  )
}

function Hero({
  title,
  lead,
  children,
  ground,
  compact = false,
  primary = { href: appUrl('/'), label: 'Open workspace' },
  secondary = { href: creativeUrl('/'), label: 'Try Creative suite' },
}: {
  title: string
  lead: string
  children?: ReactNode
  ground?: ReactNode
  compact?: boolean
  primary?: { href: string; label: string }
  secondary?: { href: string; label: string }
}) {
  return (
    <section className={`marketing-hero ${compact ? 'marketing-hero--compact' : ''}`}>
      {ground ?? <AuroraGround className="marketing-hero__ground" />}
      <div className="marketing-hero__inner wrap" data-enter>
        <div className="marketing-hero__copy">
          <h1>{title}</h1>
          <AnimatedLead text={lead} className="hero-lead" />
          <div className="hero-actions">
            {primary.href.startsWith('/creative/app/') || primary.href.startsWith('https://creative.sheshat.tech')
              ? <a href={primary.href} className="button-arrow">{primary.label} <ArrowRight size={15} /></a>
              : <Link href={primary.href} className="button-arrow">{primary.label} <ArrowRight size={15} /></Link>}
            <Link href={secondary.href} className="button-text">{secondary.label}</Link>
          </div>
        </div>
        {children}
      </div>
    </section>
  )
}

function LegalGround() {
  return (
    <div className="legal-ground" aria-hidden="true">
      <AuroraGround />
    </div>
  )
}

const checkCards = [
  {
    icon: Clock3,
    title: 'Completion time',
    value: '24.5 min',
    target: 'target 30 min',
    body: 'Response-mode base time plus a reading-word allowance. The aim is a worksheet that uses most of the class window without spilling past it.',
    width: '82%',
  },
  {
    icon: Gauge,
    title: 'Reading level',
    value: 'Grade 4.2',
    target: 'range 3.3–4.7',
    body: 'A transparent estimate from sentence length and long-word share, shown as a number the teacher can challenge and edit against.',
    width: '71%',
  },
  {
    icon: ListChecks,
    title: 'Question balance',
    value: '2 · 2 · 1',
    target: 'multiple choice · short · extended',
    body: 'Live response-type counts are compared with the teacher-defined ratio, with the tolerance visible instead of hidden in a score.',
    width: '76%',
  },
  {
    icon: ClipboardCheck,
    title: 'Standard coverage',
    value: '3 of 3',
    target: 'required standards',
    body: 'Requested curriculum identifiers are compared with the standard IDs attached to each question, so missing coverage is explicit.',
    width: '100%',
  },
]

function CheckCard({ check, detailed = false }: { check: typeof checkCards[number]; detailed?: boolean }) {
  const Icon = check.icon
  return (
    <article className={`check-card ${detailed ? 'check-card--detailed' : ''}`} data-reveal>
      <div className="check-card__head">
        <span><Icon size={18} /></span>
        <div><h3>{check.title}</h3><small>{check.target}</small></div>
        <strong>
            {check.title === 'Completion time' ? <AnimatedCount to={24.5} decimals={1} suffix=" min" /> : null}
            {check.title === 'Reading level' ? <AnimatedCount to={4.2} decimals={1} prefix="Grade " /> : null}
            {check.title === 'Question balance' ? <ShinyText text={check.value} color="#171613" shineColor="#6f8f78" trigger="view" speed={4.2} /> : null}
            {check.title === 'Standard coverage' ? <AnimatedCount to={3} suffix=" of 3" /> : null}
          </strong>
      </div>
      <div className="check-meter" aria-hidden="true"><i style={{ width: check.width }} /></div>
      <p>{check.body}</p>
      {detailed ? (
        <ul>
          <li>Recomputed after direct teacher edits.</li>
          <li>Recomputed after registered agent mutations.</li>
          <li>Visible in the same workspace as the worksheet.</li>
        </ul>
      ) : null}
    </article>
  )
}

function HeroAppFrame() {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rawY = useTransform(scrollYProgress, [0, 1], [reduceMotion ? 0 : 38, reduceMotion ? 0 : -38])
  const rawRotate = useTransform(scrollYProgress, [0, 1], [reduceMotion ? 0 : 1.8, reduceMotion ? 0 : -1.8])
  const y = useSpring(rawY, { stiffness: 82, damping: 24, mass: 0.8 })
  const rotate = useSpring(rawRotate, { stiffness: 82, damping: 24, mass: 0.8 })

  return (
    <motion.div
      ref={ref}
      className="hpl-hero__visual"
      data-ui="true"
      style={{ y, rotate }}
      whileHover={reduceMotion ? undefined : { rotateX: 2.2, rotateY: -2.4, scale: 1.008 }}
      transition={{ type: 'spring', duration: 0.48, bounce: 0 }}
    >
      <div className="hpl-app-frame">
        <div className="hpl-app-frame__chrome" aria-hidden="true">
          <i /><i /><i />
          <span>sheshat / shared worksheet board</span>
        </div>
        <img src="/marketing/worksheet-hero-real.webp" alt="Actual Sheshat worksheet workspace showing source material, editable questions, live fit checks, and agent activity" />
      </div>
      <motion.aside
        className="hpl-review-card"
        aria-label="Worksheet readiness summary"
        initial={reduceMotion ? false : { opacity: 0, x: 46, scale: 0.92 }}
        animate={reduceMotion ? undefined : { opacity: 1, x: 0, scale: 1 }}
        transition={{ type: 'spring', duration: 0.55, bounce: 0, delay: 0.42 }}
      >
        <div><strong>Photosynthesis review</strong><span>Ready for class</span></div>
        <ul>
          <li><Check size={13} /> Completion time</li>
          <li><Check size={13} /> Reading level</li>
          <li><Check size={13} /> Question balance</li>
          <li><Check size={13} /> Standards coverage</li>
        </ul>
        <Link href={appUrl('/')} className="hpl-review-card__button">Open workspace</Link>
      </motion.aside>
    </motion.div>
  )
}

function FlowInputCards() {
  return (
    <div className="hpl-flow__inputs">
      <article className="hpl-mini-card">
        <h3>Bring classroom source material</h3>
        <div className="hpl-icon-row" aria-hidden="true">
          <span><ScanEye size={17} /></span><span><Layers size={17} /></span><span><Database size={17} /></span>
        </div>
      </article>
      <article className="hpl-mini-card">
        <h3>Standards, time and question mix</h3>
        <div className="hpl-token-grid">
          <span><AccentText>Completion time</AccentText></span><span><AccentText>Grade 4</AccentText></span><span><AccentText>Reading target</AccentText></span><span><AccentText>Standards</AccentText></span><span><AccentText>Question mix</AccentText></span>
        </div>
      </article>
      <article className="hpl-mini-card hpl-prompt-card">
        <h3>Describe it anywhere</h3>
        <div><span>Make a six-question photosynthesis review for Friday.</span><b><ArrowUpRight size={15} /></b></div>
      </article>
    </div>
  )
}

function FlowCenterCard() {
  const rows = ['Read the source notes', 'Draft six questions', 'Balance response types', 'Tag standards', 'Estimate completion time', 'Check reading level', 'Surface weak items', 'Prepare print output']
  const reduceMotion = useReducedMotion()
  return (
    <motion.article
      className="hpl-flow__center"
      whileHover={reduceMotion ? undefined : { y: -10, scale: 1.012, rotateX: 1.2 }}
      transition={{ type: 'spring', duration: 0.45, bounce: 0 }}
    >
      <div className="hpl-flow__center-head">
        <img src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
        <div><h3>Generate the class-fit worksheet</h3><p>WebMCP agent · checks running</p></div>
      </div>
      <ol>
        {rows.map((row, index) => <li key={row} className={index < 6 ? 'is-done' : ''}><Check size={13} /><span>{row}</span><em>{String(index + 1).padStart(2, '0')}</em></li>)}
      </ol>
      <div className="hpl-progress" aria-hidden="true"><i /></div>
      <small><AnimatedCount to={6} suffix=" of 8" /> worksheet steps done</small>
    </motion.article>
  )
}

function FlowOutputCards() {
  return (
    <div className="hpl-flow__outputs">
      <article className="hpl-output-card">
        <h3>A printable classroom worksheet</h3>
        <div className="hpl-print-preview" aria-hidden="true">
          <b>Photosynthesis Review</b>
          <span /><span /><span /><span /><span />
          <div><i /> Name: ____________________</div>
        </div>
      </article>
      <article className="hpl-output-card hpl-output-card--image">
        <h3>A live check beside every edit</h3>
        <img src="/marketing/constraints-detail-real.webp" alt="Actual Sheshat live constraints panel showing completion time, reading level, question balance, standards coverage, and shared activity" />
      </article>
    </div>
  )
}

function CollaborationVisuals() {
  return (
    <div className="hpl-collab-grid">
      <article className="hpl-collab-card">
        <div className="hpl-collab-visual hpl-thread-visual" aria-hidden="true">
          <div className="hpl-window-head">Photosynthesis review <span>2 editing</span></div>
          <div className="hpl-message"><b>Teacher</b><p>Shorten question four and keep the diagram reference.</p></div>
          <div className="hpl-message hpl-message--agent"><b>Sheshat agent</b><p>Updated the visible question and reran all four checks.</p></div>
          <div className="hpl-run-row"><Bot size={13} /> Reading level recalculating</div>
        </div>
        <h3>Edit it together</h3>
        <p>The teacher and agent change the same worksheet state, so nobody reconciles a chat answer back into the document.</p>
      </article>
      <article className="hpl-collab-card">
        <div className="hpl-collab-visual hpl-tools-visual" aria-hidden="true">
          <div className="hpl-window-head">WebMCP tools</div>
          {['read_workspace_state', 'edit_question', 'swap_question', 'print_worksheet'].map((tool) => <code key={tool}><AnimatedToolName tool={tool} /></code>)}
          <div className="hpl-tool-result"><Check size={13} /> mutation committed · checks fresh</div>
        </div>
        <h3>Starts from a real page tool</h3>
        <p>A WebMCP-capable agent reads and mutates the live board through registered document tools.</p>
      </article>
      <article className="hpl-collab-card">
        <div className="hpl-collab-visual hpl-board-visual" aria-hidden="true">
          <div className="hpl-window-head">Worksheet fit</div>
          {checkCards.map((check) => <div className="hpl-fit-row" key={check.title}><span>{check.title}</span><b>{check.value}</b><i><em style={{ width: check.width }} /></i></div>)}
          <div className="hpl-ready-row"><Check size={13} /> 4 of 4 checks passing</div>
        </div>
        <h3>Keeps checking while you revise</h3>
        <p>Time, reading level, response balance, and standards coverage stay visible as direct edits and agent mutations land.</p>
      </article>
    </div>
  )
}

function OverviewPage() {
  return (
    <>
      <section className="hpl-hero">
        <AuroraGround className="hpl-hero__ground" />
        <div className="hpl-hero__inner wrap" data-enter>
          <div className="hpl-hero__copy">
            <h1>A workstation for your classroom worksheets.</h1>
            <AnimatedLead text="WebMCP agents edit the same board you do." />
            <div className="hpl-actions">
              <Link href={appUrl('/')} className="hpl-button hpl-button--dark">Open workspace</Link>
              <Link href={creativeUrl('/')} className="hpl-button hpl-button--light">Try Creative suite</Link>
            </div>
          </div>
          <HeroAppFrame />
        </div>
      </section>

      <section className="hpl-flow">
        <div className="wrap">
          <div className="hpl-section-heading" data-reveal>
            <h2>Get hours of worksheet prep done in minutes.</h2>
            <Link href="/workflow">Read the workflow <ArrowRight size={15} /></Link>
          </div>
          <div className="hpl-flow__canvas" data-ui="true">
            <AuroraGround vivid className="hpl-flow__ground" />
            <FlowInputCards />
            <FlowCenterCard />
            <FlowOutputCards />
          </div>
        </div>
      </section>

      <Section id="workflow" className="marketing-section--white">
        <SectionHeading title="A shared board from source to print.">
          Every revision follows one visible path: stage evidence, generate, inspect, revise, and finish when the constraints pass.
        </SectionHeading>
        <div className="process-list">
          {workflowSteps.map((step, index) => {
            const Icon = step.icon
            return (
              <article className="process-step" key={step.title} data-reveal>
                <div className="process-step__number">{String(index + 1).padStart(2, '0')}</div>
                <span className="process-step__icon"><Icon size={21} /></span>
                <div><h2>{step.title}</h2><AnimatedLead text={step.body} /></div>
              </article>
            )
          })}
        </div>
      </Section>

      <section className="hpl-webmcp">
        <div className="wrap">
          <div className="hpl-webmcp__panel" data-reveal data-ui="true">
            <div className="hpl-webmcp__copy">
              <h2>Agents don’t scrape the worksheet. They operate it.</h2>
              <span>Sheshat registers imperative browser tools against the visible worksheet state, so a WebMCP-capable agent can inspect, revise, verify, and print the same board the teacher is editing.</span>
              <Link href="/webmcp">Read the WebMCP model <ArrowRight size={15} /></Link>
            </div>
            <div className="hpl-webmcp__tools" aria-label="Registered worksheet tools">
              {['read_workspace_state', 'apply_revision_instruction', 'edit_question', 'swap_question', 'check_reading_level', 'print_worksheet'].map((tool) => <code key={tool}><AnimatedToolName tool={tool} animateOn="view" /></code>)}
              <div><Bot size={14} /> mutation committed · fit checks recomputed</div>
            </div>
          </div>
        </div>
      </section>

      <section className="hpl-collab">
        <div className="wrap">
          <div className="hpl-section-heading hpl-section-heading--wide" data-reveal>
            <h2>Collaboration you don’t need to think about.</h2>
            <p>Teacher edits, agent actions, live checks, and printable output stay in the same workspace.</p>
          </div>
          <CollaborationVisuals />
        </div>
      </section>

      <Section id="checks" className="marketing-section--white">
        <SectionHeading title="Four plain checks, always in view.">
          The heuristics are deterministic and inspectable classroom fit signals for teacher judgment.
        </SectionHeading>
        <div className="checks-grid checks-grid--detailed" data-ui="true">{checkCards.map((check) => <CheckCard key={check.title} check={check} detailed />)}</div>
      </Section>
      <Section className="marketing-section--dark">
        <div className="honesty-panel" data-reveal>
          <CircleAlert size={24} />
          <div>
            <h2>What the numbers do, and do not, mean.</h2>
            <p>Sheshat exposes the formulas and target ranges because teachers need levers they can inspect. A passing worksheet means the configured heuristics are satisfied; professional judgment still decides whether the material is right for the students in front of you.</p>
          </div>
        </div>
      </Section>

      <section className="hpl-security">
        <div className="wrap">
          <div className="hpl-security__panel" data-reveal>
            <AuroraGround dark className="hpl-security__ground" />
            <div className="hpl-security__content">
              <h2>Bounded by default.</h2>
              <p>Classroom material stays bounded, generation is explicitly controlled, and worksheet state never becomes a public index.</p>
              <div className="hpl-security__grid">
                <article><Database size={21} /><h3>Private worksheets</h3><p>Worksheet drafts reopen in the workspace without making classroom material publicly enumerable.</p></article>
                <article><LockKeyhole size={21} /><h3>Controlled generation</h3><p>AI generation is enabled only through explicit deployment configuration and otherwise uses the clearly labeled fallback.</p></article>
                <article><ShieldCheck size={21} /><h3>Explicit generation</h3><p>Without configuration or valid structured output, Sheshat names the fallback or fails closed.</p></article>
                <article><Eye size={21} /><h3>No public index</h3><p>Classroom source material and answers are never exposed through an enumerable worksheet list.</p></article>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hpl-closing">
        <div className="wrap" data-reveal>
          <h2>Start fitting worksheets to real classes today.</h2>
          <p>Use the worksheet board, then open the Creative suite for the material around the lesson.</p>
          <div className="hpl-actions hpl-actions--center">
            <Link href={appUrl('/')} className="hpl-button hpl-button--dark">Open workspace</Link>
            <a href={creativeUrl('/')} className="hpl-button hpl-button--light">Launch Creative suite</a>
          </div>
        </div>
      </section>
    </>
  )
}

const workflowSteps = [
  {
    icon: ScanEye,
    title: 'Stage the classroom source',
    body: 'Paste lesson notes or upload PNG, JPEG, or WebP images. Remote image URLs are rejected; the teacher controls the evidence before generation begins.',
  },
  {
    icon: Layers,
    title: 'Set the teaching constraints',
    body: 'Choose grade, subject, topic, standards, time window, reading target, and the response-type mix. Those values are part of the visible workspace state.',
  },
  {
    icon: Cpu,
    title: 'Generate a structured draft',
    body: 'The server path requests structured output when configured. Malformed model output fails closed and is never committed as a worksheet.',
  },
  {
    icon: MessagesSquare,
    title: 'Revise together',
    body: 'The teacher edits directly while the agent uses registered mutation tools. Both paths pass through the same store and persistence layer.',
  },
  {
    icon: Printer,
    title: 'Print when the checks pass',
    body: 'The worksheet becomes the clean artifact. Editing chrome, source panels, agent history, and constraint instruments stay out of print output.',
  },
]


const toolGroups = [
  {
    title: 'Stage and generate',
    icon: ScanEye,
    tools: ['add_source_material', 'generate_draft', 'update_class_profile', 'update_constraints'],
  },
  {
    title: 'Inspect and check',
    icon: Eye,
    tools: ['read_workspace_state', 'check_time_estimate', 'check_reading_level', 'check_question_mix', 'check_standard_coverage'],
  },
  {
    title: 'Mutate the visible board',
    icon: PenLine,
    tools: ['edit_question', 'swap_question', 'add_question', 'delete_question', 'move_question', 'set_worksheet_title'],
  },
  {
    title: 'Navigate and finish',
    icon: Route,
    tools: ['navigate_site', 'create_worksheet', 'open_worksheet', 'go_to_dashboard', 'print_worksheet'],
  },
]

function WebmcpPage() {
  return (
    <>
      <Hero
        compact
        title="Tools bound to the page the teacher sees."
        primary={{ href: appUrl('/'), label: 'Open workspace' }}
        secondary={{ href: creativeUrl('/'), label: 'Try Creative suite' }}
        lead="Sheshat registers imperative document tools client-side, so an agent can read and mutate the live worksheet instead of inferring state from the DOM."
      />
      <Section className="marketing-section--white">
        <SectionHeading title="A complete worksheet API, scoped to the current document.">
          The exact tools available depend on the visible page: landing, dashboard, and workspace each register the actions that make sense there.
        </SectionHeading>
        <div className="tool-grid">
          {toolGroups.map((group) => {
            const Icon = group.icon
            return (
              <article className="tool-group" key={group.title} data-reveal>
                <span><Icon size={20} /></span>
                <h3>{group.title}</h3>
                <div>{group.tools.map((tool) => <code key={tool}><AnimatedToolName tool={tool} /></code>)}</div>
              </article>
            )
          })}
        </div>
      </Section>
      <Section className="marketing-section--split marketing-section--sage">
        <div className="split-copy" data-reveal>
          <h2>A mutation returns after the board changes.</h2>
          <p>Mutating tools pass through the shared workspace store. The same action updates persistence, the visible worksheet, activity history, and the constraint results before the tool resolves.</p>
        </div>
        <div className="sequence-card" data-reveal data-ui="true">
          {[
            ['Agent', 'edit_question(id, changes)'],
            ['WebMCP handler', 'validate stable question ID'],
            ['Workspace store', 'commit one visible mutation'],
            ['Worksheet UI', 'render text and rerun checks'],
          ].map(([actor, action], index) => (
            <div className="sequence-row" key={action}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{actor}</strong>
              <code>{action}</code>
            </div>
          ))}
        </div>
      </Section>
      <Section className="marketing-section--white">
        <div className="support-grid">
          <article data-reveal>
            <Globe size={21} />
            <h3>WebMCP-capable browsers</h3>
            <p>The agent-editing path requires a browser exposing the imperative document model context API, such as ChatGPT’s in-app browser or Chrome with the experimental WebMCP flag enabled.</p>
          </article>
          <article data-reveal>
            <MonitorPlay size={21} />
            <h3>Regular browsers still work</h3>
            <p>Teachers can use the complete editor in ordinary Chrome, Safari, or Firefox. Without WebMCP, the page clearly reports that agent tools are unavailable rather than silently degrading.</p>
          </article>
          <article data-reveal>
            <LockKeyhole size={21} />
            <h3>Local API boundaries</h3>
            <p>The API accepts approved origins, requires JSON mutation bodies, limits request size and duration, and returns typed JSON errors.</p>
          </article>
        </div>
      </Section>
      <Section className="marketing-section--closing marketing-section--small-close">
        <div className="closing-word" data-reveal>
          <img className="closing-mark" src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
          <h2>Structured access beats scraping a page.</h2>
          <a className="button-arrow" href="https://github.com/Neonstudio28/Seshat-Final-V/blob/main/src/webmcp.ts" target="_blank" rel="noreferrer">Inspect implementation <ArrowRight size={15} /></a>
        </div>
      </Section>
    </>
  )
}

function CreativePage() {
  return (
    <>
      <Hero
        title="Creative suite, included with Sheshat."
        lead="A design studio for class visuals, presentations, document covers, and export-ready creative assets — opened directly in the browser."
        primary={{ href: creativeUrl('/'), label: 'Launch creative suite' }}
        secondary={{ href: appUrl('/'), label: 'Open workspace' }}
        ground={(
          <div className="marketing-hero__ground creative-waves" aria-hidden="true">
            <SlicedWaves
              color1="#ffd9a8"
              color2="#ff5fa2"
              color3="#5b8cff"
              ribbons={3}
              spacing={28}
              perspective={0.45}
              blur={0.6}
              glow={1}
              position={0.66}
              mouseInteraction
              fade={0.12}
              opacity={0.96}
              lightMode
              dpr={2}
            />
          </div>
        )}
      >
        <div className="marketing-hero__visual">
          <ProductShot
            spotlight
            src="/marketing/creative-editor-real.webp"
            label="Creative suite / editor"
            alt="Actual Creative suite editor with a launch-poster template applied to the canvas"
          />
        </div>
      </Hero>

      <Section className="marketing-section--white">
        <SectionHeading title="A complete design studio, without a hosted account." align="center">
          The Creative suite starts with production-ready formats, so teachers can create, return, revise, and export without a separate design account.
        </SectionHeading>
        <div className="creative-capability-grid">
          <article className="creative-capability" data-reveal>
            <Layers size={21} />
            <h3>Formats already sized</h3>
            <p>Presentations, documents, social graphics, posters, and classroom collateral begin at the correct canvas dimensions instead of a blank guess.</p>
          </article>
          <article className="creative-capability" data-reveal>
            <PenLine size={21} />
            <h3>Editable design systems</h3>
            <p>Text, shapes, images, drawing layers, snapping, alignment, effects, and animation controls remain editable after a template is applied.</p>
          </article>
          <article className="creative-capability" data-reveal>
            <ScanEye size={21} />
            <h3>Visible object control</h3>
            <p>The canvas exposes selection, layering, positioning, opacity, strokes, shadows, and page controls directly in the interface.</p>
          </article>
          <article className="creative-capability" data-reveal>
            <Printer size={21} />
            <h3>Export when finished</h3>
            <p>Projects export as PNG, JPG, SVG, PDF, or a reopenable project file for use in print, slides, class materials, or sharing workflows.</p>
          </article>
        </div>
      </Section>

      <Section className="marketing-section--showcase">
        <SectionHeading title="Templates, stock assets, and original graphics in one start screen." align="center">
          The home surface shown below is the actual Creative suite interface, including format search, template discovery, project history, and reopenable projects.
        </SectionHeading>
        <div className="showcase-shot" data-reveal>
          <ProductShot
            src="/marketing/creative-home-real.webp"
            label="Creative suite / start"
            alt="Actual Creative suite start screen with create formats, template categories, and reopenable projects"
          />
        </div>
        <div className="spec-strip" data-ui="true">
          <article data-reveal><strong><AnimatedCount to={18} suffix=" template directions" /></strong><span>Launch, editorial, event, portfolio, classroom, and campaign starting points ship with the suite.</span></article>
          <article data-reveal><strong>Local stock and SVGs</strong><span>Bundled imagery and original vector artwork can be combined with uploaded classroom material.</span></article>
          <article data-reveal><strong>Multi-page projects</strong><span>Designs can hold multiple canvas pages and restore through hash-based project URLs.</span></article>
        </div>
      </Section>

      <Section className="marketing-section--split">
        <div className="split-copy" data-reveal>
          <h2>Built for the same privacy model as Sheshat.</h2>
          <p>The Creative suite is included as a static browser application inside the Sheshat product family. It does not require a separate hosted design service, account wall, or cloud asset pipeline to begin.</p>
          <div className="prose-list">
            <article>
              <h3>Project state stays on the machine</h3>
              <p>Projects can be reopened from project URLs. Early classroom drafts, student examples, and internal school assets do not require a third-party design account.</p>
            </article>
            <article>
              <h3>Real exports leave the editor</h3>
              <p>Finished work can move into print, classroom slides, documents, or worksheet covers through standard image, vector, PDF, and project-file exports.</p>
            </article>
            <article>
              <h3>Templates are starting points</h3>
              <p>Applying a template creates editable canvas objects rather than locking the teacher into a fixed image, so typography, spacing, color, and layout can be tuned for the class.</p>
            </article>
          </div>
        </div>
        <div className="split-frame creative-system-card" data-reveal data-ui="true">
          <p className="creative-label"><AccentText>Creative architecture</AccentText></p>
          <dl>
            <div><dt>Runtime</dt><dd>Static browser application</dd></div>
            <div><dt>Canvas engine</dt><dd>Fabric.js multi-page editor</dd></div>
            <div><dt>Projects</dt><dd>Reopenable project files</dd></div>
            <div><dt>Exports</dt><dd>PNG, JPG, SVG, PDF, and project file</dd></div>
            <div><dt>Brand</dt><dd>Creative suite</dd></div>
          </dl>
          <a className="button-arrow creative-system-card__button" href={creativeUrl('/')}>Open Creative suite <ArrowRight size={15} /></a>
        </div>
      </Section>

      <Section className="marketing-section--closing marketing-section--small-close">
        <div className="closing-word" data-reveal>
          <img className="closing-mark" src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
          <h2>Design the material around the lesson.</h2>
          <a href={creativeUrl('/')} className="button-arrow">Launch Creative suite <ArrowRight size={15} /></a>
        </div>
      </Section>
    </>
  )
}

function PrivacyPage() {
  return (
    <div className="legal-content">
      <LegalGround />
      <div className="legal-article-wrapper">
        <article className="legal-article">
          <span className="legal-kicker">Legal</span>
          <h1>Privacy Policy<span>.</span></h1>
          <p className="legal-updated">Last updated 22 December 2026</p>
          <p className="legal-intro">This Privacy Policy explains how Sheshat ("we," "us," or "our") collects, uses, discloses, and safeguards your information when you use our services: the marketing site at sheshat.tech, the worksheet workspace at app.sheshat.tech, and the Creative studio at creative.sheshat.tech. It also describes your privacy rights and choices.</p>

          <h2>1. Controller and contact</h2>
          <p>The data controller for Sheshat is Sheshat (operator details confirmed at <a href="/contact">contact page</a>). You can contact us regarding this policy or your data at <a href={mailto(sheshatEmails.contact, 'Sheshat privacy request')}>{sheshatEmails.contact}</a>.</p>

          <h2>2. Information we collect</h2>
          <h3>2.1 Account and authentication data</h3>
          <p>When you create an account, authentication is handled by <strong>Auth0</strong> (a subsidiary of Okta, Inc.). We receive:</p>
          <ul>
            <li>Email address (verified)</li>
            <li>Name (if provided via Auth0 profile or social login)</li>
            <li>Auth0 user identifier (stable UUID)</li>
            <li>Authentication timestamps and login history (stored by Auth0)</li>
          </ul>
          <p><strong>We never receive or store your password.</strong> Auth0 handles credential storage, hashing, and authentication flows. Auth0's privacy policy: <a href="https://auth0.com/privacy" target="_blank" rel="noopener noreferrer">https://auth0.com/privacy</a>.</p>

          <h3>2.2 Content you create</h3>
          <p>We store the content you provide to Sheshat:</p>
          <ul>
            <li><strong>Worksheet workspace:</strong> Source material (pasted text, uploaded images), worksheet titles, questions, constraints (time, reading level, question mix, standards), revision history, fit-check results, and activity logs.</li>
            <li><strong>Creative studio:</strong> Design projects (pages, layers, text, shapes, images), brand kits (colors, fonts, logos, assets), uploaded media, export history, and public share snapshots.</li>
            <li><strong>Demo:</strong> A seeded workspace ID stored locally in your browser to restore your session.</li>
          </ul>

          <h3>2.3 Automatic and technical data</h3>
          <p>Our hosting provider (<strong>Vercel</strong>) and database provider (<strong>Supabase</strong>) may collect standard request metadata:</p>
          <ul>
            <li>IP address (used for security, fraud prevention, and geographic routing)</li>
            <li>Browser type, version, operating system, device type</li>
            <li>Pages visited, referral source, timestamps</li>
            <li>API request/response metadata (status codes, latency, sizes)</li>
          </ul>
          <p>Vercel privacy: <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">vercel.com/legal/privacy-policy</a>. Supabase privacy: <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">supabase.com/privacy</a>.</p>

          <h3>2.4 AI feature data</h3>
          <p>When you use AI features, the following are sent to the respective model providers <strong>only when the feature is enabled and you trigger it</strong>:</p>
          <ul>
            <li><strong>Worksheet generation/revision (AI provided by Alphabet Inc):</strong> Source material, constraints, revision instructions, and worksheet context.</li>
            <li><strong>Ma'at in Creative (AI provided by Nvidia Corp):</strong> Your prompt, any selected text, and generation mode (copy/vector).</li>
          </ul>
          <p>When AI is not configured, Sheshat uses a built-in offline template in your browser — no data leaves your device for generation.</p>
          <p>Alphabet Inc privacy: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>. Nvidia Corp privacy: <a href="https://www.nvidia.com/en-us/about-nvidia/privacy-policy/" target="_blank" rel="noopener noreferrer">nvidia.com/privacy</a>.</p>

          <h2>3. Legal bases for processing (GDPR Article 6)</h2>
          <table style={{width:'100%', borderCollapse:'collapse', margin:'16px 0', fontSize:'15px'}}>
            <thead><tr style={{borderBottom:'2px solid var(--lg-line)'}}><th style={{textAlign:'left',padding:'8px'}}>Purpose</th><th style={{textAlign:'left',padding:'8px'}}>Legal basis</th></tr></thead>
            <tbody>
              <tr style={{borderBottom:'1px solid var(--lg-line)'}}><td style={{padding:'8px'}}>Account creation & authentication</td><td style={{padding:'8px'}}>Contract performance (Art. 6(1)(b))</td></tr>
              <tr style={{borderBottom:'1px solid var(--lg-line)'}}><td style={{padding:'8px'}}>Providing worksheet & Creative features</td><td style={{padding:'8px'}}>Contract performance (Art. 6(1)(b))</td></tr>
              <tr style={{borderBottom:'1px solid var(--lg-line)'}}><td style={{padding:'8px'}}>AI generation (when enabled)</td><td style={{padding:'8px'}}>Consent (Art. 6(1)(a)) — you trigger each request</td></tr>
              <tr style={{borderBottom:'1px solid var(--lg-line)'}}><td style={{padding:'8px'}}>Security, fraud prevention, abuse detection</td><td style={{padding:'8px'}}>Legitimate interest (Art. 6(1)(f))</td></tr>
              <tr style={{borderBottom:'1px solid var(--lg-line)'}}><td style={{padding:'8px'}}>Legal compliance, dispute resolution</td><td style={{padding:'8px'}}>Legal obligation (Art. 6(1)(c))</td></tr>
              <tr style={{borderBottom:'1px solid var(--lg-line)'}}><td style={{padding:'8px'}}>Service improvement (aggregated, anonymized)</td><td style={{padding:'8px'}}>Legitimate interest (Art. 6(1)(f))</td></tr>
            </tbody>
          </table>

          <h2>4. Subprocessors and international transfers</h2>
          <p>We engage the following subprocessors to provide Sheshat. Each has a Data Processing Agreement (DPA) in place incorporating Standard Contractual Clauses (SCCs) where required:</p>
          <ul>
            <li><strong>Auth0 (Okta, Inc.)</strong> — USA — Authentication & identity management. SCCs + UK Addendum.</li>
            <li><strong>Vercel, Inc.</strong> — USA — Hosting, edge functions, analytics. SCCs + UK Addendum.</li>
            <li><strong>Supabase, Inc.</strong> — USA — PostgreSQL database, file storage, realtime. SCCs + UK Addendum.</li>
            <li><strong>Alphabet Inc</strong> — USA — AI models, Google Fonts. SCCs + UK Addendum.</li>
            <li><strong>Nvidia Corp</strong> — USA — AI models. SCCs + UK Addendum.</li>
          </ul>
          <p>Data transferred to the US relies on the <strong>EU-US Data Privacy Framework</strong> (where the recipient is certified) and/or SCCs. You can request a copy of the transfer mechanisms by emailing us.</p>

          <h2>5. Data retention</h2>
          <ul>
            <li><strong>Account data:</strong> Retained while your account is active. Deleted within 30 days of account deletion request.</li>
            <li><strong>Worksheet & Creative content:</strong> Retained while you keep the project. Deleted within 30 days of project deletion (cloud copies). Local browser copies persist until you clear site data.</li>
            <li><strong>Public share snapshots:</strong> Retained until you revoke the link or delete the design.</li>
            <li><strong>Authentication logs (Auth0):</strong> Per Auth0's retention policy (typically 12 months for login history).</li>
            <li><strong>Server access logs (Vercel/Supabase):</strong> Per provider retention (typically 30–90 days).</li>
            <li><strong>AI request/response logs:</strong> Not stored by Sheshat beyond the request lifecycle. Providers retain per their policies.</li>
            <li><strong>Legal holds:</strong> Data may be retained longer if required by law, regulation, or valid legal process.</li>
          </ul>

          <h2>6. Your rights</h2>
          <h3>6.1 GDPR rights (EU/EEA/UK)</h3>
          <ul>
            <li><strong>Access (Art. 15):</strong> Request a copy of your personal data.</li>
            <li><strong>Rectification (Art. 16):</strong> Correct inaccurate or incomplete data.</li>
            <li><strong>Erasure / "Right to be forgotten" (Art. 17):</strong> Request deletion, subject to legal obligations.</li>
            <li><strong>Restriction (Art. 18):</strong> Limit processing in certain circumstances.</li>
            <li><strong>Data portability (Art. 20):</strong> Receive your data in a structured, commonly used format.</li>
            <li><strong>Objection (Art. 21):</strong> Object to processing based on legitimate interest.</li>
            <li><strong>Withdraw consent:</strong> For AI generation, you can simply not use the feature; no separate consent record is kept.</li>
            <li><strong>Lodge a complaint:</strong> With your national supervisory authority (e.g., CNIL, ICO, Datatilsynet).</li>
          </ul>

          <h3>6.2 US state privacy rights (CCPA/CPRA, VCDPA, CPA, CTDPA, UCPA, etc.)</h3>
          <ul>
            <li><strong>Know:</strong> Categories and specific pieces of personal information collected.</li>
            <li><strong>Delete:</strong> Request deletion of personal information.</li>
            <li><strong>Correct:</strong> Request correction of inaccurate personal information.</li>
            <li><strong>Opt-out of sale/sharing:</strong> Sheshat does not sell personal information and does not share it for cross-context behavioral advertising.</li>
            <li><strong>Limit use of sensitive personal information:</strong> We do not collect sensitive personal information (racial origin, health, biometrics, precise geolocation, etc.).</li>
            <li><strong>Non-discrimination:</strong> We will not discriminate for exercising your rights.</li>
          </ul>

          <h3>6.3 How to exercise rights</h3>
          <p>Email <a href={mailto(sheshatEmails.contact, 'Sheshat privacy request')}>{sheshatEmails.contact}</a> with "Privacy Request" in the subject. We'll verify your identity (via your Sheshat account email) and respond within the legally required timeframe (30 days GDPR / 45 days CCPA, extendable).</p>

          <h2>7. Children's privacy</h2>
          <p>Sheshat is designed for <strong>teachers, educators, and adults</strong>. It is not directed to children under 13 (US) or under 16 (EU/UK, per GDPR-K). We do not knowingly collect personal information from children. If you believe a child has provided us personal information, contact us and we will delete it.</p>
          <p><strong>FERPA note:</strong> If you are a school official using Sheshat with student data, you are responsible for FERPA compliance. Do not upload student personally identifiable information (PII) or education records unless you have written parental/eligible-student consent or a FERPA exception applies.</p>

          <h2>8. Cookies, local storage, and tracking</h2>
          <ul>
            <li><strong>Auth0 session tokens:</strong> Stored in <code>localStorage</code> (keys prefixed <code>@@auth0spajs@@</code>) to keep you signed in. Essential for authentication.</li>
            <li><strong>Cross-surface sign-out cookie:</strong> <code>sheshat_auth_logout</code> on <code>.sheshat.tech</code> (Path=/, SameSite=Lax, Secure). Synchronizes sign-out between app.sheshat.tech and creative.sheshat.tech.</li>
            <li><strong>Creative local data:</strong> <code>localStorage</code> keys <code>sheshat.projects</code>, <code>sheshat.brandKits</code>, <code>sheshat.activeBrandKit</code>, <code>sheshat.shareTokens.v1</code> for offline editing.</li>
            <li><strong>Demo workspace ID:</strong> <code>localStorage</code> key <code>sheshat-demo-workspace-id</code> to restore demo session.</li>
            <li><strong>No advertising cookies, no third-party analytics, no cross-site tracking.</strong> We do not use Google Analytics, Meta Pixel, or similar.</li>
            <li><strong>Google Fonts:</strong> Your browser requests fonts from <code>fonts.googleapis.com</code>/<code>fonts.gstatic.com</code>; Google receives your IP and browser details per their <a href="https://developers.google.com/fonts/faq/privacy" target="_blank" rel="noopener noreferrer">Fonts FAQ</a>.</li>
          </ul>
          <p>You can clear all Sheshat data via your browser's "Clear site data" for sheshat.tech, app.sheshat.tech, and creative.sheshat.tech.</p>

          <h2>9. Security</h2>
          <ul>
            <li>TLS 1.2+ for all traffic (enforced by Vercel and Supabase).</li>
            <li>Auth0 handles password hashing (bcrypt/argon2), MFA, breached-password detection.</li>
            <li>Supabase Row Level Security (RLS) enforces per-account data isolation at the database level.</li>
            <li>File storage buckets are private by default; public shares use unguessable tokens (SHA-256).</li>
            <li>Serverless functions (Vercel) run with least-privilege IAM; API keys stored in Vercel Environment Variables (encrypted at rest).</li>
            <li>Content Security Policy headers on workspace routes; <code>X-Content-Type-Options: nosniff</code>, <code>Referrer-Policy: strict-origin-when-cross-origin</code> globally.</li>
          </ul>

          <h2>10. Data breach notification</h2>
          <p>If we become aware of a personal data breach likely to result in a risk to your rights and freedoms, we will notify you and the relevant supervisory authority within 72 hours (GDPR Art. 33–34) or as required by applicable US state laws.</p>

          <h2>11. Changes to this policy</h2>
          <p>We may update this policy. The "Last updated" date at the top reflects the latest revision. Material changes will be announced via in-app notice or email. Continued use after the effective date constitutes acceptance.</p>

          <h2>12. Contact</h2>
          <address className="legal-address">Sheshat<br /><a href={mailto(sheshatEmails.contact, 'Sheshat privacy request')}>{sheshatEmails.contact}</a></address>
        </article>
      </div>
    </div>
  )
}

function TermsPage() {
  return (
    <div className="legal-content">
      <LegalGround />
      <div className="legal-article-wrapper">
        <article className="legal-article">
          <span className="legal-kicker">Legal</span>
          <h1>Terms of Use<span>.</span></h1>
          <p className="legal-updated">Last updated 22 December 2026</p>
          <p className="legal-intro">These Terms of Use ("Terms") govern your access to and use of Sheshat — the marketing site (<strong>sheshat.tech</strong>), the worksheet workspace (<strong>app.sheshat.tech</strong>), and the Creative studio (<strong>creative.sheshat.tech</strong>) (collectively, the "Services"). By using the Services, you agree to these Terms. If you do not agree, do not use the Services.</p>

          <h2>1. Parties and definitions</h2>
          <p><strong>"Sheshat," "we," "us," "our"</strong> refers to the operator of the Services (see <a href="/contact">contact page</a> for legal entity details). <strong>"You," "your"</strong> means the individual or entity accessing the Services. <strong>"Content"</strong> means any text, images, designs, data, or other material you upload, create, or generate through the Services. <strong>"Subprocessors"</strong> means Auth0, Vercel, Supabase, AI provided by Alphabet Inc, AI provided by Nvidia Corp, and any successors.</p>

          <h2>2. Eligibility and accounts</h2>
          <ul>
            <li>You must be <strong>18 years or older</strong> (or the age of majority in your jurisdiction) to create an account.</li>
            <li>If you are an educator using Sheshat for a school or organization, you represent you have authority to bind that organization.</li>
            <li>Accounts are personal and non-transferable. You are responsible for all activity under your credentials.</li>
            <li>Authentication is provided by <strong>Auth0</strong>. We never see or store your password. Keep your credentials secure and notify us immediately at <a href={mailto(sheshatEmails.contact, 'Sheshat account security')}>{sheshatEmails.contact}</a> of any unauthorized access.</li>
          </ul>

          <h2>3. Your Content and license</h2>
          <h3>3.1 Ownership</h3>
          <p>You retain all intellectual property rights in your Content. We claim no ownership.</p>

          <h3>3.2 License to us</h3>
          <p>By uploading or creating Content, you grant us a <strong>worldwide, non-exclusive, royalty-free, sublicensable (to subprocessors solely to provide the Services), limited-term license</strong> to: host, store, copy, process, transmit, display, and export your Content as needed to operate the Services. This license ends when you delete the Content or your account, except for:</p>
          <ul>
            <li>Anonymized/aggregated data used for service improvement.</li>
            <li>Backups retained per our retention schedule (up to 30 days post-deletion).</li>
            <li>Public share snapshots you created (revocable by you).</li>
          </ul>

          <h3>3.3 Your responsibilities</h3>
          <ul>
            <li>You only upload Content you have the right to use (copyright, license, fair use, public domain).</li>
            <li>No illegal content, malware, spam, hate speech, harassment, or material that infringes third-party rights.</li>
            <li>No student PII or education records unless you have valid FERPA/COPPA/GDPR-K consent.</li>
            <li>You are responsible for reviewing and approving all Content before classroom use.</li>
          </ul>

          <h2>4. AI features — important disclosures</h2>
          <h3>4.1 How it works</h3>
          <ul>
            <li><strong>Worksheet generation/revision:</strong> Uses <strong>AI provided by Alphabet Inc</strong> (when enabled). Your source material, constraints, and instructions are sent to the AI provider to generate structured worksheet JSON.</li>
            <li><strong>Ma'at in Creative:</strong> Uses <strong>AI provided by Nvidia Corp</strong>. Your prompt and any selected text are sent to the AI provider.</li>
            <li><strong>Offline fallback:</strong> When AI is not configured or fails, Sheshat uses a built-in template in your browser — no data leaves your device.</li>
          </ul>

          <h3>4.2 Your obligations</h3>
          <ul>
            <li><strong>Teacher review is mandatory.</strong> AI output can be inaccurate, biased, incomplete, or inappropriate. A qualified educator must verify accuracy, reading level, standards alignment, and appropriateness before student use.</li>
            <li>Fit checks (time, reading level, question balance, standards) are algorithmic guides — not guarantees or professional judgments.</li>
            <li>You own AI-generated output (to the extent copyrightable) and are responsible for it.</li>
            <li>Do not use AI features to create harmful, deceptive, infringing, or illegal content.</li>
          </ul>

          <h3>4.3 Provider terms</h3>
          <p>Your use of AI features is also subject to the terms of the AI providers: <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Alphabet Inc AI Terms</a> and <a href="https://www.nvidia.com/en-us/about-nvidia/terms-of-use/" target="_blank" rel="noopener noreferrer">Nvidia Corp AI Terms</a>. We are not liable for provider changes, outages, or policy updates.</p>

          <h2>5. Acceptable use</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Access another user's account, Content, or data without authorization.</li>
            <li>Probe, bypass, or circumvent security measures, rate limits, or access controls.</li>
            <li>Scrape, crawl, or automate access in a way that burdens the Services.</li>
            <li>Resell, sublicense, or white-label Sheshat without a written agreement.</li>
            <li>Remove copyright, trademark, or proprietary notices.</li>
            <li>Use the Services for illegal activities, infringement, fraud, harassment, or creating harmful content.</li>
            <li>Interfere with other users' enjoyment of the Services.</li>
          </ul>
          <p>WebMCP browser tools act only on the visible worksheet in your browser. You are responsible for instructions you give to agents and for reviewing their changes.</p>

          <h2>6. Creative exports and public links</h2>
          <ul>
            <li>Creative supports export to PNG, JPG, SVG, PDF, and reopenable project files.</li>
            <li>Public view links are opt-in. Anyone with the link can view a read-only snapshot. Share links only with intended recipients.</li>
            <li>You are responsible for ensuring exported Content respects third-party rights (fonts, images, logos, trademarks).</li>
            <li>We may impose bandwidth, storage, or rate limits on public shares.</li>
          </ul>

          <h2>7. Our intellectual property</h2>
          <p>The Sheshat name, logo, marks, website text, interface designs, software, APIs, and built-in templates are owned by Sheshat or its licensors and protected by copyright, trademark, and other laws. You may:</p>
          <ul>
            <li>Link to the Services and quote short passages with attribution.</li>
            <li>Use the Services as intended for your classroom/work.</li>
          </ul>
          <p>You may not: copy the Services, create derivative works, use our marks to imply endorsement, or reverse-engineer the software (except where law permits).</p>

          <h2>8. Subprocessors and service dependencies</h2>
          <p>The Services rely on third-party providers. Their terms and policies apply to their processing:</p>
          <ul>
            <li><strong>Auth0 (Okta):</strong> Authentication, identity, account emails. <a href="https://auth0.com/terms" target="_blank" rel="noopener noreferrer">Terms</a> / <a href="https://auth0.com/privacy" target="_blank" rel="noopener noreferrer">Privacy</a></li>
            <li><strong>Vercel:</strong> Hosting, edge functions, serverless API routes. <a href="https://vercel.com/terms" target="_blank" rel="noopener noreferrer">Terms</a> / <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy</a></li>
            <li><strong>Supabase:</strong> PostgreSQL database, file storage, realtime, auth integration. <a href="https://supabase.com/terms" target="_blank" rel="noopener noreferrer">Terms</a> / <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">Privacy</a></li>
            <li><strong>Alphabet Inc:</strong> AI models, Google Fonts. <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms</a> / <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy</a></li>
            <li><strong>Nvidia Corp:</strong> AI models. <a href="https://www.nvidia.com/en-us/about-nvidia/terms-of-use/" target="_blank" rel="noopener noreferrer">Terms</a> / <a href="https://www.nvidia.com/en-us/about-nvidia/privacy-policy/" target="_blank" rel="noopener noreferrer">Privacy</a></li>
          </ul>
          <p>We may change subprocessors with notice. Provider outages, changes, or terminations may affect Service availability.</p>

          <h2>9. Availability, changes, and limits</h2>
          <ul>
            <li>We strive for high availability but do not guarantee uninterrupted, error-free, or secure access.</li>
            <li>We may modify, suspend, or discontinue features, or impose usage limits, with reasonable notice.</li>
            <li>Free features may become paid; we will notify affected users.</li>
            <li>We are not liable for data loss — maintain your own backups of critical Content.</li>
          </ul>

          <h2>10. No warranty</h2>
          <p><strong>THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT, TO THE MAXIMUM EXTENT PERMITTED BY LAW.</strong> We do not warrant that the Services will be uninterrupted, secure, error-free, or that AI output will be accurate, complete, or suitable for any purpose.</p>

          <h2>11. Limitation of liability</h2>
          <p><strong>TO THE MAXIMUM EXTENT PERMITTED BY LAW, SHESHAT AND ITS CONTRIBUTORS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, LOSS OF DATA, LOSS OF PROFITS, OR DAMAGES ARISING FROM: (A) YOUR USE OR INABILITY TO USE THE SERVICES; (B) AI-GENERATED CONTENT; (C) UNAUTHORIZED ACCESS TO OR ALTERATION OF YOUR CONTENT; (D) PROVIDER OUTAGES OR CHANGES; (E) ANY CONTENT OR CONDUCT OF THIRD PARTIES. OUR TOTAL AGGREGATE LIABILITY SHALL NOT EXCEED THE GREATER OF (I) FEES YOU PAID IN THE 12 MONTHS PRECEDING THE CLAIM, OR (II) $100 USD. SOME JURISDICTIONS DO NOT ALLOW CERTAIN LIMITATIONS; THEY APPLY TO THE EXTENT PERMITTED.</strong></p>

          <h2>12. Indemnification</h2>
          <p>You agree to indemnify, defend, and hold harmless Sheshat and its contributors from any claims, damages, losses, or expenses (including reasonable attorneys' fees) arising from: (a) your Content; (b) your use of the Services in violation of these Terms; (c) your violation of any third-party rights; (d) your failure to obtain required consents for student data.</p>

          <h2>13. Data protection and privacy</h2>
          <p>Your personal data is processed as described in our <a href="/privacy">Privacy Policy</a>. By using the Services, you consent to that processing, including international transfers to subprocessors in the US under SCCs and the EU-US Data Privacy Framework.</p>

          <h2>14. Term and termination</h2>
          <ul>
            <li>These Terms remain in effect while you use the Services or have an account.</li>
            <li>You may terminate by deleting your account (Settings → Delete Account) or emailing us.</li>
            <li>We may suspend or terminate your access for material breach, with notice (except for security/legal emergencies).</li>
            <li>On termination: your license ends, your Content is deleted per the retention schedule, and accrued rights survive.</li>
          </ul>

          <h2>15. Governing law and dispute resolution</h2>
          <h3>15.1 EU/EEA/UK users</h3>
          <p>These Terms are governed by the laws of the <strong>European Union</strong> (or, if applicable, the member state where you are habitually resident). Disputes shall be resolved in the courts of your habitual residence or, if you are a consumer, you may also invoke the EU Online Dispute Resolution platform (<a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer">ec.europa.eu/consumers/odr</a>).</p>

          <h3>15.2 US users</h3>
          <p>These Terms are governed by the laws of the <strong>State of Delaware</strong>, USA, without regard to conflict-of-laws principles. Disputes shall be resolved in the federal or state courts located in <strong>New Castle County, Delaware</strong>. <strong>YOU WAIVE ANY RIGHT TO A JURY TRIAL AND ANY RIGHT TO PARTICIPATE IN A CLASS ACTION OR CLASS ARBITRATION.</strong></p>

          <h3>15.3 Other jurisdictions</h3>
          <p>For users elsewhere, these Terms are governed by the laws of <strong>Delaware, USA</strong>, and disputes shall be resolved in the courts of New Castle County, Delaware, to the extent permitted by mandatory local law.</p>

          <h2>16. Changes to these Terms</h2>
          <p>We may update these Terms. The "Last updated" date reflects the latest version. Material changes will be notified via in-app banner or email at least 30 days before taking effect. Continued use after the effective date constitutes acceptance.</p>

          <h2>17. General provisions</h2>
          <ul>
            <li><strong>Severability:</strong> If any provision is unenforceable, the rest remains in effect.</li>
            <li><strong>No waiver:</strong> Failure to enforce a right does not waive it.</li>
            <li><strong>Assignment:</strong> You may not assign these Terms. We may assign to an affiliate or successor.</li>
            <li><strong>Entire agreement:</strong> These Terms + Privacy Policy constitute the entire agreement.</li>
            <li><strong>Force majeure:</strong> We are not liable for delays due to events beyond our control.</li>
          </ul>

          <h2>18. Contact</h2>
          <address className="legal-address">Sheshat<br /><a href={mailto(sheshatEmails.contact, 'Sheshat terms question')}>{sheshatEmails.contact}</a></address>
        </article>
      </div>
    </div>
  )
}

function AboutPage() {
  return (
    <div className="legal-content">
      <LegalGround />
      <div className="legal-article-wrapper">
        <article className="legal-article">
          <span className="legal-kicker">About</span>
          <h1>Sheshat keeps worksheet creation close to the lesson.<span>.</span></h1>
          <p className="legal-updated">Last updated 22 December 2026</p>
          <p className="legal-intro">Sheshat combines a worksheet board, deterministic fit checks, inspectable WebMCP tools, and an included Creative suite for classroom material. Everything is designed so teachers can see the work, understand the constraints, and stay in control.</p>

          <h2>Teacher-controlled input</h2>
          <p>Teachers provide the source material, class constraints, and final judgment. Sheshat structures the work instead of replacing professional review.</p>

          <h2>Fit before output</h2>
          <p>Completion time, reading level, question balance, and standards coverage stay visible while the worksheet changes.</p>

          <h2>One product surface</h2>
          <p>Worksheets, agent tools, and Creative suite are connected parts of the same product.</p>

          <h2>Contact</h2>
          <address className="legal-address">Sheshat<br /><a href={mailto(sheshatEmails.contact, 'Sheshat inquiry')}>{sheshatEmails.contact}</a></address>
        </article>
      </div>
    </div>
  )
}

function ChangelogPage() {
  const changelogData = [
    {
      month: 'December 2026',
      entries: [
        {
          date: 'DEC 22',
          badge: '2 features · 3 fixes',
          features: [
            { title: 'Changelog redesigned to match Hoplite', desc: 'Date-grouped entries with feature/fix badges, filter bar, and "Show older updates" pagination.' },
            { title: 'Privacy and Terms pages use Daedalus legal styling', desc: 'Body content uses hatched gutters and single-column readability while keeping Sheshat header/footer.' },
          ],
          fixes: [
            { title: 'Terms page renders with Sheshat MarketingShell wrapper', desc: 'Fixed missing header/nav/footer on legal pages.' },
            { title: 'About/Contact/Support/Blog pages use consistent legal styling', desc: 'All informational pages now share the Daedalus-inspired article layout.' },
            { title: 'Cross-surface logout cookie path normalized to root', desc: 'Shared .sheshat.tech cookie now uses Path=/ for consistent sign-out.' },
          ],
        },
        {
          date: 'DEC 15',
          badge: '4 features · 1 fix',
          features: [
            { title: 'Creative suite public share with clipboard fallback', desc: 'Public view links render snapshot pages; blocked clipboard shows selectable link modal.' },
            { title: 'Signed-out cloud design prompt', desc: 'Clicking a cloud-only design while signed out shows "Sign in to open this cloud design" toast.' },
            { title: 'Cross-surface sign-out via shared cookie', desc: 'App sign-out clears Creative tokens and vice versa through .sheshat.tech epoch cookie.' },
            { title: 'Workspace error dedup and clear-on-retry', desc: 'Errors appear once and clear when the action is retried.' },
          ],
          fixes: [
            { title: 'Swap question number parsing fixed', desc: '"Swap question 1 for..." now correctly targets question 1 via findSwapTarget.' },
          ],
        },
        {
          date: 'DEC 8',
          badge: '3 features · 2 fixes',
          features: [
            { title: 'Offline AI fallback with honest messaging', desc: 'When Gemini key is invalid, worksheet generation uses built-in template and labels it clearly.' },
            { title: 'Health endpoint reports true AI status', desc: '/api/health returns aiConfigured: false, aiAvailable: false, aiStatus: "invalid_key".' },
            { title: 'Single-attempt AI failure (no retries on auth errors)', desc: 'Invalid API keys fail fast with 503 MODEL_AUTH_FAILED instead of retrying fallbacks.' },
          ],
          fixes: [
            { title: 'Workspace board constraint copy corrected', desc: '"Waiting for a draft" replaces contradictory "0 questions" states.' },
            { title: 'Activity log no longer persists transient lastError', desc: 'Server strips lastError before upsert to Supabase.' },
          ],
        },
      ],
    },
    {
      month: 'November 2026',
      entries: [
        {
          date: 'NOV 28',
          badge: '1 feature · 4 fixes',
          features: [
            { title: 'Auth0 custom domain auth.sheshat.tech active', desc: 'Tenant switched from sheshat.eu.auth0.com; SSO works across app/creative.' },
          ],
          fixes: [
            { title: 'Auth0 logo URL updated to sheshat.tech', desc: 'Email templates now use https://sheshat.tech/sheshat-logo-transparent.webp.' },
            { title: 'Vercel *.vercel.app → sheshat.tech 307 redirects', desc: 'All legacy preview/deployment URLs redirect to canonical domain.' },
            { title: 'Subdomain split deployed (app/creative/auth/landing)', desc: 'DNS CNAMEs point to Vercel; HelioHost nameservers unchanged.' },
            { title: 'Supabase Third-Party Auth: Auth0 + Custom OIDC', desc: 'Both sheshat.eu and https://auth.sheshat.tech/ issuers enabled.' },
          ],
        },
      ],
    },
    {
      month: 'October 2026',
      entries: [
        {
          date: 'OCT 15',
          badge: '2 features · 1 fix',
          features: [
            { title: 'Worksheet dashboard filters and display modes', desc: 'Grade/Subject/Status filters, Clear filters, Rectangle/Square/List modes, multi-column sorts.' },
            { title: 'WebMCP tool registration on workspace', desc: 'Agent tools for inspect, mutate, print, verify worksheet state.' },
          ],
          fixes: [
            { title: 'Creative share modal actions complete', desc: 'Download/Present/Public view/Record/Website/PowerPoint/Google Drive all wired.' },
          ],
        },
      ],
    },
  ];

  return (
    <>
      <Hero
        compact
        title="What changed in Sheshat."
        lead="Meaningful features and fixes, in plain English. Open an update for the details."
      />
      <Section className="marketing-section--white">
        <div className="changelog-filter-bar" data-reveal>
          <div className="changelog-filter-group">
            <span className="changelog-filter-label">SHOW</span>
            <button className="changelog-filter-btn is-active" type="button">All</button>
            <button className="changelog-filter-btn" type="button">Features</button>
            <button className="changelog-filter-btn" type="button">Fixes</button>
          </div>
          <div className="changelog-filter-group">
            <span className="changelog-filter-label">JUMP TO</span>
            <select className="changelog-jump-select" defaultValue="all">
              <option value="all">All months</option>
              <option value="2026-12">December 2026</option>
              <option value="2026-11">November 2026</option>
              <option value="2026-10">October 2026</option>
            </select>
          </div>
        </div>
        <div className="changelog-entries">
          {changelogData.map((monthGroup) => (
            <div className="changelog-month" key={monthGroup.month} data-reveal>
              <h2 className="changelog-month-title">{monthGroup.month}</h2>
              {monthGroup.entries.map((entry) => (
                <article className="changelog-entry" key={entry.date}>
                  <header className="changelog-entry-header">
                    <time className="changelog-date">{entry.date}</time>
                    <span className="changelog-badge">{entry.badge}</span>
                  </header>
                  {entry.features.length > 0 && (
                    <div className="changelog-section">
                      <h3 className="changelog-section-title">FEATURES</h3>
                      <ul className="changelog-list">
                        {entry.features.map((item, i) => (
                          <li key={i} className="changelog-item">
                            <h4 className="changelog-item-title">{item.title}</h4>
                            <p className="changelog-item-desc">{item.desc}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {entry.fixes.length > 0 && (
                    <div className="changelog-section">
                      <h3 className="changelog-section-title">FIXES</h3>
                      <ul className="changelog-list">
                        {entry.fixes.map((item, i) => (
                          <li key={i} className="changelog-item">
                            <h4 className="changelog-item-title">{item.title}</h4>
                            <p className="changelog-item-desc">{item.desc}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ))}
        </div>
        <div className="changelog-load-more" data-reveal>
          <button className="changelog-load-btn" type="button">Show older updates</button>
        </div>
      </Section>
      <Section className="marketing-section--closing marketing-section--small-close">
        <div className="closing-word" data-reveal>
          <img className="closing-mark" src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
          <h2>Every release is a teacher-visible improvement.</h2>
          <a className="button-arrow" href="https://github.com/Neonstudio28/Seshat-Final-V" target="_blank" rel="noreferrer">View repository <ArrowRight size={15} /></a>
        </div>
      </Section>
    </>
  )
}

function ContactPage() {
  return (
    <div className="legal-content">
      <LegalGround />
      <div className="legal-article-wrapper">
        <article className="legal-article">
          <span className="legal-kicker">Contact</span>
          <h1>Contact Sheshat.<span>.</span></h1>
          <p className="legal-updated">Last updated 22 December 2026</p>
          <p className="legal-intro">Reach out about classroom pilots, product questions, worksheet workflows, or the included Creative suite.</p>

          <h2>Product questions</h2>
          <p>Ask about the worksheet board, fit checks, WebMCP tools, privacy model, or Creative suite scope.</p>
          <p><a href={mailto(sheshatEmails.contact, 'Sheshat inquiry')} className="info-card__link">Email {sheshatEmails.contact} <ArrowRight size={14} /></a></p>

          <h2>Classroom pilots</h2>
          <p>Share the grade, subject, and worksheet workflow you want to test so the product can be evaluated against real classroom constraints.</p>
          <p><a href={mailto(sheshatEmails.sales, 'Sheshat classroom pilot')} className="info-card__link">Email {sheshatEmails.sales} <ArrowRight size={14} /></a></p>

          <h2>Try before writing</h2>
          <p>The seeded workspace can be reset at any time, so you can inspect the product loop first.</p>
          <p><a href={appUrl('/')} className="info-card__link">Open workspace <ArrowRight size={14} /></a></p>

          <h2>Contact</h2>
          <address className="legal-address">Sheshat<br /><a href={mailto(sheshatEmails.contact, 'Sheshat inquiry')}>{sheshatEmails.contact}</a></address>
        </article>
      </div>
    </div>
  )
}

function SupportPage() {
  return (
    <div className="legal-content">
      <LegalGround />
      <div className="legal-article-wrapper">
        <article className="legal-article">
          <span className="legal-kicker">Support</span>
          <h1>Support for the worksheet loop.<span>.</span></h1>
          <p className="legal-updated">Last updated 22 December 2026</p>
          <p className="legal-intro">Use these paths when something in the workspace, WebMCP surface, or Creative suite needs attention.</p>

          <h2>Workspace support</h2>
          <p>Send a worksheet workspace issue with the visible board state, browser, and the action you expected Sheshat to take.</p>
          <p><a href={mailto(sheshatEmails.support, 'Sheshat support')} className="info-card__link">Email {sheshatEmails.support} <ArrowRight size={14} /></a></p>

          <h2>WebMCP troubleshooting</h2>
          <p>Check which tools are registered, what browser support is required, and how agent mutations stay visible.</p>
          <p><a href="/webmcp" className="info-card__link">Read WebMCP <ArrowRight size={14} /></a></p>

          <h2>Demo help</h2>
          <p>Use the workspace to test the product loop. The seeded workspace can be reset at any time.</p>
          <p><a href={appUrl('/')} className="info-card__link">Open workspace <ArrowRight size={14} /></a></p>

          <h2>Privacy questions</h2>
          <p>Review the privacy model and the exact boundary for configured generation.</p>
          <p><a href="/privacy" className="info-card__link">Read privacy <ArrowRight size={14} /></a></p>

          <h2>Contact</h2>
          <address className="legal-address">Sheshat<br /><a href={mailto(sheshatEmails.support, 'Sheshat support')}>{sheshatEmails.support}</a></address>
        </article>
      </div>
    </div>
  )
}

function PricingPage() {
  return (
    <div className="legal-content">
      <LegalGround />
      <div className="legal-article-wrapper">
        <article className="legal-article">
          <span className="legal-kicker">Pricing</span>
          <h1>Pricing.<span>.</span></h1>
          <p className="legal-updated">Effective 22 December 2026</p>
          <p className="legal-intro">Start free. Upgrade anytime. No hidden fees, no seat limits on school plans.</p>

          <h2>Individual plans</h2>
          <div className="pricing-grid">
            <article className="pricing-card">
              <header>
                <h3 id="price-free">Free</h3>
                <div className="price"><span className="amount">$0</span><span className="period">/month</span></div>
              </header>
              <ul className="features">
                <li><strong>5</strong> agents running at once</li>
                <li><strong>2 vCPU, 8 GiB</strong> sandboxes</li>
                <li>Full worksheet workspace, Creative suite</li>
                <li>Fit checks, WebMCP tools</li>
                <li>Local-only storage</li>
              </ul>
              <footer>
                <a href={appUrl('/')} className="button-text">Start free</a>
              </footer>
            </article>

            <article className="pricing-card featured" aria-label="Most popular plan">
              <div className="badge">Most popular</div>
              <header>
                <h3 id="price-plus">Plus</h3>
                <div className="price"><span className="amount">$4</span><span className="period">/month</span></div>
              </header>
              <ul className="features">
                <li><strong>Unlimited</strong> worksheets</li>
                <li><strong>Cloud sync</strong> across devices</li>
                <li>90-day version history</li>
                <li>Priority support</li>
              </ul>
              <footer>
                <a href={appUrl('/')} className="button-arrow">Upgrade to Plus <ArrowRight size={14} /></a>
              </footer>
            </article>

            <article className="pricing-card">
              <header>
                <h3 id="price-pro">Pro</h3>
                <div className="price"><span className="amount">$20</span><span className="period">/month</span></div>
              </header>
              <ul className="features">
                <li><strong>AI generation</strong> when configured</li>
                <li><strong>Advanced analytics</strong></li>
                <li>Custom templates, API access</li>
                <li>Unlimited version history</li>
              </ul>
              <footer>
                <a href={appUrl('/')} className="button-text">Upgrade to Pro</a>
              </footer>
            </article>
          </div>

          <h2 id="compare">Compare every plan</h2>
          <div className="compare-table">
            <div className="compare-row compare-header">
              <div className="compare-feature">Feature</div>
              <div className="compare-plan"><a href="#price-free">Free</a></div>
              <div className="compare-plan featured"><a href="#price-plus" aria-label="Plus - Most popular">Plus</a></div>
              <div className="compare-plan"><a href="#price-pro">Pro</a></div>
            </div>
            <div className="compare-row">
              <div className="compare-feature">Active worksheets</div>
              <div className="compare-value">5</div>
              <div className="compare-value featured">Unlimited</div>
              <div className="compare-value">Unlimited</div>
            </div>
            <div className="compare-row">
              <div className="compare-feature">Storage</div>
              <div className="compare-value">Local only</div>
              <div className="compare-value featured">Cloud sync</div>
              <div className="compare-value featured">Cloud sync</div>
            </div>
            <div className="compare-row">
              <div className="compare-feature">Version history</div>
              <div className="compare-value">None</div>
              <div className="compare-value">90 days</div>
              <div className="compare-value featured">Unlimited</div>
            </div>
            <div className="compare-row">
              <div className="compare-feature">AI generation</div>
              <div className="compare-value">-</div>
              <div className="compare-value">-</div>
              <div className="compare-value featured">Enabled</div>
            </div>
            <div className="compare-row">
              <div className="compare-feature">Support</div>
              <div className="compare-value">Community</div>
              <div className="compare-value featured">Priority</div>
              <div className="compare-value featured">Priority + API</div>
            </div>
          </div>

          <h2 id="schools">For schools &amp; districts</h2>
          <p className="legal-intro">Unlimited seats. No per-student fees. One flat price for the entire organization.</p>

          <div className="pricing-grid school-grid">
            <article className="pricing-card">
              <header>
                <h3 id="price-school">School Unlimited</h3>
                <div className="price"><span className="amount">$4,000</span><span className="period">/year</span></div>
              </header>
              <ul className="features">
                <li><strong>150</strong> teacher seats (expandable)</li>
                <li>Unlimited student access</li>
                <li>SSO (SAML/OIDC) + SCIM provisioning</li>
                <li>Dedicated support channel</li>
                <li>Data residency options</li>
              </ul>
              <footer>
                <a href={mailto(sheshatEmails.sales, 'School Unlimited inquiry')} className="button-arrow">Contact sales <ArrowRight size={14} /></a>
              </footer>
            </article>

            <article className="pricing-card">
              <header>
                <h3 id="price-custom">Custom district</h3>
                <div className="price"><span className="amount">Custom</span></div>
              </header>
              <ul className="features">
                <li>Multi-school licensing</li>
                <li>Custom SLA &amp; success manager</li>
                <li>On-premise / private cloud</li>
                <li>Custom LMS/SIS integrations</li>
                <li>Professional development included</li>
              </ul>
              <footer>
                <a href={mailto(sheshatEmails.sales, 'Custom district plan inquiry')} className="button-arrow">Contact sales <ArrowRight size={14} /></a>
              </footer>
            </article>
          </div>

          <h2>What's included in every plan</h2>
          <div className="included-grid">
            <article className="included-card">
              <h3>Worksheet workspace</h3>
              <p>Source materials, editable questions, live fit checks, revision history, WebMCP agent tools.</p>
            </article>
            <article className="included-card">
              <h3>Creative suite</h3>
              <p>Presentations, documents, posters, brand kits, exports (PDF, PNG, SVG).</p>
            </article>
            <article className="included-card">
              <h3>Fit checks</h3>
              <p>Completion time, reading level, question balance, standards coverage — all live.</p>
            </article>
            <article className="included-card">
              <h3>Standards alignment</h3>
              <p>NGSS, CCSS, state standards — live coverage tracking.</p>
            </article>
          </div>

          <h2>Pricing, answered</h2>
          <div className="faq-list">
            <details>
              <summary>Can I switch plans later?</summary>
              <p>Upgrades take effect immediately; downgrades take effect at the end of the billing period.</p>
            </details>
            <details>
              <summary>Is there a trial for paid plans?</summary>
              <p>Plus and Pro include a 14-day trial. School plans include a 30-day pilot period.</p>
            </details>
            <details>
              <summary>Are there volume discounts for schools?</summary>
              <p>Yes. All school and district plans are eligible for volume discounts based on student population.</p>
            </details>
            <details>
              <summary>What happens to my data if I cancel?</summary>
              <p>You can export all worksheets and Creative projects before cancellation. Data is retained for 30 days, then deleted.</p>
            </details>
          </div>

          <h2>Contact</h2>
          <address className="legal-address">Sheshat<br /><a href={mailto(sheshatEmails.sales, 'Pricing inquiry')}>{sheshatEmails.sales}</a></address>
        </article>
      </div>
    </div>
  )
}

function UnavailablePage() {
  const { searchParams } = new URL(window.location.href)
  const country = searchParams.get('country') || 'your country'
  const region = searchParams.get('region')
  const countryNames: Record<string, string> = {
    KP: 'North Korea', CU: 'Cuba', RU: 'Russia', IR: 'Iran',
    IL: 'Israel', LB: 'Lebanon', SY: 'Syria', IQ: 'Iraq',
    EG: 'Egypt', PS: 'Palestinian territories', JO: 'Jordan',
  }
  const countryName = countryNames[country] || country

  return (
    <div className="legal-content">
      <LegalGround />
      <div className="legal-article-wrapper">
        <article className="legal-article" style={{ textAlign: 'center', maxWidth: '520px', margin: '0 auto' }}>
          <span className="legal-kicker" style={{ display: 'inline-block', marginBottom: '24px' }}>Notice</span>
          <h1>Sheshat is not available in {countryName}.<span>.</span></h1>
          <p className="legal-updated" style={{ marginTop: '16px', color: 'var(--lg-muted)' }}>
            {region && `Region: ${region}`}
          </p>
          <p className="legal-intro" style={{ marginTop: '32px', fontSize: '20px', lineHeight: '1.6', color: 'var(--lg-fg)' }}>
            We're sorry — Sheshat cannot be accessed from your location due to regulatory and licensing restrictions.
          </p>
          <div style={{ marginTop: '40px', padding: '24px', background: 'var(--lg-panel)', borderRadius: '12px', border: '1px solid var(--lg-line)', textAlign: 'left' }}>
            <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>What this means</h2>
            <ul style={{ paddingLeft: '1.2em', lineHeight: '1.8', color: 'var(--lg-muted)' }}>
              <li>You cannot create an account, sign in, or use the worksheet workspace.</li>
              <li>You cannot access the Creative studio or any Sheshat features.</li>
              <li>This applies to all Sheshat surfaces: sheshat.tech, app.sheshat.tech, creative.sheshat.tech.</li>
            </ul>
          </div>
          <div style={{ marginTop: '32px', padding: '24px', background: 'var(--lg-panel)', borderRadius: '12px', border: '1px solid var(--lg-line)', textAlign: 'left' }}>
            <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>If you believe this is an error</h2>
            <p style={{ color: 'var(--lg-muted)', marginBottom: '16px', lineHeight: '1.6' }}>
              Our location detection uses your IP address via Vercel's edge network. If you are traveling, using a VPN, or believe your location was misidentified:
            </p>
            <ul style={{ paddingLeft: '1.2em', lineHeight: '1.8', color: 'var(--lg-muted)' }}>
              <li>Disable any VPN/proxy and refresh the page.</li>
              <li>Contact us at <a href={mailto(sheshatEmails.contact, 'Sheshat availability inquiry')} style={{ color: 'var(--lg-accent)', textDecoration: 'underline' }}>{sheshatEmails.contact}</a> with your IP address and approximate location.</li>
            </ul>
          </div>
          <p style={{ marginTop: '40px', color: 'var(--lg-dim)', fontSize: '14px', fontFamily: 'var(--lg-mono)' }}>
            Detected country code: <code style={{ fontFamily: 'var(--lg-mono)' }}>{country}</code>{region && ` · Region: ${region}`}
          </p>
          <h2 style={{ marginTop: '48px' }}>Contact</h2>
          <address className="legal-address" style={{ marginTop: '8px', textAlign: 'center' }}>
            Sheshat<br /><a href={mailto(sheshatEmails.contact, 'Sheshat availability inquiry')}>{sheshatEmails.contact}</a>
          </address>
        </article>
      </div>
    </div>
  )
}

function BlogPage() {
  return (
    <div className="legal-content">
      <LegalGround />
      <div className="legal-article-wrapper">
        <article className="legal-article">
          <span className="legal-kicker">Blog</span>
          <h1>Notes from the worksheet loop.<span>.</span></h1>
          <p className="legal-updated">Last updated 22 December 2026</p>
          <p className="legal-intro">Short product notes explaining the decisions behind Sheshat's workspace, inspectable agent tools, and included Creative suite.</p>

          <h2>Why the workspace is real</h2>
          <p>A credible worksheet product should expose live state, real constraints, and reversible actions rather than a video or static mockup.</p>
          <p><a href={appUrl('/')} className="info-card__link">Open workspace <ArrowRight size={14} /></a></p>

          <h2>WebMCP makes agent work inspectable</h2>
          <p>Browser tools need stable identifiers and visible state so a teacher can see what changed instead of trusting a hidden automation layer.</p>
          <p><a href="/webmcp" className="info-card__link">Read the model <ArrowRight size={14} /></a></p>

          <h2>Creative suite covers the artifacts around class</h2>
          <p>Worksheets often become slides, covers, posters, and printable classroom material, so Sheshat includes an editor for those outputs.</p>
          <p><a href="/creative" className="info-card__link">Explore Creative <ArrowRight size={14} /></a></p>

          <h2>Contact</h2>
          <address className="legal-address">Sheshat<br /><a href={mailto(sheshatEmails.contact, 'Sheshat inquiry')}>{sheshatEmails.contact}</a></address>
        </article>
      </div>
    </div>
  )
}

export function MarketingPage({ page }: { page: MarketingPageKind }) {
  let content: ReactNode
  if (page === 'unavailable') content = <UnavailablePage />
  else if (page === 'privacy') content = <PrivacyPage />
  else if (page === 'terms') content = <TermsPage />
  else if (page === 'webmcp') content = <WebmcpPage />
  else if (page === 'creative') content = <CreativePage />
  else if (page === 'about') content = <AboutPage />
  else if (page === 'changelog') content = <ChangelogPage />
  else if (page === 'blog') content = <BlogPage />
  else if (page === 'contact') content = <ContactPage />
  else if (page === 'support') content = <SupportPage />
  else if (page === 'pricing') content = <PricingPage />
  else content = <OverviewPage />
  return <MarketingShell page={page}>{content}</MarketingShell>
}

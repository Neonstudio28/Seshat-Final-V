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
import ArrowsRotate from 'reicon-react/icons/ArrowsRotate'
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
import Cursor from 'reicon-react/icons/Cursor'
import PenLine from 'reicon-react/icons/PenLine'
import Printer from 'reicon-react/icons/Printer'
import Route from 'reicon-react/icons/Route'
import EyeScan from 'reicon-react/icons/EyeScan'
import Server from 'reicon-react/icons/Server'
import ShieldCheck from 'reicon-react/icons/ShieldCheck'

const Bot = Cpu
const CircleAlert = AlertCircle
const ListChecks = Checklist
const MessagesSquare = Messages3
const MonitorPlay = Display
const MousePointer2 = Cursor
const ScanEye = EyeScan
import Aurora from './Aurora/Aurora'
import GradientBlinds from './GradientBlinds/GradientBlinds'
import Prism from './Prism/Prism'
import SlicedWaves from './SlicedWaves/SlicedWaves'
import CountUp from './ReactBits/CountUp/CountUp'
import DecryptedText from './ReactBits/DecryptedText/DecryptedText'
import GradientText from './ReactBits/GradientText/GradientText'
import ShinyText from './ReactBits/ShinyText/ShinyText'
import TextType from './ReactBits/TextType/TextType'
import { registerLandingTools } from '../webmcp'
import { appUrl, creativeUrl, demoWorkspaceOrigin } from '../siteUrls'
import { animateMobileNavigation, mountMarketingMotion } from './marketingMotion'
import './Marketing.css'
import './Hoplite.css'

export type MarketingPageKind = 'overview' | 'webmcp' | 'creative' | 'demo' | 'privacy' | 'about' | 'terms' | 'changelog' | 'blog' | 'contact' | 'support'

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
  demo: {
    title: 'Demo · Sheshat',
    description: 'Use an interactive Sheshat worksheet workspace from source material to a printable board.',
  },
  privacy: {
    title: 'Privacy · Sheshat',
    description: 'Classroom source material stays bounded, generation is explicitly controlled, and worksheet state is not publicly enumerable.',
  },
  about: {
    title: 'About · Sheshat',
    description: 'Sheshat is a teacher-controlled worksheet workspace with live fit checks, WebMCP tools, and an included Creative suite.',
  },
  terms: {
    title: 'Terms · Sheshat',
    description: 'The operating terms and classroom-use boundaries for Sheshat.',
  },
  changelog: {
    title: 'Changelog · Sheshat',
    description: 'Current product changes across the worksheet workspace, demo, WebMCP tools, and Creative suite.',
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
    description: 'Support paths for the Sheshat worksheet workspace, WebMCP tools, demo, and Creative suite.',
  },
}

const navigation: Array<{ href: string; label: string; page: MarketingPageKind }> = [
  { href: '/', label: 'Product', page: 'overview' },
  { href: '/creative', label: 'Creative', page: 'creative' },
  { href: '/webmcp', label: 'WebMCP', page: 'webmcp' },
  { href: '/demo', label: 'Demo', page: 'demo' },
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
          <Link href={appUrl('/home')} className="button-arrow">Open workspace <ArrowUpRight size={15} /></Link>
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
            <Link href="/demo">Demo</Link>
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
  primary = { href: appUrl('/home'), label: 'Open workspace' },
  secondary = { href: '/demo', label: 'Try the interactive demo' },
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
        <Link href={appUrl('/home')} className="hpl-review-card__button">Open workspace</Link>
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
              <Link href={appUrl('/home')} className="hpl-button hpl-button--dark">Open workspace</Link>
              <Link href="/demo" className="hpl-button hpl-button--light">Try the interactive demo</Link>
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
            <Link href={appUrl('/home')} className="hpl-button hpl-button--dark">Open workspace</Link>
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


const demoWorkspaceStorageKey = 'sheshat-demo-workspace-id'
const demoWorkspaceIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function getDemoWorkspaceId() {
  try {
    const existing = window.localStorage.getItem(demoWorkspaceStorageKey) || ''
    if (demoWorkspaceIdPattern.test(existing)) return existing
    const id = window.crypto.randomUUID()
    window.localStorage.setItem(demoWorkspaceStorageKey, id)
    return id
  } catch {
    return '00000000-0000-4000-8000-000000000001'
  }
}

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
        primary={{ href: appUrl('/home'), label: 'Open workspace' }}
        secondary={{ href: '/demo', label: 'Try the interactive demo' }}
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
        secondary={{ href: '/demo', label: 'See the teaching workflow' }}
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

function DemoPage() {
  const demoFrame = useRef<HTMLIFrameElement>(null)
  const [demoReady, setDemoReady] = useState(false)
  const [demoFeedback, setDemoFeedback] = useState('Loading the seeded workspace…')
  const workspaceOrigin = demoWorkspaceOrigin()
  const demoWorkspacePath = `/workspace/${getDemoWorkspaceId()}?demo=1`

  useEffect(() => {
    const handleWorkspaceMessage = (event: MessageEvent) => {
      if (event.origin !== workspaceOrigin) return
      const data = event.data as { source?: string; type?: string; message?: string }
      if (data?.source !== 'sheshat-workspace-demo' || data.type !== 'complete' || !data.message) return
      setDemoFeedback(data.message)
    }
    window.addEventListener('message', handleWorkspaceMessage)
    return () => window.removeEventListener('message', handleWorkspaceMessage)
  }, [workspaceOrigin])

  const sendDemoCommand = (action: 'fit' | 'swap' | 'reset') => {
    const frameWindow = demoFrame.current?.contentWindow
    if (!frameWindow) return
    if (action === 'reset') {
      frameWindow.postMessage({ source: 'sheshat-marketing-demo', type: 'reset' }, workspaceOrigin)
      setDemoFeedback('Resetting the live board…')
      return
    }
    frameWindow.postMessage({
      source: 'sheshat-marketing-demo',
      type: 'instruction',
      action,
      instruction: action === 'fit'
        ? 'Make the practice shorter'
        : 'Swap the fractions question for a decimals question',
    }, workspaceOrigin)
    setDemoFeedback(action === 'fit'
      ? 'Running the real revision agent against the visible board…'
      : 'Swapping a question through the live workspace state…')
  }

  return (
    <>
      <Section className="marketing-section--white marketing-section--demo">
        <div className="real-demo" data-reveal>
          <div className="real-demo__intro">
            <h1>Try the worksheet loop.</h1>
            <AnimatedLead text="Start with a real Grade 4 board that fails two checks. Run a guided revision, watch the workspace mutate, then open the same board full size." />
          </div>
          <div className="real-demo__controls" data-ui="true" aria-label="Guided demo actions">
            <div className="real-demo__start"><span aria-hidden="true" />Start point <strong>2 of 4 checks</strong></div>
            <button type="button" disabled={!demoReady} onClick={() => sendDemoCommand('fit')}><Clock3 size={14} /> Make it fit 15 minutes</button>
            <button type="button" disabled={!demoReady} onClick={() => sendDemoCommand('swap')}><PenLine size={14} /> Swap a question</button>
            <button type="button" disabled={!demoReady} onClick={() => sendDemoCommand('reset')}><ArrowsRotate size={14} /> Reset</button>
          </div>
          <p className="real-demo__feedback" aria-live="polite">{demoFeedback}</p>
          <motion.div
            className="real-demo__frame"
            data-ui="true"
            whileHover={{ scale: 1.006 }}
            transition={{ type: 'spring', duration: 0.45, bounce: 0 }}
          >
            <div className="real-demo__chrome">
              <span>Live Sheshat workspace</span>
              <Link href={appUrl(`${demoWorkspacePath}&continue=1`)}>Open full size <ArrowUpRight size={14} /></Link>
            </div>
            <div className="real-demo__viewport">
              <iframe
                ref={demoFrame}
                title="Seeded Sheshat worksheet workspace"
                src={appUrl(demoWorkspacePath)}
                onLoad={() => {
                  setDemoReady(true)
                  setDemoFeedback('Ready. Start with a guided revision or edit the board directly.')
                }}
              />
            </div>
          </motion.div>
          <TextType as="p" className="real-demo__note" text="These controls send real instructions into the embedded workspace. Nothing is mocked: the same deterministic revision path, board state, and constraint checks used by Sheshat run in place." typingSpeed={14} initialDelay={250} loop={false} showCursor={false} startOnVisible />
        </div>
      </Section>
      <Section className="marketing-section--sage">
        <SectionHeading title="One shared worksheet state." align="center">
          A teacher edit and a WebMCP mutation write to the same structured board, so every check describes the worksheet the class will receive.
        </SectionHeading>
        <div className="lookfor-grid">
          <article data-reveal><MousePointer2 size={20} /><h3>Edit directly</h3><p>The teacher changes a prompt or removes a question in the visible board.</p></article>
          <article data-reveal><Bot size={20} /><h3>Mutate through WebMCP</h3><p>The revision agent calls a tool against stable question IDs and visible state.</p></article>
          <article data-reveal><Gauge size={20} /><h3>Recheck immediately</h3><p>Both paths rerun the same four deterministic checks.</p></article>
        </div>
        <div className="hpl-actions hpl-actions--center" data-reveal>
          <Link href={appUrl('/home')} className="hpl-button hpl-button--dark">Open workspace</Link>
        </div>
      </Section>
    </>
  )
}

function PrivacyPage() {
  return (
    <>
      <Hero
        compact
        title="Classroom material stays deliberately bounded."
        primary={{ href: appUrl('/home'), label: 'Open workspace' }}
        secondary={{ href: '/webmcp', label: 'Read WebMCP model' }}
        lead="Sheshat is designed so teachers can see what stays private, when generation is configured, and what never becomes enumerable."
      />
      <Section className="marketing-section--white">
        <div className="privacy-grid">
          <article data-reveal>
            <Database size={21} />
            <h3>Private worksheets</h3>
            <p>Worksheet drafts are not publicly listed or indexed. Teachers open the worksheets they know about and control what is shared.</p>
          </article>
          <article data-reveal>
            <Server size={21} />
            <h3>Controlled generation</h3>
            <p>AI generation is enabled only through explicit deployment configuration. If it is unavailable, Sheshat names the fallback instead of pretending a model ran.</p>
          </article>
          <article data-reveal>
            <ScanEye size={21} />
            <h3>Image boundaries</h3>
            <p>Uploaded classroom images are limited to supported formats under 10 MB, decoded in the browser, resized, and sent only through the configured generation path.</p>
          </article>
          <article data-reveal>
            <LockKeyhole size={21} />
            <h3>No public worksheet index</h3>
            <p>The app deliberately avoids an unauthenticated endpoint that lists every worksheet. Classroom source material and answers must not be enumerable.</p>
          </article>
        </div>
      </Section>
      <Section className="marketing-section--split marketing-section--sage">
        <div className="split-copy" data-reveal>
          <h2>Generation is explicit, not ambient.</h2>
          <p>When enabled, the request contains the reviewed source material and visible generation constraints. When the key, flag, quota, or valid structured output is absent, Sheshat labels the fallback or fails closed instead of pretending otherwise.</p>
        </div>
        <div className="data-path" data-reveal data-ui="true">
          <div><span>Teacher source</span><small>notes or image bytes</small></div>
          <i />
          <div><span>Local API</span><small>validation, limits, server-only key</small></div>
          <i />
          <div><span>Configured model</span><small>structured JSON generation</small></div>
        </div>
      </Section>
      <Section className="marketing-section--dark">
        <div className="security-list" data-reveal>
          <h2>Operational guardrails already in the app</h2>
          <div>
            <span><Check size={15} /> Approved API hosts and origins</span>
            <span><Check size={15} /> JSON-only mutation bodies</span>
            <span><Check size={15} /> Request size and duration limits</span>
            <span><Check size={15} /> Typed JSON errors for malformed requests</span>
            <span><Check size={15} /> Remote image URLs rejected</span>
            <span><Check size={15} /> Malformed model output fails closed</span>
          </div>
        </div>
      </Section>
    </>
  )
}

type InfoPageKind = 'about' | 'terms' | 'changelog' | 'blog' | 'contact' | 'support'

const infoPages: Record<InfoPageKind, {
  title: string
  lead: string
  cards: Array<{ title: string; body: string; href?: string; linkLabel?: string }>
}> = {
  about: {
    title: 'Sheshat keeps worksheet creation close to the lesson.',
    lead: 'Sheshat combines a worksheet board, deterministic fit checks, inspectable WebMCP tools, and an included Creative suite for classroom material.',
    cards: [
      { title: 'Teacher-controlled input', body: 'Teachers provide the source material, class constraints, and final judgment. Sheshat structures the work instead of replacing professional review.' },
      { title: 'Fit before output', body: 'Completion time, reading level, question balance, and standards coverage stay visible while the worksheet changes.' },
      { title: 'One product surface', body: 'Worksheets, agent tools, the interactive demo, and Creative suite are connected parts of the same product.' },
    ],
  },
  terms: {
    title: 'Simple terms for classroom use.',
    lead: 'These terms describe the current operating boundaries of Sheshat. They are written to be readable rather than hidden behind product language.',
    cards: [
      { title: 'Teacher review is required', body: 'Sheshat assists with drafting and revision. A teacher or school reviewer remains responsible for accuracy, appropriateness, and final classroom use.' },
      { title: 'Use permitted material', body: 'Only upload or paste source material you are allowed to use in your classroom or organization.' },
      { title: 'Model access is explicit', body: 'AI generation runs only through explicit deployment configuration; classroom material is not sent to a model provider unless generation is enabled.' },
      { title: 'Provided as-is', body: 'The current product is supplied without a warranty. Schools should evaluate it before relying on it in production classroom workflows.' },
    ],
  },
  changelog: {
    title: 'What changed in Sheshat.',
    lead: 'A concise product changelog for the current worksheet workspace, demo, WebMCP surface, and Creative suite.',
    cards: [
      { title: 'Guided interactive demo', body: 'The demo now embeds the real seeded workspace with Make it fit, Swap a question, and Reset controls that mutate live board state.', href: '/demo', linkLabel: 'Try the demo' },
      { title: 'Creative suite included', body: 'Creative now includes a Fabric.js studio, templates, multi-page editing, and document export paths.', href: '/creative', linkLabel: 'See Creative' },
      { title: 'Workspace display modes', body: 'The teacher dashboard supports rectangle cards, square-grid cards, compact list mode, and grouped sorting controls.', href: appUrl('/home'), linkLabel: 'Open workspace' },
      { title: 'WebMCP tool surface', body: 'Registered browser tools expose visible worksheet state, stable question mutations, print output, and verification loops to compatible agents.', href: '/webmcp', linkLabel: 'Read WebMCP' },
    ],
  },
  blog: {
    title: 'Notes from the worksheet loop.',
    lead: 'Short product notes explaining the decisions behind Sheshat’s real demo, inspectable agent tools, and included Creative suite.',
    cards: [
      { title: 'Why the demo is a real workspace', body: 'A credible worksheet product demo should expose live state, real constraints, and reversible actions rather than a video or static mockup.', href: '/demo', linkLabel: 'Open the demo' },
      { title: 'WebMCP makes agent work inspectable', body: 'Browser tools need stable identifiers and visible state so a teacher can see what changed instead of trusting a hidden automation layer.', href: '/webmcp', linkLabel: 'Read the model' },
      { title: 'Creative suite covers the artifacts around class', body: 'Worksheets often become slides, covers, posters, and printable classroom material, so Sheshat includes an editor for those outputs.', href: '/creative', linkLabel: 'Explore Creative' },
    ],
  },
  contact: {
    title: 'Contact Sheshat.',
    lead: 'Reach out about classroom pilots, product questions, worksheet workflows, or the included Creative suite.',
    cards: [
      { title: 'Product questions', body: 'Ask about the worksheet board, fit checks, WebMCP tools, privacy model, or Creative suite scope.', href: mailto(sheshatEmails.contact, 'Sheshat inquiry'), linkLabel: `Email ${sheshatEmails.contact}` },
      { title: 'Classroom pilots', body: 'Share the grade, subject, and worksheet workflow you want to test so the product can be evaluated against real classroom constraints.', href: mailto(sheshatEmails.sales, 'Sheshat classroom pilot'), linkLabel: `Email ${sheshatEmails.sales}` },
      { title: 'Try before writing', body: 'The seeded demo uses the real workspace and can be reset at any time, so you can inspect the product loop first.', href: '/demo', linkLabel: 'Open demo' },
    ],
  },
  support: {
    title: 'Support for the worksheet loop.',
    lead: 'Use these paths when something in the workspace, demo, WebMCP surface, or Creative suite needs attention.',
    cards: [
      { title: 'Workspace support', body: 'Send a worksheet workspace issue with the visible board state, browser, and the action you expected Sheshat to take.', href: mailto(sheshatEmails.support, 'Sheshat support'), linkLabel: `Email ${sheshatEmails.support}` },
      { title: 'WebMCP troubleshooting', body: 'Check which tools are registered, what browser support is required, and how agent mutations stay visible.', href: '/webmcp', linkLabel: 'Read WebMCP' },
      { title: 'Demo help', body: 'Reset the seeded workspace or open it full size when you want a clean deterministic starting board.', href: '/demo', linkLabel: 'Open demo' },
      { title: 'Privacy questions', body: 'Review the privacy model and the exact boundary for configured generation.', href: '/privacy', linkLabel: 'Read privacy' },
    ],
  },
}

function InfoPage({ kind }: { kind: InfoPageKind }) {
  const content = infoPages[kind]
  return (
    <>
      <Hero
        compact
        title={content.title}
        lead={content.lead}
        primary={{ href: '/demo', label: 'Try the demo' }}
        secondary={{ href: '/', label: 'Product overview' }}
      />
      <Section className="marketing-section--white">
        <div className="info-grid">
          {content.cards.map((card) => (
            <article className="info-card" key={card.title} data-reveal>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
              {card.href ? <Link href={card.href} className="info-card__link">{card.linkLabel} <ArrowRight size={14} /></Link> : null}
            </article>
          ))}
        </div>
      </Section>
    </>
  )
}

export function MarketingPage({ page }: { page: MarketingPageKind }) {
  let content: ReactNode
  if (page === 'webmcp') content = <WebmcpPage />
  else if (page === 'creative') content = <CreativePage />
  else if (page === 'demo') content = <DemoPage />
  else if (page === 'privacy') content = <PrivacyPage />
  else if (page === 'about' || page === 'terms' || page === 'changelog' || page === 'blog' || page === 'contact' || page === 'support') content = <InfoPage kind={page} />
  else content = <OverviewPage />
  return <MarketingShell page={page}>{content}</MarketingShell>
}

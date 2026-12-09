import {
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Braces,
  Check,
  CircleAlert,
  ClipboardCheck,
  Clock3,
  Cpu,
  Database,
  Eye,
  FileText,
  Gauge,
  Globe,
  Layers,
  ListChecks,
  LockKeyhole,
  MessagesSquare,
  MonitorPlay,
  MousePointer2,
  PenLine,
  Play,
  Printer,
  Route,
  ScanEye,
  Server,
  ShieldCheck,
} from 'lucide-react'
import Aurora from './Aurora/Aurora'
import { registerLandingTools } from '../webmcp'
import './Marketing.css'

export type MarketingPageKind = 'overview' | 'workflow' | 'checks' | 'webmcp' | 'creative' | 'demo' | 'privacy'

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
  workflow: {
    title: 'Workflow · Sheshat',
    description: 'See how teachers and agents edit the same worksheet while Sheshat keeps constraints visible.',
  },
  checks: {
    title: 'Checks · Sheshat',
    description: 'Completion time, reading level, question balance, and standards coverage stay inspectable while a worksheet changes.',
  },
  webmcp: {
    title: 'WebMCP · Sheshat',
    description: 'Registered browser tools let agents inspect, mutate, print, and verify the visible worksheet state.',
  },
  creative: {
    title: 'creative.sheshat · Creative suite included with Sheshat',
    description: 'A local-first creative suite for presentations, classroom visuals, documents, exports, and editable design assets.',
  },
  demo: {
    title: 'Demo · Sheshat',
    description: 'Watch the Sheshat worksheet workflow from source material to a ready-for-class board.',
  },
  privacy: {
    title: 'Privacy · Sheshat',
    description: 'Sheshat is local-first: classroom source material stays in browser storage unless a teacher configures a server-side model key.',
  },
}

const navigation: Array<{ href: string; label: string; page: MarketingPageKind }> = [
  { href: '/', label: 'Overview', page: 'overview' },
  { href: '/workflow', label: 'Workflow', page: 'workflow' },
  { href: '/checks', label: 'Checks', page: 'checks' },
  { href: '/webmcp', label: 'WebMCP', page: 'webmcp' },
  { href: '/creative', label: 'Creative', page: 'creative' },
  { href: '/demo', label: 'Demo', page: 'demo' },
  { href: '/privacy', label: 'Privacy', page: 'privacy' },
]

function SectionHeading({ title, children, align = 'left' }: { title: string; children?: ReactNode; align?: 'left' | 'center' }) {
  return (
    <div className={`section-heading section-heading--${align}`} data-reveal>
      <h2>{title}</h2>
      {children ? <p>{children}</p> : null}
    </div>
  )
}

function Section({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`marketing-section ${className}`}>
      <div className="wrap">{children}</div>
    </section>
  )
}

function MarketingShell({ page, children }: { page: MarketingPageKind; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  useEffect(() => registerLandingTools(), [])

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
    document.body.classList.add('marketing-route')
    return () => document.body.classList.remove('marketing-route')
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    document.querySelector<HTMLAnchorElement>('#marketing-links a')?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return (
    <div className="marketing-site" data-page={page}>
      <a className="marketing-skip" href="#marketing-main">Skip to content</a>
      <header className="marketing-nav" data-enter>
        <Link href="/" className="marketing-brand" onClick={() => setMenuOpen(false)}>
          <img src="/sheshat-logo-transparent.webp" alt="Sheshat" />
        </Link>
        <nav id="marketing-links" className={`marketing-links ${menuOpen ? 'is-open' : ''}`} aria-label="Website">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className={item.page === page ? 'is-active' : ''} aria-current={item.page === page ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{item.label}</Link>
          ))}
        </nav>
        <div className="marketing-nav__actions">
          <Link href="/home" className="button-text">Dashboard</Link>
          <Link href="/home" className="button-arrow">Open workspace <ArrowUpRight size={15} /></Link>
          <button type="button" ref={menuButtonRef} className="marketing-menu" aria-expanded={menuOpen} aria-controls="marketing-links" aria-label="Toggle navigation" onClick={() => setMenuOpen((open) => !open)}>
            <span /><span />
          </button>
        </div>
      </header>
      <main id="marketing-main">{children}</main>
      <footer className="marketing-footer">
        <div className="marketing-footer__statement" data-reveal>
          <img src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
          <h2>Make the worksheet fit before the bell rings.</h2>
          <Link href="/home" className="button-arrow button-arrow--light">Start a worksheet <ArrowRight size={15} /></Link>
        </div>
        <div className="marketing-footer__grid">
          <div>
            <span className="marketing-footer__logo">Sheshat</span>
            <p>A live worksheet constraint-checker for teachers and agents working on the same board.</p>
          </div>
          <nav aria-label="Product">
            <strong>Product</strong>
            <Link href="/workflow">Workflow</Link>
            <Link href="/checks">Checks</Link>
            <Link href="/creative">Creative suite</Link>
            <Link href="/demo">Demo</Link>
          </nav>
          <nav aria-label="Technical">
            <strong>Technical</strong>
            <Link href="/webmcp">WebMCP</Link>
            <Link href="/privacy">Privacy</Link>
            <a href="https://github.com/Neonstudio28/Seshat-Final-V" target="_blank" rel="noreferrer">Repository</a>
          </nav>
          <nav aria-label="Application">
            <strong>Application</strong>
            <Link href="/home">Teacher dashboard</Link>
            <Link href="/home">New worksheet</Link>
          </nav>
        </div>
        <div className="marketing-footer__base">
          <span>Sheshat</span>
          <span>Classroom source material stays teacher-controlled.</span>
        </div>
      </footer>
    </div>
  )
}

function AuroraGround({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`aurora-ground ${className}`} aria-hidden="true">
      <Aurora
        colorStops={['#17352f', '#b98f3e', '#6f9b8d']}
        amplitude={0.72}
        blend={0.58}
        speed={0.34}
        height={0.42}
        scale={0.78}
        glow={0.5}
        brightness={1.05}
        layers={2}
        lightMode
        opacity={0.82}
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
  return (
    <figure
      className={`product-shot ${className}`}
      data-moment={spotlight ? 'cursor-spotlight' : undefined}
      data-moment-opts={spotlight ? '{"rest": [0.72, 0.28], "radius": 460}' : undefined}
      data-ui="true"
    >
      <div className="product-shot__bar" aria-hidden="true"><i /><i /><i /><span>{label}</span></div>
      <img src={src} alt={alt} />
    </figure>
  )
}

function Hero({
  title,
  lead,
  children,
  compact = false,
  primary = { href: '/home', label: 'Open workspace' },
  secondary = { href: '/demo', label: 'Watch the workflow' },
  proof = ['Local-first demo', 'No account required', 'Teacher-controlled source material'],
}: {
  title: string
  lead: string
  children?: ReactNode
  compact?: boolean
  primary?: { href: string; label: string }
  secondary?: { href: string; label: string }
  proof?: string[]
}) {
  return (
    <section className={`marketing-hero ${compact ? 'marketing-hero--compact' : ''}`}>
      <AuroraGround className="marketing-hero__ground" />
      <div className="marketing-hero__inner wrap" data-enter>
        <div className="marketing-hero__copy">
          <h1>{title}</h1>
          <p className="hero-lead">{lead}</p>
          <div className="hero-actions">
            {primary.href.startsWith('/creative/app/')
              ? <a href={primary.href} className="button-arrow">{primary.label} <ArrowRight size={15} /></a>
              : <Link href={primary.href} className="button-arrow">{primary.label} <ArrowRight size={15} /></Link>}
            <Link href={secondary.href} className="button-text">{secondary.label}</Link>
          </div>
          {!compact ? <p className="hero-proof">{proof.map((item) => <span key={item}>{item}</span>)}</p> : null}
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
        <strong>{check.value}</strong>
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

function OverviewPage() {
  return (
    <>
      <Hero
        title="Worksheet fit checks. Built for real classrooms."
        lead="Sheshat keeps source material, teacher edits, agent actions, and four live constraints on the same worksheet board."
      >
        <div className="marketing-hero__visual">
          <ProductShot
            spotlight
            src="/marketing/worksheet-workspace-real.webp"
            label="sheshat / workspace"
            alt="Actual Sheshat worksheet workspace showing source material, editable questions, live fit checks, and agent activity"
          />
        </div>
      </Hero>

      <Section className="marketing-section--white">
        <SectionHeading title="The teacher and the agent edit the same worksheet.">
          Sheshat is not a chat transcript pasted beside a document. Direct edits and tool calls mutate one persisted state, then rerun the same checks.
        </SectionHeading>
        <div className="workflow-cards" data-ui="true">
          <article data-reveal>
            <PenLine size={20} />
            <h3>Teacher control stays direct</h3>
            <p>Rewrite prompts, reorder questions, change types, remove weak items, tune constraints, and print the resulting worksheet.</p>
          </article>
          <article data-reveal>
            <Bot size={20} />
            <h3>The agent uses page tools</h3>
            <p>WebMCP tools read the live board, edit stable question IDs, swap a weak question, and return only after the visible state updates.</p>
          </article>
          <article data-reveal>
            <Eye size={20} />
            <h3>Every change leaves evidence</h3>
            <p>The activity rail records direct board actions and agent revisions, so the class fit conversation stays inspectable.</p>
          </article>
        </div>
      </Section>

      <Section className="marketing-section--sage">
        <SectionHeading title="Sheshat’s four checks decide when the worksheet is done." align="center">
          Time, reading level, question balance, and standards coverage stay visible while the worksheet is shaped.
        </SectionHeading>
        <div className="checks-grid" data-ui="true">{checkCards.map((check) => <CheckCard key={check.title} check={check} />)}</div>
        <div className="section-action" data-reveal><Link href="/checks" className="button-text">Inspect the checks <ArrowRight size={15} /></Link></div>
      </Section>

      <Section className="marketing-section--white marketing-section--showcase">
        <SectionHeading title="The whole teaching surface stays visible." align="center">
          The dashboard, source panel, worksheet board, live constraints, and shared history are real product surfaces, not illustrations standing in for the app.
        </SectionHeading>
        <div className="showcase-shot" data-reveal>
          <ProductShot
            src="/marketing/teacher-dashboard-real.webp"
            label="sheshat / teacher dashboard"
            alt="Actual Sheshat teacher dashboard with saved worksheet workspaces and classroom creation controls"
          />
        </div>
        <div className="spec-strip" data-ui="true">
          <article data-reveal><strong>One persisted board</strong><span>Direct edits, generation, and agent mutations write through the same worksheet store.</span></article>
          <article data-reveal><strong>Four live instruments</strong><span>Completion time, reading level, question balance, and standards coverage remain beside the worksheet.</span></article>
          <article data-reveal><strong>Printable output</strong><span>The final worksheet separates classroom material from editing chrome and agent history.</span></article>
        </div>
      </Section>

      <Section className="marketing-section--split">
        <div className="split-copy" data-reveal>
          <h2>Sheshat starts from the classroom source students actually saw.</h2>
          <p>Paste classroom notes or upload worksheet images. When Gemini is configured, the server analyzes the supplied material and drafts structured questions; without it, Sheshat names its deterministic local fallback instead of pretending a model call happened.</p>
          <Link href="/workflow" className="button-arrow">Follow the workflow <ArrowRight size={15} /></Link>
        </div>
        <div className="source-visual" data-reveal data-ui="true" aria-label="Source material flowing into a draft worksheet">
          <div className="source-visual__item source-visual__item--image"><ScanEye size={19} /><span>Classroom image</span></div>
          <div className="source-visual__line"><i /></div>
          <div className="source-visual__item"><Braces size={19} /><span>Structured constraints</span></div>
          <div className="source-visual__line"><i /></div>
          <div className="source-visual__item source-visual__item--sheet"><FileText size={19} /><span>Six-question draft</span></div>
        </div>
      </Section>

      <Section className="marketing-section--creative">
        <div className="creative-teaser" data-reveal>
          <div className="creative-teaser__copy">
            <h2>creative.sheshat is the creative suite for classroom material.</h2>
            <p className="creative-label">Included with Sheshat</p>
            <p>Design presentations, worksheet covers, class visuals, documents, and exportable assets in the same local-first product family. No hosted account or cloud asset library is required.</p>
            <div className="creative-actions">
              <Link href="/creative" className="button-arrow button-arrow--light">Explore creative.sheshat <ArrowRight size={15} /></Link>
              <a href="/creative/app/" className="button-text button-text--light">Launch the suite</a>
            </div>
          </div>
          <div className="creative-teaser__shots" data-ui="true">
            <img className="creative-shot creative-shot--home" src="/marketing/creative-home-real.webp" alt="Actual creative.sheshat home screen with design formats, templates, and local-first navigation" />
            <img className="creative-shot creative-shot--editor" src="/marketing/creative-editor-real.webp" alt="Actual creative.sheshat editor with a template applied on the canvas" />
          </div>
        </div>
      </Section>

      <Section className="marketing-section--dark">
        <div className="dark-panel" data-reveal>
          <div>
            <h2>The browser itself becomes the integration layer.</h2>
            <p>Registered tools expose navigation, worksheet state, mutation, printing, and the four checks to a WebMCP-capable agent without giving it a stale copy of the page.</p>
          </div>
          <div className="tool-cloud" data-ui="true" aria-label="Representative registered tools">
            {['read_workspace_state', 'generate_draft', 'edit_question', 'swap_question', 'navigate_site', 'print_worksheet'].map((tool) => <code key={tool}>{tool}</code>)}
          </div>
          <Link href="/webmcp" className="button-arrow button-arrow--light">Read the technical model <ArrowRight size={15} /></Link>
        </div>
      </Section>

      <Section className="marketing-section--closing">
        <div className="closing-word" data-reveal>
          <img className="closing-mark" src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
          <p>Ready means</p>
          <h2>the worksheet fits your class.</h2>
          <Link href="/home" className="button-arrow">Build one now <ArrowRight size={15} /></Link>
        </div>
      </Section>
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

function WorkflowPage() {
  return (
    <>
      <Hero
        compact
        title="A shared board from source to print."
        primary={{ href: '/home', label: 'Open the shared board' }}
        secondary={{ href: '/checks', label: 'Inspect the checks' }}
        lead="Every revision follows one visible path: stage evidence, generate, inspect, revise, and finish when the constraints pass."
      />
      <Section className="marketing-section--white">
        <div className="process-list">
          {workflowSteps.map((step, index) => {
            const Icon = step.icon
            return (
              <article className="process-step" key={step.title} data-reveal>
                <div className="process-step__number">{String(index + 1).padStart(2, '0')}</div>
                <span className="process-step__icon"><Icon size={21} /></span>
                <div><h2>{step.title}</h2><p>{step.body}</p></div>
              </article>
            )
          })}
        </div>
      </Section>
      <Section className="marketing-section--showcase">
        <SectionHeading title="This is the board those steps control." align="center">
          The workflow is not abstract: the same real workspace keeps the teacher source, editable worksheet, live instruments, and revision history on screen together.
        </SectionHeading>
        <div className="showcase-shot" data-reveal>
          <ProductShot
            src="/marketing/worksheet-workspace-real.webp"
            label="sheshat / shared worksheet board"
            alt="Actual Sheshat shared worksheet board with teacher source, editable questions, live constraints, and activity history"
          />
        </div>
      </Section>

      <Section className="marketing-section--split marketing-section--sage">
        <div className="split-copy" data-reveal>
          <h2>Two editing paths, one source of truth.</h2>
          <p>Teacher controls call workspace actions directly. Agent tools call the same actions through WebMCP handlers. The shared store persists the worksheet, updates the visible board, and reruns deterministic checks.</p>
        </div>
        <div className="state-diagram" data-reveal data-ui="true">
          <div className="state-node"><PenLine size={17} /><span>Teacher edit</span></div>
          <div className="state-node"><Bot size={17} /><span>Agent tool</span></div>
          <div className="state-join"><ArrowRight size={17} /><ArrowRight size={17} /></div>
          <div className="state-node state-node--core"><Database size={18} /><span>Shared workspace store</span></div>
          <div className="state-node state-node--result"><ShieldCheck size={18} /><span>Visible board + checks</span></div>
        </div>
      </Section>
      <Section className="marketing-section--white">
        <SectionHeading title="The activity rail keeps the revision history legible.">
          Sheshat records who changed what: a removed question, a generated draft, a swapped item, or newly added source material.
        </SectionHeading>
        <div className="activity-proof" data-reveal>
          {[
            ['Ran swap_question', 'Question 1 · fractions to decimals', 'now'],
            ['Removed question', 'Question 6 · direct board action', 'now'],
            ['Generated draft', '6 questions · checks need attention', '2m'],
            ['Added source material', 'place-value notes · Grade 4', '2m'],
          ].map(([title, detail, time]) => (
            <div className="activity-row" key={title}>
              <span><Bot size={14} /></span>
              <div><strong>{title}</strong><small>{detail}</small></div>
              <time>{time}</time>
            </div>
          ))}
        </div>
      </Section>
      <Section className="marketing-section--closing marketing-section--small-close">
        <div className="closing-word" data-reveal>
          <img className="closing-mark" src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
          <h2>Revise the worksheet, not a copy of it.</h2>
          <Link href="/home" className="button-arrow">Open the shared board <ArrowRight size={15} /></Link>
        </div>
      </Section>
    </>
  )
}

function ChecksPage() {
  return (
    <>
      <Hero
        compact
        title="Four plain checks, always in view."
        primary={{ href: '/home', label: 'Try the instruments' }}
        secondary={{ href: '/webmcp', label: 'See WebMCP' }}
        lead="The heuristics are deterministic and inspectable: they are classroom fit signals, not psychometric or curriculum-certification claims."
      />
      <Section className="marketing-section--white">
        <div className="checks-grid checks-grid--detailed" data-ui="true">{checkCards.map((check) => <CheckCard key={check.title} check={check} detailed />)}</div>
      </Section>
      <Section className="marketing-section--dark">
        <div className="honesty-panel" data-reveal>
          <CircleAlert size={24} />
          <div>
            <h2>What the numbers do, and do not, mean.</h2>
            <p>Sheshat exposes the formulas and target ranges because teachers need levers, not a black-box score. A passing worksheet means the configured demo heuristics are satisfied; professional judgment still decides whether the material is right for the students in front of you.</p>
          </div>
        </div>
      </Section>
      <Section className="marketing-section--split marketing-section--sage">
        <div className="split-copy" data-reveal>
          <h2>Small edits have immediate consequences.</h2>
          <p>Deleting an extended-response item changes both the time estimate and the response mix. Retagging a question changes standard coverage. Lengthening a prompt changes the reading estimate. The board keeps those relationships visible while you work.</p>
          <Link href="/home" className="button-arrow">Try the instruments <ArrowRight size={15} /></Link>
        </div>
        <figure className="detail-shot" data-reveal data-ui="true">
          <img src="/marketing/constraints-detail-real.webp" alt="Actual live constraints panel showing completion time, reading level, question balance, standards coverage, and shared activity" />
        </figure>
      </Section>
    </>
  )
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
        primary={{ href: '/home', label: 'Open workspace' }}
        secondary={{ href: '/demo', label: 'Watch the demo' }}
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
                <div>{group.tools.map((tool) => <code key={tool}>{tool}</code>)}</div>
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
            <p>The development API accepts loopback hosts and local browser origins, requires JSON mutation bodies, limits request size and duration, and returns typed JSON errors.</p>
          </article>
        </div>
      </Section>
      <Section className="marketing-section--closing marketing-section--small-close">
        <div className="closing-word" data-reveal>
          <img className="closing-mark" src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
          <h2>Structured access beats scraping a page.</h2>
          <a className="button-arrow" href="https://github.com/Neonstudio28/Seshat-Final-V/blob/main/src/webmcp.ts" target="_blank" rel="noreferrer">Inspect the implementation <ArrowRight size={15} /></a>
        </div>
      </Section>
    </>
  )
}

function CreativePage() {
  return (
    <>
      <Hero
        title="creative.sheshat. The creative suite included with Sheshat."
        lead="A local-first design studio for class visuals, presentations, document covers, and export-ready creative assets — opened directly in the browser."
        primary={{ href: '/creative/app/', label: 'Launch creative suite' }}
        secondary={{ href: '/demo', label: 'See the teaching workflow' }}
        proof={['Local-first projects', 'No account required', 'PNG, SVG, and PDF export']}
      >
        <div className="marketing-hero__visual">
          <ProductShot
            spotlight
            src="/marketing/creative-editor-real.webp"
            label="creative.sheshat / editor"
            alt="Actual creative.sheshat editor with a launch-poster template applied to the canvas"
          />
        </div>
      </Hero>

      <Section className="marketing-section--white">
        <SectionHeading title="A complete design studio, without a hosted account." align="center">
          creative.sheshat starts with production-ready formats and keeps project files in browser storage, so teachers can create, return, revise, and export from the same machine.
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
          The home surface shown below is the actual creative.sheshat interface, including format search, template discovery, project history, and local-first status.
        </SectionHeading>
        <div className="showcase-shot" data-reveal>
          <ProductShot
            src="/marketing/creative-home-real.webp"
            label="creative.sheshat / start"
            alt="Actual creative.sheshat start screen with create formats, template categories, and local-first project storage"
          />
        </div>
        <div className="spec-strip" data-ui="true">
          <article data-reveal><strong>18 template directions</strong><span>Launch, editorial, event, portfolio, classroom, and campaign starting points ship with the suite.</span></article>
          <article data-reveal><strong>Local stock and SVGs</strong><span>Bundled imagery and original vector artwork can be combined with uploaded classroom material.</span></article>
          <article data-reveal><strong>Multi-page projects</strong><span>Designs can hold multiple canvas pages and restore through hash-based project URLs.</span></article>
        </div>
      </Section>

      <Section className="marketing-section--split">
        <div className="split-copy" data-reveal>
          <h2>Built for the same local-first trust model as Sheshat.</h2>
          <p>creative.sheshat is included as a static browser application inside the Sheshat product family. It does not require a separate hosted design service, account wall, or cloud asset pipeline to begin.</p>
          <div className="prose-list">
            <article>
              <h3>Project state stays on the machine</h3>
              <p>Projects persist in browser storage and can be reopened from project URLs. That keeps early classroom drafts, student examples, and internal school assets off a third-party design service by default.</p>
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
          <p className="creative-label">Suite architecture</p>
          <dl>
            <div><dt>Runtime</dt><dd>Static browser application</dd></div>
            <div><dt>Canvas engine</dt><dd>Fabric.js multi-page editor</dd></div>
            <div><dt>Storage</dt><dd>Browser-local project persistence</dd></div>
            <div><dt>Exports</dt><dd>PNG, JPG, SVG, PDF, and project file</dd></div>
            <div><dt>Brand</dt><dd>creative.sheshat</dd></div>
          </dl>
          <a className="button-arrow creative-system-card__button" href="/creative/app/">Open the local studio <ArrowRight size={15} /></a>
        </div>
      </Section>

      <Section className="marketing-section--closing marketing-section--small-close">
        <div className="closing-word" data-reveal>
          <img className="closing-mark" src="/sheshat-mark-transparent.webp" alt="" aria-hidden="true" />
          <h2>Design the material around the lesson.</h2>
          <a href="/creative/app/" className="button-arrow">Launch creative.sheshat <ArrowRight size={15} /></a>
        </div>
      </Section>
    </>
  )
}

function DemoPage() {
  return (
    <>
      <Hero
        compact
        title="Watch a draft become ready for class."
        primary={{ href: '/home', label: 'Run it yourself' }}
        secondary={{ href: '/workflow', label: 'Read the workflow' }}
        lead="The demo path is deliberately concrete: upload source material, generate six questions, remove or swap weak items, and finish at four satisfied checks."
      />
      <Section className="marketing-section--white">
        <div className="demo-layout">
          <div className="demo-video-card" data-reveal>
            <video controls preload="metadata" poster="/product-worksheet-reference.png">
              <source src="/sheshat-demo.mp4" type="video/mp4" />
              Your browser does not support embedded video.
            </video>
            <p>Original challenge walkthrough. The recording predates the final Sheshat wordmark; the workflow and board behavior are the same model used in the current app.</p>
          </div>
          <div className="demo-script" data-reveal>
            {[
              'Choose the grade, subject, topic, standards, time window, reading target, and question mix.',
              'Paste classroom notes or upload a worksheet image for evidence.',
              'Generate a six-question draft grounded in that source.',
              'Remove or change the final extended-response question and watch the instruments recalculate.',
              'Ask the revision agent to swap a concept or shorten the worksheet.',
              'End on 4/4 — Ready for class, then print the clean worksheet.',
            ].map((step, index) => (
              <div className="demo-step" key={step}><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></div>
            ))}
            <Link href="/home" className="button-arrow">Run it yourself <Play size={15} /></Link>
          </div>
        </div>
      </Section>
      <Section className="marketing-section--sage">
        <SectionHeading title="The important moment is the shared state update." align="center">
          A normal chat can propose text. Sheshat demonstrates a registered agent changing the same structured worksheet the teacher is editing.
        </SectionHeading>
        <div className="lookfor-grid">
          <article data-reveal><MousePointer2 size={20} /><h3>Direct edit</h3><p>The teacher changes a prompt or removes a question in the visible board.</p></article>
          <article data-reveal><Bot size={20} /><h3>Agent mutation</h3><p>The revision agent calls a tool against stable question IDs and visible state.</p></article>
          <article data-reveal><Gauge size={20} /><h3>Instant fit feedback</h3><p>Both paths rerun the same four deterministic checks immediately.</p></article>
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
        primary={{ href: '/home', label: 'Open workspace' }}
        secondary={{ href: '/webmcp', label: 'Read WebMCP model' }}
        lead="Sheshat is designed so teachers can see what is stored locally, what is sent to a model only when configured, and what never becomes enumerable."
      />
      <Section className="marketing-section--white">
        <div className="privacy-grid">
          <article data-reveal>
            <Database size={21} />
            <h3>Local persistence</h3>
            <p>Local development stores worksheet state in SQLite through the loopback API. Browser-only deployments use local browser storage because serverless functions do not provide durable SQLite.</p>
          </article>
          <article data-reveal>
            <Server size={21} />
            <h3>Server-side keys</h3>
            <p>A Gemini key stays in server configuration. It is never written to localStorage or SQLite, and generation is disabled unless the operator explicitly enables it.</p>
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
            <span><Check size={15} /> Loopback-only local API hosts and origins</span>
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

export function MarketingPage({ page }: { page: MarketingPageKind }) {
  let content: ReactNode
  if (page === 'workflow') content = <WorkflowPage />
  else if (page === 'checks') content = <ChecksPage />
  else if (page === 'webmcp') content = <WebmcpPage />
  else if (page === 'creative') content = <CreativePage />
  else if (page === 'demo') content = <DemoPage />
  else if (page === 'privacy') content = <PrivacyPage />
  else content = <OverviewPage />
  return <MarketingShell page={page}>{content}</MarketingShell>
}

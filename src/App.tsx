import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import {
  Bot,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  Clapperboard,
  Clock3,
  FileText,
  Gauge,
  GripVertical,
  ImagePlus,
  ListChecks,
  LoaderCircle,
  MessageSquare,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  UserRound,
  WandSparkles,
  X,
} from 'lucide-react'
import {
  Add as ReAdd,
  Cpu as ReCpu,
  DocumentText as ReDocumentText,
  Grid as ReGrid,
  List as ReList,
  Lock as ReLock,
  Palette as RePalette,
  RowHorizontal as ReRowHorizontal,
  SearchNormal as ReSearchNormal,
  Setting2 as ReSetting2,
  User as ReUser,
} from 'reicon-react'
import './App.css'
import Heatwave from './reactbits/Heatwave/Heatwave'
import { SearchBar } from './components/rareui/SearchBar'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { SoftPillButton } from './components/opensource/SoftPillButton'
import { SpinLoader } from './components/opensource/SpinLoader'
import Magnetic from './components/sona/Magnetic'
import GlideSelect from './reactbits/GlideSelect/GlideSelect'
import StatusMark from './reactbits/StatusMark/StatusMark'
import { MarketingPage, type MarketingPageKind } from './marketing/Marketing'
import {
  QUESTION_TYPE_LABELS,
  analyzeSourceMaterial,
  evaluateConstraints,
  findSwapTarget,
  sourceGroundingLabel,
  toPercent,
  type ConstraintSnapshot,
  type Question,
  type QuestionType,
  type SourceFile,
} from './worksheet'
import {
  DASHBOARD_VIEW_EVENT,
  registerClassworkTools,
  registerDashboardTools,
  type DashboardViewDetail,
} from './webmcp'
import {
  getClassroomCloudStatus,
  subscribeClassroomCloudStatus,
} from './classroomCloud'
import {
  getSheshatAuthState,
  initializeSheshatAuth,
  signInWithAuth0,
  signOutSheshat,
  subscribeSheshatAuth,
} from './sheshatCloud'
import {
  RECORDING_TOOL_CALL_EVENT,
  runAgentInstruction,
  type RecordingToolCallDetail,
  type WorksheetRecord,
  workspaceActions,
  workspaceStore,
} from './workspaceStore'
import {
  appHomePath,
  appUrl,
  creativeUrl,
  demoParentOrigins,
  landingUrl,
  siteSurface,
} from './siteUrls'

type CheckStatus = 'satisfied' | 'needs-attention' | 'idle'

const QUESTION_TYPES = Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]

function useAnimatedNumber(value: number, duration = 260) {
  const [display, setDisplay] = useState(value)
  const previous = useRef(value)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      previous.current = value
      const frame = requestAnimationFrame(() => setDisplay(value))
      return () => cancelAnimationFrame(frame)
    }

    const from = previous.current
    const startedAt = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - (1 - progress) ** 3
      setDisplay(from + (value - from) * eased)
      if (progress < 1) frame = requestAnimationFrame(tick)
      else previous.current = value
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [duration, value])

  return display
}

function relativeTime(iso: string) {
  const elapsed = Math.max(0, Date.now() - new Date(iso).getTime())
  if (elapsed < 45_000) return 'now'
  const minutes = Math.floor(elapsed / 60_000)
  if (minutes < 60) return `${minutes}m`
  return `${Math.floor(minutes / 60)}h`
}

function useSheshatAuth() {
  const [auth, setAuth] = useState(() => getSheshatAuthState())
  useEffect(() => {
    void initializeSheshatAuth()
    return subscribeSheshatAuth(setAuth)
  }, [])
  return auth
}

function useClassroomCloudStatus() {
  const [cloudStatus, setCloudStatus] = useState(() => getClassroomCloudStatus())
  useEffect(() => subscribeClassroomCloudStatus(setCloudStatus), [])
  return cloudStatus
}

async function resizeImage(file: File) {
  const supportedTypes = new Set(['image/png', 'image/jpeg', 'image/webp'])
  if (!supportedTypes.has(file.type)) {
    throw new Error('Upload a PNG, JPEG, or WebP image.')
  }
  if (file.size <= 0 || file.size > 10_000_000) {
    throw new Error('Upload an image smaller than 10 MB.')
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read that image.'))
    reader.readAsDataURL(file)
  })

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const preview = new Image()
    preview.onload = () => resolve(preview)
    preview.onerror = () => reject(new Error('Could not decode that image.'))
    preview.src = dataUrl
  })
  if (
    image.naturalWidth <= 0 ||
    image.naturalHeight <= 0 ||
    image.naturalWidth * image.naturalHeight > 40_000_000
  ) {
    throw new Error('That image has invalid or excessively large dimensions.')
  }
  const maxDimension = 1280
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')
  if (!context) return dataUrl
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.82)
}

interface InstrumentProps {
  label: string
  icon: ReactNode
  status: CheckStatus
  value: ReactNode
  target: string
  description: string
  highlighted?: boolean
  children?: ReactNode
}

function Instrument({ label, icon, status, value, target, description, highlighted = false, children }: InstrumentProps) {
  return (
    <section className={`instrument instrument--${status} ${highlighted ? 'instrument--highlighted' : ''}`} aria-label={`${label}: ${description}`}>
      <div className="instrument__topline">
        <span className="instrument__label">{icon}{label}</span>
        <span className="instrument__state" aria-hidden="true">
          {status === 'satisfied' ? <Check size={14} /> : status === 'needs-attention' ? <CircleAlert size={14} /> : null}
        </span>
      </div>
      <div className="instrument__reading">
        <span className="instrument__value">{value}</span>
        <span className="instrument__target">{target}</span>
      </div>
      {children}
      <p className="instrument__description">{description}</p>
    </section>
  )
}

function ConstraintPanel({ snapshot, hasDraft, grade }: { snapshot: ConstraintSnapshot; hasDraft: boolean; grade: number }) {
  const time = useAnimatedNumber(hasDraft ? snapshot.time.estimate : 0)
  const reading = useAnimatedNumber(hasDraft ? snapshot.reading.grade : 0)
  const coverage = useAnimatedNumber(hasDraft ? snapshot.coverage.hit.length : 0)
  const satisfied = useAnimatedNumber(hasDraft ? snapshot.satisfiedCount : 0)
  const status = (value: 'satisfied' | 'needs-attention'): CheckStatus => hasDraft ? value : 'idle'
  const [highlighted, setHighlighted] = useState<string[]>([])
  const previousStatuses = useRef<Record<string, CheckStatus>>({})

  useEffect(() => {
    const currentStatuses: Record<string, CheckStatus> = hasDraft
      ? { time: snapshot.time.status, reading: snapshot.reading.status, mix: snapshot.mix.status, coverage: snapshot.coverage.status }
      : { time: 'idle', reading: 'idle', mix: 'idle', coverage: 'idle' }
    const newlySatisfied = Object.keys(currentStatuses).filter((key) =>
      previousStatuses.current[key] === 'needs-attention' && currentStatuses[key] === 'satisfied',
    )
    previousStatuses.current = currentStatuses
    if (!newlySatisfied.length) return
    setHighlighted(newlySatisfied)
    const timeout = window.setTimeout(() => setHighlighted([]), 900)
    return () => window.clearTimeout(timeout)
  }, [hasDraft, snapshot.coverage.status, snapshot.mix.status, snapshot.reading.status, snapshot.time.status])

  return (
    <div className="constraint-panel glass-raised">
      <div className="panel-heading constraint-heading">
        <div><p className="eyebrow">Live constraints</p><h2>Fit check</h2></div>
        <div className={`fit-count ${hasDraft && snapshot.satisfiedCount === 4 ? 'fit-count--done' : ''}`}>
          <span>{Math.round(satisfied)}</span><small>/4</small>
        </div>
      </div>

      <div className="instrument-cluster">
        <Instrument
          label="Completion time"
          icon={<Clock3 size={15} />}
          status={status(snapshot.time.status)}
          highlighted={highlighted.includes('time')}
          value={hasDraft ? `${time.toFixed(1)} min` : '—'}
          target={`target ${snapshot.time.target} min`}
          description={!hasDraft ? 'Waiting for a draft' : snapshot.time.status === 'satisfied' ? 'Fits the class window' : snapshot.time.estimate > snapshot.time.target ? `${(snapshot.time.estimate - snapshot.time.target).toFixed(1)} minutes over the limit` : 'Needs more useful practice'}
        >
          <div className="meter" aria-hidden="true">
            <span className="meter__fill" style={{ width: hasDraft ? `${Math.min(100, (snapshot.time.estimate / snapshot.time.target) * 100)}%` : '0%' }} />
            <i className="meter__target" />
          </div>
        </Instrument>

        <Instrument
          label="Reading level"
          icon={<Gauge size={15} />}
          status={status(snapshot.reading.status)}
          highlighted={highlighted.includes('reading')}
          value={hasDraft ? `Grade ${reading.toFixed(1)}` : '—'}
          target={`range ${snapshot.reading.range[0]}–${snapshot.reading.range[1]}`}
          description={!hasDraft ? 'Waiting for a draft' : snapshot.reading.status === 'satisfied' ? `Accessible for Grade ${grade}` : snapshot.reading.grade > snapshot.reading.target ? 'Simplify sentence length or vocabulary' : 'Language may be too simple for the target'}
        >
          <div className="grade-scale" aria-hidden="true">
            {[Math.max(1, grade - 1), grade, Math.min(12, grade + 1)].map((scaleGrade) => <span key={scaleGrade} className={Math.round(snapshot.reading.grade) === scaleGrade && hasDraft ? 'is-current' : ''}>{scaleGrade}</span>)}
          </div>
        </Instrument>

        <Instrument
          label="Question balance"
          icon={<ListChecks size={15} />}
          status={status(snapshot.mix.status)}
          highlighted={highlighted.includes('mix')}
          value={hasDraft ? `${snapshot.mix.counts['multiple-choice']} · ${snapshot.mix.counts['short-answer']} · ${snapshot.mix.counts['extended-response']}` : '—'}
          target={`target ${Math.round(snapshot.mix.target['multiple-choice'] * 100)} · ${Math.round(snapshot.mix.target['short-answer'] * 100)} · ${Math.round(snapshot.mix.target['extended-response'] * 100)}`}
          description={!hasDraft ? 'Waiting for a draft' : snapshot.mix.status === 'satisfied' ? 'Balanced across three response modes' : 'Extended response is overrepresented'}
        >
          <div className="mix-bars" role="img" aria-label="Multiple choice, short answer, and extended response percentages">
            {QUESTION_TYPES.map((type) => <span key={type} className={`mix-bar mix-bar--${type}`}><i style={{ width: hasDraft ? toPercent(snapshot.mix.actual[type]) : '0%' }} /></span>)}
          </div>
          <div className="mix-legend" aria-hidden="true"><span>MC</span><span>Short</span><span>Extended</span></div>
        </Instrument>

        <Instrument
          label="Standards coverage"
          icon={<ShieldCheck size={15} />}
          status={status(snapshot.coverage.status)}
          highlighted={highlighted.includes('coverage')}
          value={hasDraft ? `${Math.round(coverage)} of ${snapshot.coverage.total}` : '—'}
          target="required standards"
          description={!hasDraft ? 'Waiting for a draft' : snapshot.coverage.total === 0 ? 'Add at least one required standard' : snapshot.coverage.status === 'satisfied' ? 'Every selected standard is represented' : `Missing ${snapshot.coverage.missing.join(', ')}`}
        >
          <div className="coverage-track" aria-hidden="true">
            {snapshot.coverage.total > 0 && Array.from({ length: snapshot.coverage.total }).map((_, index) => <span key={index} className={hasDraft && index < snapshot.coverage.hit.length ? 'is-hit' : ''} />)}
          </div>
        </Instrument>
      </div>

      <div className={`readiness ${hasDraft && snapshot.satisfiedCount === 4 ? 'readiness--ready' : ''}`}>
        <div className="readiness__mark">{hasDraft && snapshot.satisfiedCount === 4 ? <Check size={17} /> : <ListChecks size={17} />}</div>
        <div>
          <strong>{hasDraft && snapshot.satisfiedCount === 4 ? 'Ready for class' : hasDraft ? 'Draft in progress' : 'Waiting for a draft'}</strong>
          <span>{hasDraft && snapshot.satisfiedCount === 4 ? 'All constraints are satisfied.' : hasDraft ? 'Resolve every check to finish.' : 'Generate a draft to check it against your constraints.'}</span>
        </div>
      </div>
      {hasDraft && snapshot.satisfiedCount === 4 && (
        <p className="product-principle">
          This isn't AI writing your worksheet — it's making sure the one you build together actually fits your class.
        </p>
      )}
    </div>
  )
}

interface QuestionCardProps {
  question: Question
  index: number
  total: number
  dragging: boolean
  onDragStart: (event: DragEvent<HTMLElement>, id: string) => void
  onDragEnd: () => void
  onDragEnter: (event: DragEvent<HTMLElement>, index: number) => void
  onDropAt: (event: DragEvent<HTMLElement>, index: number) => void
  dropTarget: boolean
  standards: string[]
  pending?: boolean
  changed?: boolean
}

function PencilLoader({ size = 120, text }: { size?: number; text?: string }) {
  return (
    <div className="pencil-loader-container">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 200 200"
        className="pencil"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <defs>
          <clipPath id="pencil-eraser">
            <rect height="30" width="30" ry="5" rx="5" />
          </clipPath>
        </defs>
        <circle
          transform="rotate(-113,100,100)"
          strokeLinecap="round"
          strokeDashoffset="439.82"
          strokeDasharray="439.82 439.82"
          strokeWidth="2"
          stroke="currentColor"
          fill="none"
          r="70"
          className="pencil__stroke"
        />
        <g transform="translate(100,100)" className="pencil__rotate">
          <g fill="none">
            <circle
              transform="rotate(-90)"
              strokeDashoffset="402"
              strokeDasharray="402.12 402.12"
              strokeWidth="30"
              stroke="hsl(223,90%,50%)"
              r="64"
              className="pencil__body1"
            />
            <circle
              transform="rotate(-90)"
              strokeDashoffset="465"
              strokeDasharray="464.96 464.96"
              strokeWidth="10"
              stroke="hsl(223,90%,60%)"
              r="74"
              className="pencil__body2"
            />
            <circle
              transform="rotate(-90)"
              strokeDashoffset="339"
              strokeDasharray="339.29 339.29"
              strokeWidth="10"
              stroke="hsl(223,90%,40%)"
              r="54"
              className="pencil__body3"
            />
          </g>
          <g transform="rotate(-90) translate(49,0)" className="pencil__eraser">
            <g className="pencil__eraser-skew">
              <rect height="30" width="30" ry="5" rx="5" fill="hsl(223,90%,70%)" />
              <rect clipPath="url(#pencil-eraser)" height="30" width="5" fill="hsl(223,90%,60%)" />
              <rect height="20" width="30" fill="hsl(223,10%,90%)" />
              <rect height="20" width="15" fill="hsl(223,10%,70%)" />
              <rect height="20" width="5" fill="hsl(223,10%,80%)" />
              <rect height="2" width="30" y="6" fill="hsla(223,10%,10%,0.2)" />
              <rect height="2" width="30" y="13" fill="hsla(223,10%,10%,0.2)" />
            </g>
          </g>
          <g transform="rotate(-90) translate(49,-30)" className="pencil__point">
            <polygon points="15 0,30 30,0 30" fill="hsl(33,90%,70%)" />
            <polygon points="15 0,6 30,0 30" fill="hsl(33,90%,50%)" />
            <polygon points="15 0,20 10,10 10" fill="hsl(223,10%,10%)" />
          </g>
        </g>
      </svg>
      {text && (
        <div className="pencil-loader-text">
          <strong>{text}</strong>
        </div>
      )}
    </div>
  )
}

function QuestionCard({ question, index, total, dragging, onDragStart, onDragEnd, onDragEnter, onDropAt, dropTarget, standards, pending = false, changed = false }: QuestionCardProps) {
  const rewriteStarted = useRef(question.prompt)
  const moveByKeyboard = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!event.altKey) return
    if (event.key === 'ArrowUp' && index > 0) {
      event.preventDefault()
      workspaceActions.moveQuestion(question.id, index - 1)
    }
    if (event.key === 'ArrowDown' && index < total - 1) {
      event.preventDefault()
      workspaceActions.moveQuestion(question.id, index + 1)
    }
  }

  return (
    <article data-question-id={question.id} className={`question-card ${dragging ? 'question-card--dragging' : ''} ${dropTarget ? 'question-card--drop-target' : ''} ${pending ? 'question-card--pending' : ''} ${changed ? 'question-card--agent-changed' : ''}`} aria-busy={pending} onDragEnter={(event) => onDragEnter(event, index)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => onDropAt(event, index)}>
      <div className="question-card__rail">
        <span className="question-number">{String(index + 1).padStart(2, '0')}</span>
        <button type="button" className="icon-button drag-handle" draggable onDragStart={(event) => onDragStart(event, question.id)} onDragEnd={onDragEnd} onKeyDown={moveByKeyboard} aria-label={`Move question ${index + 1}. Drag, or press Alt and an arrow key.`} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown" title="Drag to reorder · Alt + arrow keys">
          <GripVertical size={17} />
        </button>
      </div>

      <div className="question-card__body">
        <div className="question-meta">
          <label>
            <span className="sr-only">Question {index + 1} type</span>
            <select value={question.type} disabled={pending} onChange={(event) => workspaceActions.editQuestion(question.id, { type: event.target.value as QuestionType })}>
              {QUESTION_TYPES.map((type) => <option key={type} value={type}>{QUESTION_TYPE_LABELS[type]}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Question {index + 1} standard</span>
            <select value={question.standardIds[0] ?? ''} disabled={pending} onChange={(event) => workspaceActions.editQuestion(question.id, { standardIds: event.target.value ? [event.target.value] : [] })}>
              <option value="">Unaligned</option>
              {standards.map((standard) => <option key={standard} value={standard}>{standard}</option>)}
            </select>
          </label>
        </div>

        <label className="question-prompt-label">
          <span className="sr-only">Question {index + 1} prompt</span>
          <textarea
            value={question.prompt}
            rows={question.type === 'extended-response' ? 4 : 3}
            readOnly={pending}
            onFocus={() => { rewriteStarted.current = question.prompt }}
            onChange={(event) => workspaceActions.editQuestion(question.id, { prompt: event.target.value }, 'teacher', false)}
            onBlur={() => { if (rewriteStarted.current !== question.prompt) workspaceActions.logQuestionRewrite(question.id) }}
          />
        </label>

        <p className="print-only question-print-prompt">{question.prompt}</p>
        {question.type !== 'multiple-choice' && (
          <div className="print-only question-print-lines" aria-hidden="true">
            {Array.from({ length: question.type === 'extended-response' ? 5 : 3 }, (_, lineIndex) => <span key={lineIndex} />)}
          </div>
        )}

        {question.type === 'multiple-choice' && question.options && (
          <div className="choice-grid" role="group" aria-label={`Answer choices for question ${index + 1}`}>
            {question.options.map((option, optionIndex) => <span key={`${question.id}-${optionIndex}`}><b>{String.fromCharCode(65 + optionIndex)}</b>{option}</span>)}
          </div>
        )}

        <div className="question-card__actions">
          <span className="question-support">{pending ? <><LoaderCircle size={11} className="pending-spinner" /> Generating replacement…</> : 'Updates checks as you type'}</span>
          <div>
            <button type="button" className="icon-button" onClick={() => workspaceActions.moveQuestion(question.id, index - 1)} disabled={pending || index === 0} aria-label={`Move question ${index + 1} up`} title="Move up"><ChevronUp size={16} /></button>
            <button type="button" className="icon-button" onClick={() => workspaceActions.moveQuestion(question.id, index + 1)} disabled={pending || index === total - 1} aria-label={`Move question ${index + 1} down`} title="Move down"><ChevronDown size={16} /></button>
            <button type="button" className="icon-button icon-button--danger" onClick={() => workspaceActions.deleteQuestion(question.id)} disabled={pending} aria-label={`Delete question ${index + 1}`} title="Delete question"><Trash2 size={16} /></button>
          </div>
        </div>
      </div>
    </article>
  )
}

function WorkspaceEditor() {
  const state = useSyncExternalStore(workspaceStore.subscribe, workspaceStore.getSnapshot, workspaceStore.getSnapshot)
  const cloudStatus = useClassroomCloudStatus()
  const [sourceText, setSourceText] = useState('')
  const [instruction, setInstruction] = useState('')
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null)
  const [uploadError, setUploadError] = useState('')
  const [agentError, setAgentError] = useState('')
  const [pendingOperation, setPendingOperation] = useState<{ kind: 'draft' | 'agent' | 'swap'; questionId?: string } | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [changedQuestionEvents, setChangedQuestionEvents] = useState<Record<string, string>>({})
  const [recordingToolCalls, setRecordingToolCalls] = useState<RecordingToolCallDetail[]>([])
  const fileInput = useRef<HTMLInputElement>(null)
  const recordingTimers = useRef<number[]>([])
  const recordingMode = useMemo(
    () => new URLSearchParams(window.location.search).get('recording') === '1',
    [],
  )
  const demoMode = useMemo(
    () => new URLSearchParams(window.location.search).get('demo') === '1',
    [],
  )
  const snapshot = useMemo(() => evaluateConstraints(state.worksheet, state.constraints), [state.constraints, state.worksheet])

  const nextAnnouncement = useMemo(() => {
    if (!state.hasDraft) return ''
    const needsAttention = [
      snapshot.time.status === 'needs-attention' ? 'completion time' : '',
      snapshot.reading.status === 'needs-attention' ? 'reading level' : '',
      snapshot.mix.status === 'needs-attention' ? 'question balance' : '',
      snapshot.coverage.status === 'needs-attention' ? 'standards coverage' : '',
    ].filter(Boolean)
    const metrics = `Completion time ${snapshot.time.estimate.toFixed(1)} minutes. Reading level grade ${snapshot.reading.grade.toFixed(1)}. Question balance ${snapshot.mix.counts['multiple-choice']} multiple choice, ${snapshot.mix.counts['short-answer']} short answer, ${snapshot.mix.counts['extended-response']} extended response. Standards ${snapshot.coverage.hit.length} of ${snapshot.coverage.total}.`
    return needsAttention.length
      ? `Constraint checks updated. ${snapshot.satisfiedCount} of 4 satisfied. ${metrics} Needs attention: ${needsAttention.join(', ')}.`
      : `Constraint checks updated. All four constraints are satisfied. ${metrics} This worksheet is ready for class.`
  }, [snapshot, state.hasDraft])

  // Generation errors are shown once beside the Generate button; drafts that
  // already exist show revision errors in the agent console instead.
  const visibleAgentError = agentError || (state.hasDraft ? state.lastError : '')

  useEffect(() => registerClassworkTools(), [])

  useEffect(() => {
    if (!demoMode) return
    const parentOrigins = new Set(demoParentOrigins())
    const handleDemoMessage = (event: MessageEvent) => {
      if (!parentOrigins.has(event.origin)) return
      const data = event.data as { source?: string; type?: string; action?: string; instruction?: string }
      if (data?.source !== 'sheshat-marketing-demo') return
      const parentOrigin = event.origin
      const notifyParent = (message: string) => {
        window.parent?.postMessage({ source: 'sheshat-workspace-demo', type: 'complete', message }, parentOrigin)
      }
      if (data.type === 'reset') {
        workspaceActions.loadRecordingCheckpoint()
        notifyParent('Demo reset to the 2-of-4 starting board.')
        return
      }
      if (data.type !== 'instruction' || typeof data.instruction !== 'string') return
      void runAgentInstruction(data.instruction, { deterministic: true })
        .then(() => notifyParent(data.action === 'swap'
          ? 'Question swapped in the live board. The checks were rerun.'
          : 'Revision complete. The board reran all four live checks.'))
        .catch((error) => setAgentError(error instanceof Error ? error.message : 'The demo action could not be completed.'))
    }
    window.addEventListener('message', handleDemoMessage)
    return () => window.removeEventListener('message', handleDemoMessage)
  }, [demoMode])

  useEffect(() => {
    const handleToolCall = (event: Event) => {
      const detail = (event as CustomEvent<RecordingToolCallDetail>).detail
      if (!detail?.id || !detail.name) return
      if (recordingMode) {
        setRecordingToolCalls((current) => [...current, detail].slice(-3))
      }
      setChangedQuestionEvents((current) => {
        const next = { ...current }
        detail.questionIds.forEach((id) => { next[id] = detail.id })
        return next
      })
      recordingTimers.current.push(window.setTimeout(() => {
        setChangedQuestionEvents((current) => {
          const next = { ...current }
          detail.questionIds.forEach((id) => {
            if (next[id] === detail.id) delete next[id]
          })
          return next
        })
      }, 900))
      if (recordingMode) {
        recordingTimers.current.push(window.setTimeout(() => {
          setRecordingToolCalls((current) => current.filter((item) => item.id !== detail.id))
        }, 5200))
      }
    }
    window.addEventListener(RECORDING_TOOL_CALL_EVENT, handleToolCall)
    return () => {
      window.removeEventListener(RECORDING_TOOL_CALL_EVENT, handleToolCall)
      recordingTimers.current.forEach((timer) => window.clearTimeout(timer))
      recordingTimers.current = []
    }
  }, [recordingMode])

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setAnnouncement(nextAnnouncement),
      nextAnnouncement ? 360 : 0,
    )
    return () => window.clearTimeout(timeout)
  }, [nextAnnouncement])

  const addTypedSource = () => {
    try {
      setUploadError('')
      workspaceActions.addSourceMaterial(
        sourceText,
        state.profile.grade,
        state.profile.subject,
        state.profile.topic,
        'Pasted lesson notes',
      )
      setSourceText('')
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not add source material.')
    }
  }

  const uploadSource = async (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files
    if (!fileList || fileList.length === 0 || pendingOperation) return
    try {
      setUploadError('')
      const existingFilesCount = state.source?.files?.length ?? (state.source ? 1 : 0)
      const availableSlots = Math.max(0, 5 - existingFilesCount)
      if (availableSlots <= 0) {
        throw new Error('Maximum of 5 source files allowed. Remove a file before uploading more.')
      }
      const filesToProcess = Array.from(fileList).slice(0, availableSlots)
      const processed: Array<{ name: string; kind: 'image'; content: string }> = []
      for (const file of filesToProcess) {
        const dataUrl = await resizeImage(file)
        processed.push({
          name: file.name,
          kind: 'image',
          content: dataUrl,
        })
      }
      if (processed.length > 0) {
        workspaceActions.addSourceFiles(
          processed,
          state.profile.grade,
          state.profile.subject,
          state.profile.topic,
        )
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not add that image.')
    } finally {
      event.target.value = ''
    }
  }

  const generateDraft = () => {
    if (pendingOperation) return
    setUploadError('')
    setAgentError('')
    workspaceActions.clearError()
    setPendingOperation({ kind: 'draft' })
    window.setTimeout(async () => {
      try {
        await workspaceActions.generateDraft(undefined, 'agent')
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : 'Could not generate the draft.')
      } finally {
        setPendingOperation(null)
      }
    }, 260)
  }

  const submitInstruction = (event: FormEvent) => {
    event.preventDefault()
    if (pendingOperation) return
    const cleaned = instruction.trim()
    const target = /swap|replace|change/i.test(cleaned)
      ? findSwapTarget(state.worksheet.questions, cleaned)
      : undefined
    setAgentError('')
    workspaceActions.clearError()
    setPendingOperation(target ? { kind: 'swap', questionId: target.id } : { kind: 'agent' })
    window.setTimeout(async () => {
      try {
        await runAgentInstruction(cleaned, { deterministic: recordingMode || demoMode })
        setInstruction('')
      } catch (error) {
        setAgentError(error instanceof Error ? error.message : 'The instruction could not be completed.')
      } finally {
        setPendingOperation(null)
      }
    }, 260)
  }

  const startDrag = (event: DragEvent<HTMLElement>, id: string) => {
    setDraggedId(id)
    setDropTargetIndex(null)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', id)
    const card = event.currentTarget.closest<HTMLElement>('.question-card')
    if (card) {
      const bounds = card.getBoundingClientRect()
      event.dataTransfer.setDragImage(card, Math.min(48, bounds.width / 2), 24)
    }
  }

  const enterDropTarget = (event: DragEvent<HTMLElement>, index: number) => {
    event.preventDefault()
    if (!draggedId) return
    const draggedIndex = state.worksheet.questions.findIndex(
      (question) => question.id === draggedId,
    )
    setDropTargetIndex(draggedIndex === index ? null : index)
  }

  const dropAt = (event: DragEvent<HTMLElement>, index: number) => {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain') || draggedId
    if (id) workspaceActions.moveQuestion(id, index)
    setDraggedId(null)
    setDropTargetIndex(null)
  }

  const dropToDelete = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain') || draggedId
    if (id) workspaceActions.deleteQuestion(id)
    setDraggedId(null)
    setDropTargetIndex(null)
  }

  const sourceGrounding = state.source
    ? sourceGroundingLabel(analyzeSourceMaterial(state.source))
    : ''
  const sourceReady = Boolean(
    state.source &&
    state.profile.subject.trim() &&
    state.profile.topic.trim() &&
    state.source.content,
  )
  const boardStatus = state.hasDraft
    ? `${state.worksheet.questions.length} ${state.worksheet.questions.length === 1 ? 'question' : 'questions'} · editing live`
    : !state.source
      ? 'Add a source to begin'
      : sourceReady
        ? 'Source ready · generate a draft'
        : 'Add a subject and topic to generate'

  const updateStandards = (value: string) => {
    const standards = Array.from(new Set(
      value
        .split(',')
        .map((standard) => standard.trim())
        .filter(Boolean),
    )).slice(0, 12)
    workspaceActions.setConstraints({ standards })
  }

  const updateQuestionMix = (type: QuestionType, rawPercent: number) => {
    const selected = Math.max(0, Math.min(100, rawPercent)) / 100
    const otherTypes = QUESTION_TYPES.filter((candidate) => candidate !== type)
    const otherTotal = otherTypes.reduce((sum, candidate) => sum + state.constraints.questionMix[candidate], 0)
    const remainder = 1 - selected
    const next = { ...state.constraints.questionMix, [type]: selected }
    otherTypes.forEach((candidate) => {
      next[candidate] = otherTotal > 0
        ? remainder * (state.constraints.questionMix[candidate] / otherTotal)
        : remainder / otherTypes.length
    })
    workspaceActions.setConstraints({ questionMix: next })
  }

  return (
    <>
      <a className="skip-link" href="#worksheet-board">Skip to worksheet board</a>
      <div className="app-frame app-frame--entered">
        <header data-glass-host="" className="topbar workspace-liquid-topbar rounded-full">
          <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />
          <a className="brand-lockup brand-lockup--link" href={appHomePath()} onClick={(event) => handleInternalLink(event, appHomePath())}>
            <img className="brand-wordmark" src="/sheshat-logo-transparent.webp" alt="Sheshat home" />
            <div><span>{state.profile.subject.trim() ? `Grade ${state.profile.grade} ${state.profile.subject} workspace` : 'Configurable worksheet workspace'}</span></div>
          </a>
          <div className="topbar__actions">
            {(recordingMode || demoMode) && (
              <GlassButton
                size="sm"
                pull={false}
                className="workspace-recording-button"
                disabled={Boolean(pendingOperation)}
                aria-label={demoMode ? 'Reset demo' : 'Load 2/4 checkpoint'}
                onClick={() => {
                  setAgentError('')
                  setUploadError('')
                  setInstruction('')
                  setRecordingToolCalls([])
                  setChangedQuestionEvents({})
                  workspaceActions.loadRecordingCheckpoint()
                }}
                icon={<Clapperboard size={15} />}
                iconPosition="start"
              >
                <span className="workspace-recording-label">{demoMode ? 'Reset demo' : 'Load 2/4 checkpoint'}</span>
              </GlassButton>
            )}
            <GlassButton size="md" pull={false} className="workspace-print-button" aria-label="Print worksheet" onClick={() => window.print()} icon={<Printer size={15} />} iconPosition="start"><span className="workspace-print-label">Print worksheet</span></GlassButton>
          </div>
        </header>

        {!demoMode && !recordingMode && cloudStatus.state === 'error' && (
          <p className="workspace-sync-error" role="alert">Cloud sync needs attention. Your latest changes may be unsaved.</p>
        )}
        <main className="workspace-grid">
          <aside className="source-column" aria-label="Source material and worksheet settings">
            <section className="source-panel glass-raised">
              <div className="panel-heading">
                <div><p className="eyebrow">01 · Source</p><h2>Class material</h2></div>
                {state.source && (
                  <div className="panel-heading__right">
                    <span className="source-count-badge">{(state.source.files?.length ?? 1)}/5 files</span>
                    <span className="panel-check" role="img" aria-label="Source added"><Check size={15} /></span>
                  </div>
                )}
              </div>

              {state.source ? (
                (() => {
                  const sourceFiles: SourceFile[] = state.source.files && state.source.files.length > 0
                    ? state.source.files
                    : [{
                        id: 'file-1',
                        name: state.source.name,
                        kind: state.source.kind,
                        content: state.source.content,
                        extractedText: state.source.extractedText,
                        addedAt: state.source.addedAt,
                      }]
                  const hasImages = sourceFiles.some((f) => f.kind === 'image')
                  return (
                    <div className="source-preview">
                      {hasImages ? (
                        <div className="source-gallery">
                          {sourceFiles.map((file, idx) => (
                            <div key={file.id} className="source-gallery__item">
                              {file.kind === 'image' ? (
                                <img
                                  src={file.content}
                                  alt={`Source ${idx + 1}: ${file.name}`}
                                  className="source-gallery__img"
                                />
                              ) : (
                                <div className="source-gallery__text-icon">
                                  <FileText size={18} />
                                  <span>Text Note</span>
                                </div>
                              )}
                              <span className="source-gallery__caption" title={file.name}>
                                {file.name}
                              </span>
                              <button
                                type="button"
                                className="source-gallery__del"
                                onClick={() => workspaceActions.removeSourceFile(file.id)}
                                title={`Remove ${file.name}`}
                                disabled={Boolean(pendingOperation)}
                                aria-label={`Remove ${file.name}`}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                          {sourceFiles.length < 5 && (
                            <button
                              type="button"
                              className="source-gallery__add-slot"
                              onClick={() => fileInput.current?.click()}
                              disabled={Boolean(pendingOperation)}
                              title={`Add another file (${5 - sourceFiles.length} slots left)`}
                            >
                              <Plus size={16} />
                              <span>Add file</span>
                              <small>{sourceFiles.length}/5</small>
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="source-note-preview">
                          <FileText size={18} />
                          <p>{state.source.content}</p>
                        </div>
                      )}
                      <div className="source-preview__meta">
                        <strong>{state.source.name}</strong>
                        <span>Grade {state.source.grade}{state.source.subject ? ` ${state.source.subject}` : ''} · {state.source.topic || 'Topic not set'}</span>
                        <span>{sourceGrounding}</span>
                      </div>
                      {hasImages && (
                        <label className="field source-transcript-field">
                          <span>Image text extraction <small>optional review</small></span>
                          <textarea
                            value={state.source.extractedText ?? ''}
                            onChange={(event) => {
                              setUploadError('')
                              workspaceActions.updateSourceTranscript(event.target.value)
                            }}
                            rows={5}
                            placeholder="Generated after image analysis; optionally add teacher notes here…"
                          />
                        </label>
                      )}
                      <div className="source-preview__actions">
                        {sourceFiles.length < 5 && (
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => fileInput.current?.click()}
                            disabled={Boolean(pendingOperation)}
                          >
                            + Add files ({sourceFiles.length}/5)
                          </button>
                        )}
                        <button
                          type="button"
                          className="text-button text-button--danger"
                          onClick={() => {
                            workspaceActions.removeSource()
                            setSourceText('')
                            setInstruction('')
                            setUploadError('')
                            setAgentError('')
                          }}
                          disabled={Boolean(pendingOperation)}
                        >
                          Remove all
                        </button>
                      </div>
                    </div>
                  )
                })()
              ) : (
                <div className="source-empty">
                  <button type="button" className="upload-zone" onClick={() => fileInput.current?.click()} disabled={Boolean(pendingOperation)}>
                    <span><ImagePlus size={19} /></span>
                    <strong>Choose up to 5 classroom photos</strong>
                    <small>Whiteboard, textbook pages, worksheets</small>
                  </button>
                  <div className="or-divider"><span>or paste notes</span></div>
                  <label className="field"><span>Source text</span><textarea value={sourceText} onChange={(event) => setSourceText(event.target.value)} rows={5} placeholder="Paste the concepts, examples, or directions students have already seen…" /></label>
                  <button type="button" className="button button--secondary button--full" onClick={addTypedSource} disabled={!sourceText.trim()}><Plus size={15} /> Add notes</button>
                </div>
              )}
              <input ref={fileInput} className="sr-only" type="file" tabIndex={-1} multiple accept="image/png,image/jpeg,image/webp" onChange={uploadSource} aria-label="Upload source images" disabled={Boolean(pendingOperation)} />
              {uploadError && <p className="form-error" role="alert">{uploadError}</p>}
            </section>

            <section className="settings-panel glass-raised">
              <div className="panel-heading"><div><p className="eyebrow">02 · Parameters</p><h2>Class fit</h2></div></div>
              <div className="profile-fields">
                <label className="field"><span>Grade</span><select value={state.profile.grade} onChange={(event) => workspaceActions.updateProfile({ grade: Number(event.target.value) })}>{Array.from({ length: 12 }, (_, index) => index + 1).map((grade) => <option key={grade} value={grade}>Grade {grade}</option>)}</select></label>
                <label className="field"><span>Subject</span><input value={state.profile.subject} onChange={(event) => workspaceActions.updateProfile({ subject: event.target.value })} placeholder="Science, English…" /></label>
              </div>
              <label className="field"><span>Topic</span><input value={state.profile.topic} onChange={(event) => workspaceActions.updateProfile({ topic: event.target.value })} placeholder="Enter the lesson topic" /></label>
              <div className="stepper-field">
                <div><span>Completion time</span><small>Independent practice</small></div>
                <div className="stepper">
                  <button type="button" onClick={() => workspaceActions.setConstraints({ timeLimit: Math.max(5, state.constraints.timeLimit - 5) })} aria-label="Decrease time limit"><Minus size={14} /></button>
                  <output>{state.constraints.timeLimit}<small> min</small></output>
                  <button type="button" onClick={() => workspaceActions.setConstraints({ timeLimit: Math.min(45, state.constraints.timeLimit + 5) })} aria-label="Increase time limit"><Plus size={14} /></button>
                </div>
              </div>
              <div className="reading-target"><span>Reading target</span><div className="inline-stepper"><button type="button" onClick={() => workspaceActions.setConstraints({ readingLevel: Math.max(1, state.constraints.readingLevel - 0.5) })} aria-label="Decrease reading target"><Minus size={13} /></button><strong>Grade {state.constraints.readingLevel}<small> ± 0.7</small></strong><button type="button" onClick={() => workspaceActions.setConstraints({ readingLevel: Math.min(12, state.constraints.readingLevel + 0.5) })} aria-label="Increase reading target"><Plus size={13} /></button></div></div>
              <label className="field standards-input"><span>Required standards</span><input aria-label="Required standards" value={state.constraints.standards.join(', ')} onChange={(event) => updateStandards(event.target.value)} placeholder="e.g. NGSS 4-ESS1-1, CCSS RI.4.1" /><small>Comma-separated; use your district or curriculum IDs.</small></label>
              <div className="mix-target mix-target--editable"><span>Question mix</span><div>{QUESTION_TYPES.map((type) => <label key={type}><input type="number" min="0" max="100" value={Math.round(state.constraints.questionMix[type] * 100)} onChange={(event) => updateQuestionMix(type, Number(event.target.value))} aria-label={`${QUESTION_TYPE_LABELS[type]} target percentage`} /><small>{type === 'multiple-choice' ? 'MC' : type === 'short-answer' ? 'Short' : 'Extended'}</small></label>)}</div></div>
              <button type="button" className="button button--primary button--full" onClick={generateDraft} disabled={!sourceReady || Boolean(pendingOperation)}>
                {pendingOperation?.kind === 'draft' ? (
                  <span className="button-loading-content">
                    <PencilLoader size={20} />
                    <span>Sheshat'in it😉</span>
                  </span>
                ) : state.hasDraft ? (
                  <>
                    <WandSparkles size={16} /> Regenerate draft
                  </>
                ) : (
                  <>
                    <WandSparkles size={16} /> Generate draft
                  </>
                )}
              </button>
            </section>
          </aside>

          <section id="worksheet-board" className="worksheet-board glass-base" aria-label="Editable worksheet board">
            <div className="board-toolbar">
              <div><p className="eyebrow">Shared worksheet board</p><span>{boardStatus}</span></div>
              {state.hasDraft && <button type="button" className="button button--quiet" onClick={() => workspaceActions.addQuestion()}><Plus size={15} /> Add question</button>}
            </div>

            {pendingOperation?.kind === 'draft' ? (
              <div className="board-loading">
                <PencilLoader size={160} text="Sheshat'in it😉" />
              </div>
            ) : state.hasDraft ? (
              <div className="worksheet-sheet">
                <div className="worksheet-title-block">
                  <span>Independent practice</span>
                  <input value={state.worksheet.title} onChange={(event) => workspaceActions.setWorksheetTitle(event.target.value)} aria-label="Worksheet title" />
                  <strong className="print-only worksheet-print-title">{state.worksheet.title}</strong>
                  <p>{state.worksheet.subtitle} · Name ____________________ · Date __________</p>
                </div>
                <div className="question-list">
                  {state.worksheet.questions.map((question, index) => (
                    <QuestionCard key={question.id} question={question} index={index} total={state.worksheet.questions.length} dragging={draggedId === question.id} dropTarget={dropTargetIndex === index && draggedId !== question.id} standards={state.constraints.standards} pending={pendingOperation?.kind === 'draft' || (pendingOperation?.kind === 'swap' && pendingOperation.questionId === question.id)} changed={Boolean(changedQuestionEvents[question.id])} onDragStart={startDrag} onDragEnter={enterDropTarget} onDragEnd={() => { setDraggedId(null); setDropTargetIndex(null) }} onDropAt={dropAt} />
                  ))}
                </div>
                <div className={`delete-dropzone ${draggedId ? 'delete-dropzone--active' : ''}`} onDragOver={(event) => event.preventDefault()} onDrop={dropToDelete} aria-hidden={!draggedId}>
                  <Trash2 size={16} /><span>{draggedId ? 'Drop here to remove from the worksheet' : 'Drag a question here to remove it'}</span>
                </div>
              </div>
            ) : (
              <div className="board-empty">
                <div className="board-empty__illustration" aria-hidden="true"><span /><span /><span /></div>
                {state.source ? (
                  <>
                    <div>
                      <h1>{sourceReady ? 'Your source is ready.' : 'Finish setting up your source.'}</h1>
                      <p>
                        {sourceReady
                          ? 'Generate a draft to turn this class material into six questions, checked against your time, reading, question-mix, and standards constraints.'
                          : 'Add a subject and topic in Class fit, then generate a draft checked against your constraints.'}
                      </p>
                    </div>
                    {sourceReady && (
                      <button type="button" className="button button--secondary" onClick={generateDraft} disabled={Boolean(pendingOperation)}>
                        <WandSparkles size={16} /> Generate draft
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <div><h1>Build from what students already saw.</h1><p>Add a classroom photo or paste lesson notes. Sheshat will draft inside the time, reading, question-mix, and standards constraints you set.</p></div>
                    <button type="button" className="button button--secondary" onClick={() => fileInput.current?.click()}><Camera size={16} /> Add source material</button>
                  </>
                )}
              </div>
            )}

            <section className="agent-console glass-floating" aria-label="Agent instruction console">
              <div className="agent-console__heading"><span className="agent-mark" aria-hidden="true"><Bot size={17} /></span><div><strong>Revision agent</strong><span>Uses the same tools and board state</span></div></div>
              <form onSubmit={submitInstruction}>
                <label className="sr-only" htmlFor="agent-instruction">Tell the agent what to change</label>
                <input id="agent-instruction" value={instruction} onChange={(event) => setInstruction(event.target.value)} placeholder={`Ask the agent to revise ${state.profile.topic || 'this worksheet'}`} />
                <button type="submit" className="send-button" disabled={!instruction.trim() || !state.hasDraft || Boolean(pendingOperation)} aria-label="Send instruction">{pendingOperation ? <LoaderCircle size={16} className="pending-spinner" /> : <Send size={16} />}</button>
              </form>
              {visibleAgentError ? <p key={visibleAgentError} className="agent-response agent-response--error" role="alert"><CircleAlert size={14} /> {visibleAgentError}</p> : state.lastAgentMessage ? <p key={state.lastAgentMessage} className="agent-response"><Check size={14} /> {state.lastAgentMessage}</p> : <button type="button" className="agent-suggestion" onClick={() => setInstruction(`Make the ${state.profile.topic || 'worksheet'} practice shorter`)}>Try a revision</button>}
            </section>
          </section>

          <aside className="constraint-column" aria-label="Live worksheet checks and activity">
            <ConstraintPanel snapshot={snapshot} hasDraft={state.hasDraft} grade={state.profile.grade} />
            <section className="activity-panel glass-raised">
              <div className="panel-heading activity-heading">
                <div><p className="eyebrow">Shared history</p><h2>Activity</h2></div>
                {state.activity.length > 0 && <button type="button" className="icon-button" onClick={() => {
                  workspaceActions.removeSource()
                  setSourceText('')
                  setInstruction('')
                  setUploadError('')
                  setAgentError('')
                }} aria-label="Clear workspace" title="Clear workspace"><RotateCcw size={15} /></button>}
              </div>
              {state.activity.length ? (
                <ol className="activity-list">
                  {state.activity.slice(0, 5).map((item) => (
                    <li key={item.id}>
                      <span className={`activity-icon activity-icon--${item.actor}`} aria-hidden="true">{item.actor === 'agent' ? <Bot size={14} /> : item.actor === 'teacher' ? <UserRound size={14} /> : <MessageSquare size={14} />}</span>
                      <div><strong>{item.action}</strong><span>{item.detail}</span></div>
                      <time dateTime={item.createdAt}>{relativeTime(item.createdAt)}</time>
                    </li>
                  ))}
                </ol>
              ) : <p className="activity-empty">Direct edits and agent actions will appear together here.</p>}
            </section>
          </aside>
        </main>
      </div>
      {recordingMode && recordingToolCalls.length > 0 && (
        <aside className="recording-tool-overlay glass-floating" aria-label="Recording tool calls" aria-live="polite">
          <span><Clapperboard size={13} /> Recording trace</span>
          {recordingToolCalls.map((toolCall) => (
            <code key={toolCall.id} title={`Called ${toolCall.name}(${JSON.stringify(toolCall.input)})`}>
              Called {toolCall.name}({JSON.stringify(toolCall.input)})
            </code>
          ))}
        </aside>
      )}
      <div className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</div>
    </>
  )
}

function navigate(path: string) {
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

function handleInternalLink(event: MouseEvent<HTMLAnchorElement>, path: string) {
  if (!path.startsWith('/')) return
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigate(path)
}

function editedLabel(iso: string) {
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return 'Edited recently'
  return `Edited ${new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date)}`
}

function worksheetTitle(record: WorksheetRecord) {
  return record.workspace.worksheet.title.trim() || record.workspace.profile.topic.trim() || 'Untitled worksheet'
}

type DashboardStatus = 'needs-attention' | 'ready'
type DashboardSort = 'last-edited' | 'grade' | 'status'
type DashboardViewMode = 'rectangles' | 'squares' | 'list'

function worksheetDashboardStatus(record: WorksheetRecord): DashboardStatus {
  const hasDraft = record.workspace.hasDraft && record.workspace.worksheet.questions.length > 0
  if (!hasDraft) return 'needs-attention'
  return evaluateConstraints(record.workspace.worksheet, record.workspace.constraints).satisfiedCount === 4
    ? 'ready'
    : 'needs-attention'
}

function WorksheetCard({ record }: { record: WorksheetRecord }) {
  const snapshot = evaluateConstraints(record.workspace.worksheet, record.workspace.constraints)
  const hasDraft = record.workspace.hasDraft && record.workspace.worksheet.questions.length > 0
  const hasSource = Boolean(record.workspace.source)
  const satisfied = hasDraft ? snapshot.satisfiedCount : 0
  const questionCount = record.workspace.worksheet.questions.length
  const coverageTotal = snapshot.coverage.total
  const open = () => {
    navigate(`/workspace/${record.id}`)
  }
  const status = !hasDraft ? 'pending' : satisfied === 4 ? 'done' : 'running'
  return (
    <button type="button" className="worksheet-card glass-raised" onClick={open}>
      <div className="worksheet-card__sheet" aria-hidden="true">
        <img src="/marketing/worksheet-pdf-preview.webp" alt="" loading="lazy" />
      </div>
      <div className="worksheet-card__content">
        <div className="worksheet-card__topline">
          <span className="worksheet-card__headingmeta"><span className="eyebrow">Worksheet</span></span>
        </div>
        <h2>{worksheetTitle(record)}</h2>
        <div className="worksheet-card__meta">
          <p><span>Grade</span> · {record.workspace.profile.grade}</p>
          <p><span>Subject</span> · {record.workspace.profile.subject.trim() || 'General'}</p>
        </div>
        <div className="worksheet-card__metrics" aria-label="Worksheet metrics">
          <span>{hasDraft ? `${questionCount} ${questionCount === 1 ? 'question' : 'questions'}` : hasSource ? 'Source saved' : 'No source yet'}</span>
          <span>{hasDraft ? `${snapshot.time.estimate.toFixed(1)} min` : 'No timing yet'}</span>
          <span>{coverageTotal ? `${snapshot.coverage.hit.length}/${coverageTotal} standards` : 'No standards'}</span>
        </div>
        <div className="worksheet-card__footer">
          <span>{editedLabel(record.workspace.modifiedAt)}</span>
          <span className="worksheet-card__status">
            <StatusMark status={status} progress={satisfied / 4} size={15} strokeWidth={2.2} color="#b45309" doneColor="#15803d" strike={false} />
            <strong className={satisfied === 4 ? 'is-ready' : ''}>{hasDraft ? satisfied === 4 ? '4 of 4 checks satisfied' : `${satisfied} of 4 · needs attention` : hasSource ? 'Draft not generated' : 'Draft not started'}</strong>
          </span>
        </div>
      </div>
    </button>
  )
}

function HomeDashboard() {
  const [records, setRecords] = useState<WorksheetRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshError, setRefreshError] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [gradeFilter, setGradeFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | DashboardStatus>('all')
  const [sortBy, setSortBy] = useState<DashboardSort>('last-edited')
  const [sortMenuOpen, setSortMenuOpen] = useState(false)
  const [viewMode, setViewMode] = useState<DashboardViewMode>('rectangles')
  const [productView, setProductView] = useState<'classroom' | 'creative'>('classroom')
  const cloudAuth = useSheshatAuth()
  const cloudStatus = useClassroomCloudStatus()
  const [cloudMessage, setCloudMessage] = useState('')
  const [cloudBusy, setCloudBusy] = useState(false)
  const [, setToolStatus] = useState({ state: 'checking', count: 0, message: 'Checking WebMCP support…' })
  const accountMenuRef = useRef<HTMLDivElement>(null)
  const sortMenuRef = useRef<HTMLDivElement>(null)

  const dashboardRecords = useMemo(() => records.map((record) => ({
    record,
    status: worksheetDashboardStatus(record),
  })), [records])
  const gradeOptions = useMemo(() => Array.from(new Set(records.map((record) => record.workspace.profile.grade))).sort((left, right) => left - right), [records])
  const subjectOptions = useMemo(() => Array.from(new Set(records.map((record) => record.workspace.profile.subject.trim()).filter(Boolean))).sort((left, right) => left.localeCompare(right)), [records])
  const visibleRecords = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase()
    return dashboardRecords
      .filter(({ record, status }) => {
        const matchesSearch = !query || `${worksheetTitle(record)} ${record.workspace.profile.topic}`.toLocaleLowerCase().includes(query)
        const matchesGrade = gradeFilter === 'all' || String(record.workspace.profile.grade) === gradeFilter
        const matchesSubject = subjectFilter === 'all' || record.workspace.profile.subject.trim() === subjectFilter
        const matchesStatus = statusFilter === 'all' || status === statusFilter
        return matchesSearch && matchesGrade && matchesSubject && matchesStatus
      })
      .sort((left, right) => {
        if (sortBy === 'grade') {
          const gradeDifference = left.record.workspace.profile.grade - right.record.workspace.profile.grade
          if (gradeDifference !== 0) return gradeDifference
        }
        if (sortBy === 'status' && left.status !== right.status) return left.status === 'needs-attention' ? -1 : 1
        const leftDate = new Date(left.record.workspace.modifiedAt).getTime()
        const rightDate = new Date(right.record.workspace.modifiedAt).getTime()
        return rightDate - leftDate
      })
  }, [dashboardRecords, gradeFilter, searchQuery, sortBy, statusFilter, subjectFilter])
  const visibleNeedsAttention = visibleRecords.filter((item) => item.status === 'needs-attention')
  const visibleReady = visibleRecords.filter((item) => item.status === 'ready')
  const showGroupedSections = visibleNeedsAttention.length > 0 && visibleReady.length > 0

  useEffect(() => {
    let cancelled = false
    void workspaceActions.refreshWorksheets()
      .then((next) => {
        if (!cancelled) setRecords(next)
      })
      .catch(() => {
        if (!cancelled) setRefreshError('Could not load your worksheets. Please retry.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => registerDashboardTools(setToolStatus), [])

  useEffect(() => {
    const applyAgentView = (event: Event) => {
      const detail = (event as CustomEvent<DashboardViewDetail>).detail
      if (detail.search !== undefined) setSearchQuery(detail.search)
      if (detail.grade !== undefined) setGradeFilter(detail.grade === 'all' ? 'all' : String(detail.grade))
      if (detail.subject !== undefined) setSubjectFilter(detail.subject)
      if (detail.status !== undefined) setStatusFilter(detail.status)
      if (detail.sort !== undefined) setSortBy(detail.sort)
    }
    window.addEventListener(DASHBOARD_VIEW_EVENT, applyAgentView)
    return () => window.removeEventListener(DASHBOARD_VIEW_EVENT, applyAgentView)
  }, [])


  useEffect(() => {
    if (!sortMenuOpen) return
    const closeFromOutside = (event: PointerEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target as Node)) setSortMenuOpen(false)
    }
    const closeFromKeyboard = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setSortMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeFromOutside)
    document.addEventListener('keydown', closeFromKeyboard)
    return () => {
      document.removeEventListener('pointerdown', closeFromOutside)
      document.removeEventListener('keydown', closeFromKeyboard)
    }
  }, [sortMenuOpen])

  useEffect(() => {
    if (!accountOpen) return
    const closeFromOutside = (event: PointerEvent) => {
      const account = accountMenuRef.current
      const panel = account?.querySelector<HTMLElement>('.home-account-menu')
      const within = (rect: DOMRect) => event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom
      if (account && !within(account.getBoundingClientRect()) && (!panel || !within(panel.getBoundingClientRect()))) setAccountOpen(false)
    }
    const closeFromKeyboard = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('pointerdown', closeFromOutside)
    document.addEventListener('keydown', closeFromKeyboard)
    return () => {
      document.removeEventListener('pointerdown', closeFromOutside)
      document.removeEventListener('keydown', closeFromKeyboard)
    }
  }, [accountOpen])

  const createWorksheet = () => {
    const id = workspaceActions.createWorksheet()
    navigate(`/workspace/${id}`)
  }

  const syncNow = () => {
    setCloudBusy(true)
    void workspaceActions.syncCloudNow()
      .then((next) => { setRecords(next); setRefreshError(''); setCloudMessage('Cloud sync is up to date.') })
      .catch(() => setCloudMessage('Could not refresh your worksheets.'))
      .finally(() => setCloudBusy(false))
  }

  const signOut = () => {
    setCloudBusy(true)
    void signOutSheshat()
      .then(() => { setAccountOpen(false); setCloudMessage('') })
      .finally(() => setCloudBusy(false))
  }

  const creativeHref = creativeUrl('/')
  const webmcpHref = landingUrl('/webmcp')
  const privacyHref = landingUrl('/privacy')

  return (
    <div className="app-frame app-frame--entered home-page">
      <div className="home-heatwave" aria-hidden="true">
        <Heatwave
          colors={['#d9e6df', '#8faea2', '#56796f', '#365d54', '#d0a24c']}
          source="bottom"
          spacing={1}
          spread={1}
          heat={1.18}
          speed={0.72}
          sharpness={1.45}
          fill={0.08}
          haze={0.08}
          grain={0.1}
          fade={0}
          opacity={0.72}
          mouseInteraction={false}
          clickWave={false}
        />
      </div>
      <header data-glass-host="" className="home-topbar home-liquid-topbar rounded-full">
        <GlassLayer material="clear" tint={0} blur={0} live swell={false} pull={false} optics={{ shadow: 0 }} />
        <a className="brand-lockup brand-lockup--link" href={appHomePath()} onClick={(event) => handleInternalLink(event, appHomePath())}>
          <img className="brand-wordmark" src="/sheshat-logo-transparent.webp" alt="Sheshat home" />
        </a>
        <GlassTabs
          aria-label="Sheshat products"
          value={productView}
          onValueChange={(value) => {
            setProductView(value)
            if (value === 'creative') window.setTimeout(() => { window.location.href = creativeUrl('/') }, 260)
          }}
          options={[
            { value: 'classroom', label: 'Classroom' },
            { value: 'creative', label: 'Creative' },
          ]}
          size="md"
          highlightClassName="bg-white/90"
          className="home-product-switch-glass"
        />
        <div className="home-topbar__actions">
          <GlassButton size="md" pull={false} className="home-topbar__create" onClick={createWorksheet} aria-label="New worksheet" icon={<ReAdd strokeWidth={2} />} iconPosition="start"><span>New worksheet</span></GlassButton>
          <div className="home-account" ref={accountMenuRef}>
            <GlassButton size="md" pull={false} className="home-account__profile-button" aria-label="Account and settings" title="Account and settings" aria-expanded={accountOpen} aria-controls="dashboard-account-menu" onClick={() => setAccountOpen((open) => !open)}><ReUser size={18} weight="Outline" /></GlassButton>
            {accountOpen && (
              <section id="dashboard-account-menu" className="home-account-menu glass-floating" role="dialog" aria-label="Account and settings">
                <div className="home-account-menu__profile"><div className="home-account-menu__avatar"><ReUser size={18} weight="Outline" /></div><div><span>{cloudAuth.status === 'signed-in' ? 'Signed in as' : 'Workspace mode'}</span><strong>{cloudAuth.status === 'signed-in' ? 'Sheshat account' : cloudAuth.status === 'loading' ? 'Checking cloud account' : 'Browser workspace'}</strong><small>{cloudAuth.status === 'signed-in' ? cloudAuth.email : cloudAuth.status === 'loading' ? 'One account opens Classroom and Creative' : 'Sign in once for Classroom and Creative'}</small></div></div>
                <div className="home-account-menu__options" aria-label="Workspace options">
                  <button type="button" onClick={() => { setAccountOpen(false); createWorksheet() }}><ReAdd size={16} weight="Outline" /><span>New worksheet<small>Start a blank workspace</small></span></button>
                  <a href={creativeHref} onClick={() => setAccountOpen(false)}><RePalette size={16} weight="Outline" /><span>Creative suite<small>Open the design studio</small></span></a>
                  <a href={webmcpHref} onClick={(event) => { setAccountOpen(false); handleInternalLink(event, webmcpHref) }}><ReCpu size={16} weight="Outline" /><span>WebMCP tools<small>How agents edit worksheets</small></span></a>
                  <a href={privacyHref} onClick={(event) => { setAccountOpen(false); handleInternalLink(event, privacyHref) }}><ReLock size={16} weight="Outline" /><span>Privacy and data<small>Data controls</small></span></a>
                </div>
                {cloudAuth.status === 'signed-in' && (
                  <div className="home-account-menu__cloud">
                    <p role="status">{cloudStatus.state === 'syncing' ? 'Syncing worksheets…' : cloudStatus.state === 'error' ? cloudStatus.detail || 'Cloud sync needs attention.' : 'Worksheets sync privately to this account.'}</p>
                    {cloudMessage && <p role="status">{cloudMessage}</p>}
                    <div className="home-account-menu__cloud-actions"><button type="button" disabled={cloudBusy} onClick={syncNow}><span>Sync now</span><small>Refresh your saved worksheets</small></button><button type="button" disabled={cloudBusy} onClick={signOut}><span>Sign out</span><small>Leave this workspace</small></button></div>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </header>

      <main className="home-main">
        <div className="home-heading">
          <div><h1>Your worksheets</h1></div>
        </div>
        {refreshError && <p className="home-note" role="status">{refreshError}</p>}
        {refreshError && !records.length ? <button onClick={syncNow} disabled={cloudBusy}>Retry</button> : loading && records.length === 0 ? <div className="home-empty glass-raised"><SpinLoader size="sm" label="Loading saved worksheets" className="pending-spinner" /><p>Loading saved worksheets…</p></div> : records.length === 0 ? (
          <section className="home-empty glass-raised"><div className="home-empty__mark"><ReDocumentText size={22} weight="Outline" /></div><h2>No worksheets yet</h2><p>Create your first worksheet from classroom material and it will appear here.</p><Magnetic magneticIntensity={0.18} magneticRange={56}><SoftPillButton variant="dark" size="lg" onClick={createWorksheet}><ReAdd size={16} strokeWidth={2} /> Create first worksheet</SoftPillButton></Magnetic></section>
        ) : (
          <>
            <section className="worksheet-controls glass-base" aria-label="Search, filter, and sort worksheets">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                ariaLabel="Search worksheets"
                placeholder="Search title or topic"
                className="worksheet-search-shell"
              />
              <div className="worksheet-filters">
                <label><span>Grade</span><GlideSelect value={gradeFilter} onChange={(value) => setGradeFilter(value)} options={[{ value: 'all', label: 'All grades' }, ...gradeOptions.map((grade) => ({ value: String(grade), label: `Grade ${grade}` }))]} ariaLabel="Filter by grade" size="lg" menuWidth={168} showTags={false} accentColor="#292524" surfaceColor="#f5f5f4" highlightColor="#e7e5e4" textColor="#1c1917" /></label>
                <label><span>Subject</span><GlideSelect value={subjectFilter} onChange={(value) => setSubjectFilter(value)} options={[{ value: 'all', label: 'All subjects' }, ...subjectOptions.map((subject) => ({ value: subject, label: subject }))]} ariaLabel="Filter by subject" size="lg" menuWidth={190} showTags={false} accentColor="#292524" surfaceColor="#f5f5f4" highlightColor="#e7e5e4" textColor="#1c1917" /></label>
                <label><span>Status</span><GlideSelect value={statusFilter} onChange={(value) => setStatusFilter(value as 'all' | DashboardStatus)} options={[{ value: 'all', label: 'All statuses' }, { value: 'needs-attention', label: 'Needs attention' }, { value: 'ready', label: 'Ready' }]} ariaLabel="Filter by status" size="lg" menuWidth={190} showTags={false} accentColor="#292524" surfaceColor="#f5f5f4" highlightColor="#e7e5e4" textColor="#1c1917" /></label>
              </div>
              <div className="worksheet-sort">
                <div className="worksheet-sort__control" ref={sortMenuRef}>
                  <span>Display</span>
                  <button type="button" className="worksheet-sort__button" aria-label="Worksheet display and sort options" aria-expanded={sortMenuOpen} aria-controls="worksheet-display-menu" onClick={() => setSortMenuOpen((open) => !open)}><ReSetting2 size={19} weight="Outline" /></button>
                  {sortMenuOpen && (
                    <div id="worksheet-display-menu" className="worksheet-sort-menu worksheet-display-menu" role="menu" aria-label="Worksheet display and sort options">
                      <div className="worksheet-display-menu__section" role="group" aria-label="Display mode">
                        <span>Display</span>
                        {[
                          { value: 'rectangles', label: 'Rectangle cards', icon: <ReRowHorizontal size={16} weight="Outline" /> },
                          { value: 'squares', label: 'Square grid', icon: <ReGrid size={16} weight="Outline" /> },
                          { value: 'list', label: 'List', icon: <ReList size={16} weight="Outline" /> },
                        ].map((option) => (
                          <button key={option.value} type="button" role="menuitemradio" aria-checked={viewMode === option.value} className={viewMode === option.value ? 'is-selected' : ''} onClick={() => { setViewMode(option.value as DashboardViewMode); setSortMenuOpen(false) }}>{option.icon}<span>{option.label}</span></button>
                        ))}
                      </div>
                      <div className="worksheet-display-menu__section" role="group" aria-label="Sort worksheets">
                        <span>Sort</span>
                        {[
                          { value: 'last-edited', label: 'Last edited' },
                          { value: 'grade', label: 'Grade' },
                          { value: 'status', label: 'Status' },
                        ].map((option) => (
                          <button key={option.value} type="button" role="menuitemradio" aria-checked={sortBy === option.value} className={sortBy === option.value ? 'is-selected' : ''} onClick={() => { setSortBy(option.value as DashboardSort); setSortMenuOpen(false) }}><span>{option.label}</span></button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
            {visibleRecords.length === 0 ? (
              <section className="home-empty home-empty--filtered glass-raised"><div className="home-empty__mark"><ReSearchNormal size={20} weight="Outline" /></div><h2>No matching worksheets</h2><p>Adjust the search or filters to see more of your saved work.</p><SoftPillButton variant="light" size="md" onClick={() => { setSearchQuery(''); setGradeFilter('all'); setSubjectFilter('all'); setStatusFilter('all') }}>Clear filters</SoftPillButton></section>
            ) : showGroupedSections ? (
              <div className="worksheet-groups">
                <section className="worksheet-group" aria-labelledby="needs-attention-heading"><div className="worksheet-group__heading"><h2 id="needs-attention-heading">Needs attention</h2><span>{visibleNeedsAttention.length}</span></div><div className={`worksheet-grid worksheet-grid--${viewMode}`}>{visibleNeedsAttention.map(({ record }) => <WorksheetCard key={record.id} record={record} />)}</div></section>
                <section className="worksheet-group" aria-labelledby="ready-heading"><div className="worksheet-group__heading"><h2 id="ready-heading">Ready to print</h2><span>{visibleReady.length}</span></div><div className={`worksheet-grid worksheet-grid--${viewMode}`}>{visibleReady.map(({ record }) => <WorksheetCard key={record.id} record={record} />)}</div></section>
              </div>
            ) : (
              <section className={`worksheet-grid worksheet-grid--${viewMode}`} aria-label="Saved worksheets">
                {visibleRecords.map(({ record }) => <WorksheetCard key={record.id} record={record} />)}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function Auth0Redirect({ error }: { error: string }) {
  const started = useRef(false)
  const [failure, setFailure] = useState(error)
  useEffect(() => {
    if (started.current || failure) return
    started.current = true
    void signInWithAuth0().catch(() => setFailure('Could not open Sheshat sign-in.'))
  }, [failure])

  if (!failure) return null
  return <main className="workspace-access">
    <section role="alert"><p>{failure}</p><a href={landingUrl('/')}>Back to Sheshat</a></section>
  </main>
}

function WorksheetLoader({ id, demo }: { id: string; demo: boolean }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function open() {
      if (demo) {
        workspaceActions.startDemo()
        return true
      }
      return workspaceActions.openWorksheet(id, signal)
    }
    void open()
      .then(found => { if (!signal.aborted) setStatus(found ? 'ready' : 'unavailable') })
      .catch(() => { if (!signal.aborted) setStatus('unavailable') })
    return () => controller.abort()
  }, [id, demo])

  if (status === 'ready') return <WorkspaceEditor />
  return <main className="workspace-access" role="status">{status === 'loading'
    ? 'Opening worksheet…'
    : <section>Worksheet unavailable. <a href={appHomePath()}>Back to your worksheets</a></section>}</main>
}

type AppRoute = { kind: 'marketing'; page: MarketingPageKind } | { kind: 'home' } | { kind: 'workspace'; id: string }

function getRoute(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const recordingMode = new URLSearchParams(window.location.search).get('recording') === '1'
  if (path === '/' && recordingMode) return { kind: 'workspace', id: workspaceStore.getActiveWorksheetId() }
  if (path === '/' && siteSurface() === 'app') return { kind: 'home' }
  if (path === '/home') return { kind: 'home' }
  const match = path.match(/^\/workspace\/([0-9a-f-]{20,64})$/i)
  if (match) return { kind: 'workspace', id: match[1] }
  if (path === '/' || path === '/landing') return { kind: 'marketing', page: 'overview' }
  if (path === '/workflow' || path === '/checks') return { kind: 'marketing', page: 'overview' }
  if (path === '/webmcp') return { kind: 'marketing', page: 'webmcp' }
  if (path === '/creative') return { kind: 'marketing', page: 'creative' }
  if (path === '/unavailable') return { kind: 'marketing', page: 'unavailable' }
  if (path === '/privacy' || path === '/privacy.html') return { kind: 'marketing', page: 'privacy' }
  if (path === '/about') return { kind: 'marketing', page: 'about' }
  if (path === '/terms' || path === '/terms.html') return { kind: 'marketing', page: 'terms' }
  if (path === '/changelog') return { kind: 'marketing', page: 'changelog' }
  if (path === '/blog') return { kind: 'marketing', page: 'blog' }
  if (path === '/contact') return { kind: 'marketing', page: 'contact' }
  if (path === '/support') return { kind: 'marketing', page: 'support' }
  if (path === '/pricing') return { kind: 'marketing', page: 'pricing' }
  return { kind: 'marketing', page: 'overview' }
}

function App() {
  const auth = useSheshatAuth()
  const [route, setRoute] = useState<AppRoute>(() => getRoute())
  const surface = siteSurface()
  const pathname = window.location.pathname
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  const suffix = `${window.location.search}${window.location.hash}`
  const isAuthCallbackPath = pathname === '/auth0/callback'
  const needsSurfaceRedirect = !isAuthCallbackPath && (
    surface === 'app'
      ? (route.kind === 'marketing' && normalizedPath !== '/') || normalizedPath === '/home' || normalizedPath === '/workspace'
      : surface === 'landing' && (normalizedPath === '/home' || route.kind === 'workspace')
  )

  useEffect(() => {
    if (window.location.hostname.toLowerCase() === 'auth.sheshat.tech' || isAuthCallbackPath) {
      document.title = 'Sheshat Auth'
    } else if (surface === 'creative') {
      document.title = 'Sheshat Creative'
    } else if (surface === 'app' || route.kind !== 'marketing') {
      document.title = 'Sheshat Worksheet'
    }
  }, [route, surface, isAuthCallbackPath])

  useEffect(() => {
    const handleRouteChange = () => setRoute(getRoute())
    window.addEventListener('popstate', handleRouteChange)
    return () => window.removeEventListener('popstate', handleRouteChange)
  }, [])

  useEffect(() => {
    if (!needsSurfaceRedirect) return
    if (surface === 'app') {
      if (normalizedPath === '/home' || normalizedPath === '/workspace') {
        window.location.replace(appUrl(`/home${suffix}`))
        return
      }
      const target = normalizedPath === '/landing' ? '/' : `${pathname}${suffix}`
      window.location.replace(landingUrl(target))
      return
    }
    window.location.replace(appUrl(`${pathname}${suffix}`))
  }, [needsSurfaceRedirect, surface, normalizedPath, pathname, suffix])

  if (isAuthCallbackPath) {
    return auth.error ? <Auth0Redirect error={auth.error} /> : null
  }
  if (needsSurfaceRedirect) return null
  if (route.kind === 'marketing') return <MarketingPage page={route.page} />
  if (auth.status === 'loading') return null
  const params = new URLSearchParams(window.location.search)
  const demo = route.kind === 'workspace' && (params.get('demo') === '1' || params.get('recording') === '1')
  if (!demo && (auth.status !== 'signed-in' || !auth.userId)) return <Auth0Redirect error={auth.error} />
  if (route.kind === 'home') return <HomeDashboard key={auth.userId} />
  return <WorksheetLoader key={JSON.stringify([auth.userId, route.id, demo])} id={route.id} demo={demo} />
}

export default App

import {
  checkQuestionMix,
  checkReadingLevel,
  checkStandardCoverage,
  checkTimeEstimate,
  evaluateConstraints,
  analyzeSourceMaterial,
  sourceGroundingLabel,
  type Question,
  type Worksheet,
  type WorksheetConstraints,
} from './worksheet'
import {
  currentConstraintSnapshot,
  runAgentInstruction,
  workspaceActions,
  workspaceStore,
} from './workspaceStore'
import { appUrl, isSplitProductionHost, landingUrl, siteSurface } from './siteUrls'

import type {
  InputSchema,
  ModelContext,
  ModelContextTool,
  WebMcpToolAnnotations,
} from '@mcp-b/webmcp-types'

type JsonSchema = Record<string, unknown>

export type WebMcpTool = ModelContextTool<any, any> & { inputSchema: InputSchema }
export type { InputSchema, ModelContext, ModelContextTool, WebMcpToolAnnotations }

type ToolStatus =
  | { state: 'checking'; count: 0; message: string }
  | { state: 'ready'; count: number; message: string }
  | { state: 'unsupported'; count: 0; message: string }
  | { state: 'error'; count: number; message: string }

export const DASHBOARD_VIEW_EVENT = 'sheshat:dashboard-view'

export interface DashboardViewDetail {
  search?: string
  grade?: 'all' | number
  subject?: string
  status?: 'all' | 'needs-attention' | 'ready'
  sort?: 'last-edited' | 'grade' | 'status'
}

function isAbortError(error: unknown) {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'name' in error &&
      (error as { name?: unknown }).name === 'AbortError',
  )
}

const questionSchema: JsonSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', minLength: 1, maxLength: 120 },
    type: {
      type: 'string',
      enum: ['multiple-choice', 'short-answer', 'extended-response'],
    },
    prompt: { type: 'string', minLength: 1, maxLength: 900 },
    options: { type: 'array', items: { type: 'string', maxLength: 220 }, maxItems: 6 },
    standardIds: { type: 'array', items: { type: 'string', maxLength: 80 }, maxItems: 8 },
  },
  required: ['id', 'type', 'prompt', 'standardIds'],
  additionalProperties: false,
}

const worksheetInputSchema: JsonSchema = {
  oneOf: [
    {
      type: 'string',
      const: 'current',
      description: 'Use the worksheet currently visible on the Sheshat board.',
    },
    {
      type: 'object',
      properties: {
        title: { type: 'string' },
        subtitle: { type: 'string' },
        questions: { type: 'array', items: questionSchema, maxItems: 100 },
        updatedAt: { type: 'string' },
      },
      required: ['questions'],
      additionalProperties: false,
    },
  ],
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Expected an object input.')
  }
  return value as Record<string, unknown>
}

function asNonEmptyString(value: unknown, field: string) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${field} must be a non-empty string.`)
  }
  return value.trim()
}

function asBoundedString(value: unknown, field: string, maximum: number) {
  const result = asNonEmptyString(value, field)
  if (result.length > maximum) throw new Error(`${field} must be ${maximum} characters or fewer.`)
  return result
}

function asStandardList(value: unknown, field = 'standards') {
  if (!Array.isArray(value) || value.length < 1 || value.length > 12) {
    throw new Error(`${field} must contain between 1 and 12 identifiers.`)
  }
  return Array.from(new Set(value.map((item, index) =>
    asBoundedString(item, `${field}[${index}]`, 80),
  )))
}

function asOptionalStandardList(value: unknown, field = 'standards') {
  if (!Array.isArray(value) || value.length > 12) {
    throw new Error(`${field} must contain at most 12 identifiers.`)
  }
  return Array.from(new Set(value.map((item, index) =>
    asBoundedString(item, `${field}[${index}]`, 80),
  )))
}

function navigate(path: string) {
  if (isSplitProductionHost()) {
    const target = path.split(/[?#]/)[0]
    const surface = siteSurface()
    if (target === '/home') {
      if (surface === 'app') {
        window.history.pushState({}, '', path.replace(/^\/home(?=[?#]|$)/, '/'))
        window.dispatchEvent(new PopStateEvent('popstate'))
        return
      }
      window.location.assign(appUrl(path))
      return
    }
    if ((target === '/workspace' || target.startsWith('/workspace/')) && surface !== 'app') {
      window.location.assign(appUrl(path))
      return
    }
    if ((target === '/landing' || target === '/') && surface !== 'landing') {
      window.location.assign(landingUrl('/'))
      return
    }
  }
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

function worksheetStatus(record: ReturnType<typeof workspaceActions.listWorksheets>[number]) {
  const hasDraft = record.workspace.hasDraft && record.workspace.worksheet.questions.length > 0
  if (!hasDraft) return 'needs-attention' as const
  return evaluateConstraints(record.workspace.worksheet, record.workspace.constraints).satisfiedCount === 4
    ? 'ready' as const
    : 'needs-attention' as const
}

function worksheetSummary(record: ReturnType<typeof workspaceActions.listWorksheets>[number]) {
  const checks = evaluateConstraints(record.workspace.worksheet, record.workspace.constraints)
  const hasDraft = record.workspace.hasDraft && record.workspace.worksheet.questions.length > 0
  return {
    id: record.id,
    title: record.workspace.worksheet.title.trim() || record.workspace.profile.topic.trim() || 'Untitled worksheet',
    topic: record.workspace.profile.topic,
    grade: record.workspace.profile.grade,
    subject: record.workspace.profile.subject,
    modifiedAt: record.workspace.modifiedAt,
    status: worksheetStatus(record),
    satisfiedChecks: hasDraft ? checks.satisfiedCount : 0,
    totalChecks: checks.total,
  }
}

function parseQuestion(value: unknown, index: number): Question {
  const record = asRecord(value)
  const type = record.type
  if (!['multiple-choice', 'short-answer', 'extended-response'].includes(String(type))) {
    throw new Error(`worksheet.questions[${index}].type is invalid.`)
  }
  let options: string[] | undefined
  if (record.options !== undefined) {
    if (!Array.isArray(record.options) || record.options.length > 6) {
      throw new Error(`worksheet.questions[${index}].options must contain at most 6 items.`)
    }
    options = record.options.map((item, optionIndex) =>
      asBoundedString(item, `worksheet.questions[${index}].options[${optionIndex}]`, 220),
    )
  }
  let standardIds: string[] = []
  if (record.standardIds !== undefined) {
    if (!Array.isArray(record.standardIds) || record.standardIds.length > 8) {
      throw new Error(`worksheet.questions[${index}].standardIds must contain at most 8 items.`)
    }
    standardIds = record.standardIds.map((item, standardIndex) =>
      asBoundedString(item, `worksheet.questions[${index}].standardIds[${standardIndex}]`, 80),
    )
  }
  return {
    id: asBoundedString(record.id, `worksheet.questions[${index}].id`, 120),
    type: type as Question['type'],
    prompt: asBoundedString(record.prompt, `worksheet.questions[${index}].prompt`, 900),
    ...(options ? { options } : {}),
    standardIds,
  }
}

function resolveWorksheet(value: unknown): Pick<Worksheet, 'questions'> {
  if (value === 'current') return workspaceStore.getSnapshot().worksheet
  const record = asRecord(value)
  if (!Array.isArray(record.questions) || record.questions.length > 100) {
    throw new Error('worksheet.questions must be an array.')
  }
  return { questions: record.questions.map(parseQuestion) }
}

function conciseState() {
  const current = workspaceStore.getSnapshot()
  const checks = currentConstraintSnapshot()
  return {
    questionCount: current.worksheet.questions.length,
    satisfiedChecks: `${checks.satisfiedCount}/${checks.total}`,
    checks: {
      time: checks.time.status,
      readingLevel: checks.reading.status,
      questionMix: checks.mix.status,
      standards: checks.coverage.status,
    },
  }
}

export const toolHandlers = {
  addSourceMaterial(input: unknown) {
    const record = asRecord(input)
    const grade = Number(record.grade)
    const subject = asBoundedString(record.subject, 'subject', 80)
    const topic = asBoundedString(record.topic, 'topic', 120)
    if (Array.isArray(record.files) && record.files.length > 0) {
      const filesToAdd = record.files.map((item) => asRecord(item)).slice(0, 5).map((f) => ({
        name: asBoundedString(f.name ?? 'Classroom file', 'name', 120),
        kind: (f.kind === 'image' ? 'image' : 'text') as 'image' | 'text',
        content: asBoundedString(f.content ?? '', 'content', 14_000_000),
      }))
      const source = workspaceActions.addSourceFiles(
        filesToAdd,
        grade,
        subject,
        topic,
        'agent',
      )
      return {
        source: {
          kind: source.kind,
          grade: source.grade,
          subject: source.subject,
          topic: source.topic,
          fileCount: source.files?.length ?? 1,
        },
        visibleState: conciseState(),
      }
    }
    const imageOrText = asBoundedString(record.image_or_text, 'image_or_text', 14_000_000)
    const extractedText = record.extracted_text === undefined
      ? undefined
      : asBoundedString(record.extracted_text, 'extracted_text', 12_000)
    const source = workspaceActions.addSourceMaterial(
      imageOrText,
      grade,
      subject,
      topic,
      'Added by classroom agent',
      'agent',
      extractedText,
    )
    return {
      source: {
        kind: source.kind,
        grade: source.grade,
        subject: source.subject,
        topic: source.topic,
        fileCount: source.files?.length ?? 1,
      },
      visibleState: conciseState(),
    }
  },

  readWorkspaceState() {
    const current = workspaceStore.getSnapshot()
    const checks = currentConstraintSnapshot()
    const sourceAnalysis = current.source
      ? analyzeSourceMaterial(current.source)
      : null
    return {
      source: current.source
        ? {
            kind: current.source.kind,
            name: current.source.name,
            grade: current.source.grade,
            subject: current.source.subject,
            topic: current.source.topic,
            fileCount: current.source.files?.length ?? 1,
            files: current.source.files?.map((f) => ({ id: f.id, name: f.name, kind: f.kind })) ?? [],
            grounding: sourceAnalysis
              ? sourceGroundingLabel(sourceAnalysis)
              : null,
            sourceText:
              current.source.kind === 'text'
                ? current.source.content
                : current.source.extractedText ?? null,
          }
        : null,
      constraints: current.constraints,
      profile: current.profile,
      worksheet: current.worksheet,
      checks,
      hasDraft: current.hasDraft,
    }
  },

  async generateDraft(input: unknown) {
    const record = asRecord(input)
    const rawConstraints = asRecord(record.constraints)
    const questionMix = asRecord(rawConstraints.question_mix)
    const constraints: Partial<WorksheetConstraints> = {
      timeLimit: Number(rawConstraints.time_limit),
      readingLevel: Number(rawConstraints.reading_level),
      questionMix: {
        'multiple-choice': Number(questionMix['multiple-choice']),
        'short-answer': Number(questionMix['short-answer']),
        'extended-response': Number(questionMix['extended-response']),
      },
      standards: asStandardList(rawConstraints.standards),
    }
    if (!Number.isFinite(constraints.timeLimit) || constraints.timeLimit! < 5 || constraints.timeLimit! > 45) {
      throw new Error('time_limit must be between 5 and 45.')
    }
    if (!Number.isFinite(constraints.readingLevel) || constraints.readingLevel! < 1 || constraints.readingLevel! > 12) {
      throw new Error('reading_level must be between 1 and 12.')
    }
    const mixValues = Object.values(constraints.questionMix!)
    if (
      mixValues.some((value) => !Number.isFinite(value) || value < 0 || value > 1) ||
      Math.abs(mixValues.reduce((sum, value) => sum + value, 0) - 1) > 0.02
    ) {
      throw new Error('question_mix values must be ratios from 0 to 1 that add up to 1.')
    }
    const worksheet = await workspaceActions.generateDraft(constraints, 'agent', 14_000)
    return {
      worksheet: { title: worksheet.title, questionCount: worksheet.questions.length },
      visibleState: conciseState(),
    }
  },

  editQuestion(input: unknown) {
    const record = asRecord(input)
    const id = asBoundedString(record.id, 'id', 120)
    const rawChanges = asRecord(record.changes)
    const allowedChangeKeys = ['prompt', 'type', 'options', 'standardIds']
    if (!Object.keys(rawChanges).length || Object.keys(rawChanges).some((key) => !allowedChangeKeys.includes(key))) {
      throw new Error('changes must contain only prompt, type, options, or standardIds.')
    }
    if (rawChanges.prompt !== undefined && typeof rawChanges.prompt !== 'string') throw new Error('changes.prompt must be a string.')
    if (rawChanges.type !== undefined && !['multiple-choice', 'short-answer', 'extended-response'].includes(String(rawChanges.type))) throw new Error('changes.type is invalid.')
    if (rawChanges.options !== undefined && (!Array.isArray(rawChanges.options) || rawChanges.options.length > 6)) throw new Error('changes.options must contain at most 6 strings.')
    if (rawChanges.standardIds !== undefined && (!Array.isArray(rawChanges.standardIds) || rawChanges.standardIds.length > 8)) throw new Error('changes.standardIds must contain at most 8 strings.')
    const changes = rawChanges as Partial<Pick<Question, 'prompt' | 'type' | 'options' | 'standardIds'>>
    const question = workspaceActions.editQuestion(id, changes, 'agent', true)
    return { question, visibleState: conciseState() }
  },

  async swapQuestion(input: unknown) {
    const record = asRecord(input)
    const id = asBoundedString(record.id, 'id', 120)
    const reason = asBoundedString(record.reason, 'reason', 400)
    const question = await workspaceActions.swapQuestion(id, reason, 'agent', 14_000)
    return { question, visibleState: conciseState() }
  },

  checkTime(input: unknown) {
    const record = asRecord(input)
    const worksheet = resolveWorksheet(record.worksheet)
    const current = workspaceStore.getSnapshot()
    const result = evaluateConstraints(worksheet, current.constraints).time
    return { ...result, unit: 'minutes' }
  },

  checkReading(input: unknown) {
    const record = asRecord(input)
    const worksheet = resolveWorksheet(record.worksheet)
    const current = workspaceStore.getSnapshot()
    const raw = checkReadingLevel(worksheet)
    const result = evaluateConstraints(worksheet, current.constraints).reading
    return {
      ...result,
      heuristic: {
        averageSentenceLength: raw.averageSentenceLength,
        longWordRatio: raw.longWordRatio,
      },
    }
  },

  checkMix(input: unknown) {
    const record = asRecord(input)
    const worksheet = resolveWorksheet(record.worksheet)
    const target = workspaceStore.getSnapshot().constraints.questionMix
    return checkQuestionMix(worksheet, target)
  },

  checkCoverage(input: unknown) {
    const record = asRecord(input)
    const worksheet = resolveWorksheet(record.worksheet)
    return checkStandardCoverage(worksheet, asStandardList(record.standards))
  },

  listWorksheets(input: unknown) {
    const record = asRecord(input)
    const query = typeof record.search === 'string' ? record.search.trim().toLocaleLowerCase() : ''
    const grade = record.grade === undefined || record.grade === 'all' ? null : Number(record.grade)
    const subject = typeof record.subject === 'string' && record.subject !== 'all' ? record.subject.trim() : ''
    const status = record.status === 'ready' || record.status === 'needs-attention' ? record.status : null
    const sort = ['last-edited', 'grade', 'status'].includes(String(record.sort)) ? String(record.sort) : 'last-edited'
    if (grade !== null && (!Number.isInteger(grade) || grade < 1 || grade > 12)) throw new Error('grade must be "all" or a whole number from 1 to 12.')
    const all = workspaceActions.listWorksheets().map(worksheetSummary)
    const worksheets = all
      .filter((worksheet) => {
        const matchesSearch = !query || `${worksheet.title} ${worksheet.topic}`.toLocaleLowerCase().includes(query)
        return matchesSearch &&
          (grade === null || worksheet.grade === grade) &&
          (!subject || worksheet.subject === subject) &&
          (!status || worksheet.status === status)
      })
      .sort((left, right) => {
        if (sort === 'grade' && left.grade !== right.grade) return left.grade - right.grade
        if (sort === 'status' && left.status !== right.status) return left.status === 'needs-attention' ? -1 : 1
        return new Date(right.modifiedAt).getTime() - new Date(left.modifiedAt).getTime()
      })
    return {
      counts: {
        total: all.length,
        needsAttention: all.filter((item) => item.status === 'needs-attention').length,
        ready: all.filter((item) => item.status === 'ready').length,
        matching: worksheets.length,
      },
      worksheets,
    }
  },

  setDashboardView(input: unknown) {
    const record = asRecord(input)
    const detail: DashboardViewDetail = {}
    if (record.search !== undefined) {
      if (typeof record.search !== 'string' || record.search.length > 120) throw new Error('search must be 120 characters or fewer.')
      detail.search = record.search
    }
    if (record.grade !== undefined) {
      if (record.grade !== 'all' && (!Number.isInteger(Number(record.grade)) || Number(record.grade) < 1 || Number(record.grade) > 12)) throw new Error('grade must be "all" or a whole number from 1 to 12.')
      detail.grade = record.grade === 'all' ? 'all' : Number(record.grade)
    }
    if (record.subject !== undefined) detail.subject = asBoundedString(record.subject, 'subject', 80)
    if (record.status !== undefined) {
      if (!['all', 'needs-attention', 'ready'].includes(String(record.status))) throw new Error('status is invalid.')
      detail.status = record.status as DashboardViewDetail['status']
    }
    if (record.sort !== undefined) {
      if (!['last-edited', 'grade', 'status'].includes(String(record.sort))) throw new Error('sort is invalid.')
      detail.sort = record.sort as DashboardViewDetail['sort']
    }
    if (!Object.keys(detail).length) throw new Error('Provide at least one dashboard view change.')
    window.dispatchEvent(new CustomEvent<DashboardViewDetail>(DASHBOARD_VIEW_EVENT, { detail }))
    return { applied: detail, visibleWorksheetCount: toolHandlers.listWorksheets({
      search: detail.search ?? '',
      grade: detail.grade ?? 'all',
      subject: detail.subject ?? 'all',
      status: detail.status ?? 'all',
      sort: detail.sort ?? 'last-edited',
    }).counts.matching }
  },

  createWorksheet(input: unknown) {
    const record = asRecord(input)
    const id = workspaceActions.createWorksheet()
    if (record.grade !== undefined || record.subject !== undefined || record.topic !== undefined) {
      workspaceActions.updateProfile({
        ...(record.grade !== undefined ? { grade: Number(record.grade) } : {}),
        ...(record.subject !== undefined ? { subject: String(record.subject) } : {}),
        ...(record.topic !== undefined ? { topic: String(record.topic) } : {}),
      })
    }
    navigate(`/workspace/${id}`)
    return { id, profile: workspaceStore.getSnapshot().profile, page: `/workspace/${id}` }
  },

  async openWorksheet(input: unknown) {
    const record = asRecord(input)
    const id = asBoundedString(record.id, 'id', 64)
    if (!workspaceActions.listWorksheets().some((worksheet) => worksheet.id === id)) throw new Error(`Worksheet ${id} was not found.`)
    await workspaceActions.openWorksheet(id)
    navigate(`/workspace/${id}`)
    return { id, title: workspaceStore.getSnapshot().worksheet.title, page: `/workspace/${id}` }
  },

  goToDashboard() {
    navigate('/home')
    return { page: '/home', target: 'dashboard' }
  },

  openLandingPage() {
    navigate('/landing')
    return { page: '/landing', target: 'landing' }
  },

  async navigateSite(input: unknown) {
    const record = asRecord(input)
    const target = String(record.target || '').toLowerCase().trim()
    if (['landing', 'home-landing', '/landing', '/'].includes(target)) {
      navigate('/landing')
      return { page: '/landing', target: 'landing' }
    }
    if (['dashboard', 'home', '/home'].includes(target)) {
      navigate('/home')
      return { page: '/home', target: 'dashboard' }
    }
    if (['workspace', 'editor', 'worksheet'].includes(target)) {
      let id = typeof record.worksheet_id === 'string' && record.worksheet_id.trim()
        ? record.worksheet_id.trim()
        : typeof record.id === 'string' && record.id.trim()
          ? record.id.trim()
          : workspaceStore.getActiveWorksheetId()
      if (!id) {
        id = workspaceActions.createWorksheet()
      } else {
        await workspaceActions.openWorksheet(id)
      }
      navigate(`/workspace/${id}`)
      return { page: `/workspace/${id}`, target: 'workspace', worksheetId: id }
    }
    throw new Error('target must be "landing", "dashboard", or "workspace".')
  },

  updateClassProfile(input: unknown) {
    const record = asRecord(input)
    const changes: { grade?: number; subject?: string; topic?: string } = {}
    if (record.grade !== undefined) changes.grade = Number(record.grade)
    if (record.subject !== undefined) changes.subject = String(record.subject)
    if (record.topic !== undefined) changes.topic = String(record.topic)
    if (!Object.keys(changes).length) throw new Error('Provide grade, subject, or topic.')
    return { profile: workspaceActions.updateProfile(changes), visibleState: conciseState() }
  },

  updateConstraints(input: unknown) {
    const record = asRecord(input)
    const changes: Partial<WorksheetConstraints> = {}
    if (record.time_limit !== undefined) changes.timeLimit = Number(record.time_limit)
    if (record.reading_level !== undefined) changes.readingLevel = Number(record.reading_level)
    if (record.question_mix !== undefined) {
      const mix = asRecord(record.question_mix)
      changes.questionMix = {
        'multiple-choice': Number(mix['multiple-choice']),
        'short-answer': Number(mix['short-answer']),
        'extended-response': Number(mix['extended-response']),
      }
    }
    if (record.standards !== undefined) changes.standards = asOptionalStandardList(record.standards)
    if (!Object.keys(changes).length) throw new Error('Provide at least one constraint change.')
    workspaceActions.setConstraints(changes)
    return { constraints: workspaceStore.getSnapshot().constraints, visibleState: conciseState() }
  },

  setWorksheetTitle(input: unknown) {
    const record = asRecord(input)
    const title = asBoundedString(record.title, 'title', 100)
    workspaceActions.setWorksheetTitle(title)
    return { title: workspaceStore.getSnapshot().worksheet.title }
  },

  addQuestion(input: unknown) {
    const record = asRecord(input)
    const type = record.type
    if (!['multiple-choice', 'short-answer', 'extended-response'].includes(String(type))) throw new Error('type is invalid.')
    const question = workspaceActions.addQuestion(type as Question['type'], 'agent')
    return { question, visibleState: conciseState() }
  },

  deleteQuestion(input: unknown) {
    const record = asRecord(input)
    const id = asBoundedString(record.id, 'id', 120)
    workspaceActions.deleteQuestion(id, 'agent')
    return { deletedQuestionId: id, visibleState: conciseState() }
  },

  moveQuestion(input: unknown) {
    const record = asRecord(input)
    const id = asBoundedString(record.id, 'id', 120)
    const toIndex = Number(record.to_index)
    if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex > 99) throw new Error('to_index must be a zero-based whole number from 0 to 99.')
    workspaceActions.moveQuestion(id, toIndex, 'agent')
    return { movedQuestionId: id, toIndex, questionOrder: workspaceStore.getSnapshot().worksheet.questions.map((question) => question.id) }
  },

  updateSourceTranscript(input: unknown) {
    const record = asRecord(input)
    const transcript = asBoundedString(record.transcript, 'transcript', 12_000)
    return { source: workspaceActions.updateSourceTranscript(transcript), visibleState: conciseState() }
  },

  clearWorkspace() {
    workspaceActions.removeSource()
    return { cleared: true, visibleState: conciseState() }
  },

  async applyRevisionInstruction(input: unknown) {
    const record = asRecord(input)
    const instruction = asBoundedString(record.instruction, 'instruction', 400)
    const result = await runAgentInstruction(instruction)
    return { result, agentMessage: workspaceStore.getSnapshot().lastAgentMessage, visibleState: conciseState() }
  },

  printWorksheet() {
    const current = workspaceStore.getSnapshot()
    if (!current.hasDraft || !current.worksheet.questions.length) throw new Error('Generate a draft before printing the worksheet.')
    window.print()
    return { printDialogOpened: true, title: current.worksheet.title }
  },
}

const navigateSiteTool: WebMcpTool = {
  name: 'navigate_site',
  title: 'Navigate to any page in Sheshat',
  description: 'Navigate the visible app to any destination: "landing", "dashboard", or "workspace" (with optional worksheet_id).',
  inputSchema: {
    type: 'object',
    properties: {
      target: {
        type: 'string',
        enum: ['landing', 'dashboard', 'workspace'],
        description: 'Destination page to navigate to.',
      },
      worksheet_id: {
        type: 'string',
        description: 'Specific worksheet ID when navigating to a workspace.',
      },
    },
    required: ['target'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: false, untrustedContentHint: false },
  execute: toolHandlers.navigateSite,
}

const openLandingPageTool: WebMcpTool = {
  name: 'open_landing_page',
  title: 'Open landing page',
  description: 'Navigate the visible app to the landing page.',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: false, untrustedContentHint: false },
  execute: toolHandlers.openLandingPage,
}

const goToDashboardTool: WebMcpTool = {
  name: 'go_to_dashboard',
  title: 'Go to worksheet dashboard',
  description: 'Navigate the visible Sheshat app back to the saved worksheet dashboard.',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: false, untrustedContentHint: false },
  execute: toolHandlers.goToDashboard,
}

const dashboardTools: WebMcpTool[] = [
  navigateSiteTool,
  openLandingPageTool,
  {
    name: 'list_worksheets',
    title: 'List saved worksheets',
    description: 'Read the real saved worksheet list with optional title/topic search, grade, subject, status, and sort criteria. Returns live fit-check counts and stable worksheet IDs.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', maxLength: 120 },
        grade: { oneOf: [{ type: 'string', const: 'all' }, { type: 'integer', minimum: 1, maximum: 12 }] },
        subject: { type: 'string', maxLength: 80 },
        status: { type: 'string', enum: ['all', 'needs-attention', 'ready'] },
        sort: { type: 'string', enum: ['last-edited', 'grade', 'status'] },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: toolHandlers.listWorksheets,
  },
  {
    name: 'set_dashboard_view',
    title: 'Set dashboard search and filters',
    description: 'Update the visible dashboard search, grade, subject, status, or sort controls so the teacher and agent see the same filtered worksheet list.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', maxLength: 120 },
        grade: { oneOf: [{ type: 'string', const: 'all' }, { type: 'integer', minimum: 1, maximum: 12 }] },
        subject: { type: 'string', minLength: 1, maxLength: 80, description: 'Use "all" to clear the subject filter.' },
        status: { type: 'string', enum: ['all', 'needs-attention', 'ready'] },
        sort: { type: 'string', enum: ['last-edited', 'grade', 'status'] },
      },
      minProperties: 1,
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.setDashboardView,
  },
  {
    name: 'create_worksheet',
    title: 'Create and open worksheet',
    description: 'Create a new persisted worksheet, optionally set its class profile, and navigate the visible app directly into that worksheet editor.',
    inputSchema: {
      type: 'object',
      properties: {
        grade: { type: 'integer', minimum: 1, maximum: 12 },
        subject: { type: 'string', maxLength: 80 },
        topic: { type: 'string', maxLength: 120 },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.createWorksheet,
  },
  {
    name: 'open_worksheet',
    title: 'Open saved worksheet',
    description: 'Open one saved worksheet by its stable ID and navigate the visible app to its editor. Use list_worksheets first to obtain an ID.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', minLength: 20, maxLength: 64 } },
      required: ['id'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.openWorksheet,
  },
]

const landingTools: WebMcpTool[] = [
  navigateSiteTool,
  goToDashboardTool,
  openLandingPageTool,
  {
    name: 'create_worksheet',
    title: 'Create and open worksheet',
    description: 'Create a new persisted worksheet, optionally set its class profile, and navigate the visible app directly into that worksheet editor.',
    inputSchema: {
      type: 'object',
      properties: {
        grade: { type: 'integer', minimum: 1, maximum: 12 },
        subject: { type: 'string', maxLength: 80 },
        topic: { type: 'string', maxLength: 120 },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.createWorksheet,
  },
  {
    name: 'open_worksheet',
    title: 'Open saved worksheet',
    description: 'Open one saved worksheet by its stable ID and navigate the visible app to its editor. Use list_worksheets first to obtain an ID.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', minLength: 20, maxLength: 64 } },
      required: ['id'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.openWorksheet,
  },
  {
    name: 'list_worksheets',
    title: 'List saved worksheets',
    description: 'Read the real saved worksheet list with optional title/topic search, grade, subject, status, and sort criteria.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', maxLength: 120 },
        grade: { oneOf: [{ type: 'string', const: 'all' }, { type: 'integer', minimum: 1, maximum: 12 }] },
        subject: { type: 'string', maxLength: 80 },
        status: { type: 'string', enum: ['all', 'needs-attention', 'ready'] },
        sort: { type: 'string', enum: ['last-edited', 'grade', 'status'] },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: toolHandlers.listWorksheets,
  },
]

const workspaceTools: WebMcpTool[] = [
  {
    name: 'add_source_material',
    title: 'Add source material',
    description:
      'Stage an inline PNG, JPEG, or WebP data URL, or pasted classroom text, for a configurable grade, subject, and topic. Remote image URLs are rejected. This updates the same persisted workspace visible to the teacher but does not generate questions.',
    inputSchema: {
      type: 'object',
      properties: {
        image_or_text: {
          type: 'string',
          maxLength: 14000000,
          description: 'Inline PNG, JPEG, or WebP data URL, or source text to use. Remote URLs are not accepted.',
        },
        grade: { type: 'integer', minimum: 1, maximum: 12 },
        subject: { type: 'string', minLength: 1, maxLength: 80 },
        topic: { type: 'string', minLength: 1, maxLength: 120 },
        extracted_text: {
          type: 'string',
          maxLength: 12000,
          description:
            'Optional transcription when image_or_text is an image. Supplying it grounds draft examples without requiring OCR.',
        },
      },
      required: ['image_or_text', 'grade', 'subject', 'topic'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: true },
    execute: toolHandlers.addSourceMaterial,
  },
  {
    name: 'generate_draft',
    title: 'Generate worksheet draft',
    description:
      'Create and display a source-grounded worksheet using explicit time, reading, mix, and standards constraints. For an uploaded image source, the configured vision model reads the image directly and extracts visible content before generating.',
    inputSchema: {
      type: 'object',
      properties: {
        constraints: {
          type: 'object',
          properties: {
            time_limit: { type: 'number', minimum: 5, maximum: 45 },
            reading_level: { type: 'number', minimum: 1, maximum: 12 },
            question_mix: {
              type: 'object',
              properties: {
                'multiple-choice': { type: 'number', minimum: 0, maximum: 1 },
                'short-answer': { type: 'number', minimum: 0, maximum: 1 },
                'extended-response': { type: 'number', minimum: 0, maximum: 1 },
              },
              required: ['multiple-choice', 'short-answer', 'extended-response'],
              additionalProperties: false,
            },
            standards: { type: 'array', items: { type: 'string', maxLength: 80 }, minItems: 1, maxItems: 12 },
          },
          required: ['time_limit', 'reading_level', 'question_mix', 'standards'],
          additionalProperties: false,
        },
      },
      required: ['constraints'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: true },
    execute: toolHandlers.generateDraft,
  },
  {
    name: 'edit_question',
    title: 'Edit a worksheet question',
    description:
      'Update one visible worksheet question by stable id. Use for wording, question type, answer options, or standards alignment.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 120 },
        changes: {
          type: 'object',
          properties: {
            prompt: { type: 'string', maxLength: 900 },
            type: {
              type: 'string',
              enum: ['multiple-choice', 'short-answer', 'extended-response'],
            },
            options: { type: 'array', items: { type: 'string', maxLength: 220 }, maxItems: 6 },
            standardIds: { type: 'array', items: { type: 'string', maxLength: 80 }, maxItems: 8 },
          },
          additionalProperties: false,
        },
      },
      required: ['id', 'changes'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: true },
    execute: toolHandlers.editQuestion,
  },
  {
    name: 'swap_question',
    title: 'Swap a worksheet question',
    description:
      'Replace one visible question while preserving its position and question type. The reason names the concept and revision the teacher wants.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 120 },
        reason: { type: 'string', minLength: 1, maxLength: 400 },
      },
      required: ['id', 'reason'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: true },
    execute: toolHandlers.swapQuestion,
  },
  {
    name: 'read_workspace_state',
    title: 'Read current Sheshat workspace',
    description:
      'Read the complete visible Sheshat state before deciding what to change: source metadata, constraints, stable question IDs and content, plus all four live check results.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: toolHandlers.readWorkspaceState,
  },
  {
    name: 'check_time_estimate',
    title: 'Check completion time',
    description:
      'Estimate completion minutes from question types and reading word count. Pass "current" to inspect the live board or provide a worksheet object.',
    inputSchema: {
      type: 'object',
      properties: { worksheet: worksheetInputSchema },
      required: ['worksheet'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: toolHandlers.checkTime,
  },
  {
    name: 'check_reading_level',
    title: 'Check reading level',
    description:
      'Estimate the worksheet reading grade using sentence length and long-word frequency. Pass "current" to inspect the live board or provide a worksheet object.',
    inputSchema: {
      type: 'object',
      properties: { worksheet: worksheetInputSchema },
      required: ['worksheet'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: toolHandlers.checkReading,
  },
  {
    name: 'check_question_mix',
    title: 'Check question balance',
    description:
      'Tally multiple-choice, short-answer, and extended-response items against the live target ratio. Pass "current" to inspect the visible worksheet.',
    inputSchema: {
      type: 'object',
      properties: { worksheet: worksheetInputSchema },
      required: ['worksheet'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: toolHandlers.checkMix,
  },
  {
    name: 'check_standard_coverage',
    title: 'Check standards coverage',
    description:
      'Return which requested standards are hit or missing based on the standard tags attached to visible questions.',
    inputSchema: {
      type: 'object',
      properties: {
        worksheet: worksheetInputSchema,
        standards: { type: 'array', items: { type: 'string', maxLength: 80 }, minItems: 1, maxItems: 12 },
      },
      required: ['worksheet', 'standards'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: toolHandlers.checkCoverage,
  },
  navigateSiteTool,
  openLandingPageTool,
  {
    name: 'go_to_dashboard',
    title: 'Go to worksheet dashboard',
    description: 'Navigate the visible Sheshat app from the current worksheet back to the saved worksheet dashboard.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.goToDashboard,
  },
  {
    name: 'update_class_profile',
    title: 'Update grade, subject, or topic',
    description: 'Update the visible class profile. This clears an existing draft because the worksheet must be regenerated for the new grade, subject, or topic.',
    inputSchema: {
      type: 'object',
      properties: {
        grade: { type: 'integer', minimum: 1, maximum: 12 },
        subject: { type: 'string', maxLength: 80 },
        topic: { type: 'string', maxLength: 120 },
      },
      minProperties: 1,
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.updateClassProfile,
  },
  {
    name: 'update_constraints',
    title: 'Update worksheet constraints',
    description: 'Update one or more visible worksheet targets: completion time, reading level, question mix, or required standards. All four checks rerun immediately.',
    inputSchema: {
      type: 'object',
      properties: {
        time_limit: { type: 'number', minimum: 5, maximum: 45 },
        reading_level: { type: 'number', minimum: 1, maximum: 12 },
        question_mix: {
          type: 'object',
          properties: {
            'multiple-choice': { type: 'number', minimum: 0, maximum: 1 },
            'short-answer': { type: 'number', minimum: 0, maximum: 1 },
            'extended-response': { type: 'number', minimum: 0, maximum: 1 },
          },
          required: ['multiple-choice', 'short-answer', 'extended-response'],
          additionalProperties: false,
        },
        standards: { type: 'array', items: { type: 'string', maxLength: 80 }, maxItems: 12 },
      },
      minProperties: 1,
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.updateConstraints,
  },
  {
    name: 'set_worksheet_title',
    title: 'Set worksheet title',
    description: 'Set the title shown on the shared worksheet board and persisted dashboard card.',
    inputSchema: {
      type: 'object',
      properties: { title: { type: 'string', minLength: 1, maxLength: 100 } },
      required: ['title'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.setWorksheetTitle,
  },
  {
    name: 'add_question',
    title: 'Add worksheet question',
    description: 'Add a new visible question of the requested response type, grounded in the current topic, then rerun the live checks.',
    inputSchema: {
      type: 'object',
      properties: { type: { type: 'string', enum: ['multiple-choice', 'short-answer', 'extended-response'] } },
      required: ['type'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.addQuestion,
  },
  {
    name: 'delete_question',
    title: 'Delete worksheet question',
    description: 'Permanently remove one visible worksheet question by stable ID and rerun all four checks.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', minLength: 1, maxLength: 120 } },
      required: ['id'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.deleteQuestion,
  },
  {
    name: 'move_question',
    title: 'Reorder worksheet question',
    description: 'Move one visible question by stable ID to a zero-based destination index and return the resulting stable-ID order.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 120 },
        to_index: { type: 'integer', minimum: 0, maximum: 99 },
      },
      required: ['id', 'to_index'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.moveQuestion,
  },
  {
    name: 'update_source_transcript',
    title: 'Update image source transcript',
    description: 'Update the visible transcript attached to the current uploaded image source so later generation uses the corrected classroom content.',
    inputSchema: {
      type: 'object',
      properties: { transcript: { type: 'string', minLength: 1, maxLength: 12000 } },
      required: ['transcript'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: true },
    execute: toolHandlers.updateSourceTranscript,
  },
  {
    name: 'apply_revision_instruction',
    title: 'Apply natural-language revision',
    description: 'Run the same revision path used by the visible agent console, updating the shared worksheet and rerunning all four checks.',
    inputSchema: {
      type: 'object',
      properties: { instruction: { type: 'string', minLength: 1, maxLength: 400 } },
      required: ['instruction'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: true },
    execute: toolHandlers.applyRevisionInstruction,
  },
  {
    name: 'clear_workspace',
    title: 'Clear current workspace',
    description: 'Permanently clear the current worksheet source, profile details, draft questions, constraints, and activity while keeping the worksheet ID.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.clearWorkspace,
  },
  {
    name: 'print_worksheet',
    title: 'Print worksheet',
    description: 'Open the browser print dialog for the current generated worksheet. Fails when no draft exists.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: toolHandlers.printWorksheet,
  },
]

function registerTools(
  availableTools: WebMcpTool[],
  onStatus?: (status: ToolStatus) => void,
) {
  const context = typeof document === 'undefined'
    ? undefined
    : (document.modelContext ?? (typeof navigator !== 'undefined' ? navigator.modelContext : undefined))
  if (!context?.registerTool) {
    onStatus?.({
      state: 'unsupported',
      count: 0,
      message: 'WebMCP tools become available in a supported in-app browser.',
    })
    return () => undefined
  }

  const lifecycle = new AbortController()
  onStatus?.({ state: 'checking', count: 0, message: 'Registering tools…' })
  let registered = 0

  for (const tool of availableTools) {
    try {
      void Promise.resolve(
        context.registerTool(tool, { signal: lifecycle.signal }),
      )
        .then(() => {
          registered += 1
          if (registered === availableTools.length) {
            onStatus?.({
              state: 'ready',
              count: availableTools.length,
              message: `${availableTools.length} WebMCP tools connected`,
            })
          }
        })
        .catch((error: unknown) => {
          if (isAbortError(error)) return
          console.error(`Failed to register ${tool.name}`, error)
          onStatus?.({
            state: 'error',
            count: registered,
            message: `${registered}/${availableTools.length} WebMCP tools connected`,
          })
        })
    } catch (error) {
      if (isAbortError(error)) continue
      console.error(`Failed to register ${tool.name}`, error)
      onStatus?.({
        state: 'error',
        count: registered,
        message: `${registered}/${availableTools.length} WebMCP tools connected`,
      })
    }
  }

  return () => lifecycle.abort()
}

export function registerClassworkTools(onStatus?: (status: ToolStatus) => void) {
  return registerTools(workspaceTools, onStatus)
}

export function registerDashboardTools(onStatus?: (status: ToolStatus) => void) {
  return registerTools(dashboardTools, onStatus)
}

export function registerLandingTools(onStatus?: (status: ToolStatus) => void) {
  return registerTools(landingTools, onStatus)
}

export { checkTimeEstimate }

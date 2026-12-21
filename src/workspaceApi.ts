import {
  deleteWorkspaceFromCloud,
  listWorkspacesFromCloud,
  loadWorkspaceFromCloud,
  saveWorkspaceToCloud,
} from './classroomCloud'
import type {
  ClassProfile,
  SourceMaterial,
  Worksheet,
  WorksheetConstraints,
  WorkspaceState,
} from './worksheet'

const WORKSPACE_ID_KEY = 'classwork.workspace.id'
const WORKSPACE_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
let inMemoryWorkspaceId = ''

export function workspaceId() {
  try {
    const existing = window.localStorage.getItem(WORKSPACE_ID_KEY)
    if (existing && WORKSPACE_ID_PATTERN.test(existing)) return existing
    const created = crypto.randomUUID()
    window.localStorage.setItem(WORKSPACE_ID_KEY, created)
    return created
  } catch {
    if (!inMemoryWorkspaceId) inMemoryWorkspaceId = crypto.randomUUID()
    return inMemoryWorkspaceId
  }
}

export function createWorkspaceId() {
  return crypto.randomUUID()
}

async function request(path: string, init?: RequestInit, timeoutMs = 15_000) {
  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      signal: init?.signal ?? AbortSignal.timeout(timeoutMs),
      headers: {
        ...(init?.body ? { 'content-type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
  } catch {
    const error = new Error('The local Sheshat API is unavailable.') as Error & {
      code?: string
    }
    error.code = 'API_UNAVAILABLE'
    throw error
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => ({})) as {
      code?: string
      error?: string
    }
    const error = new Error(payload.error || `Workspace API returned ${response.status}.`) as Error & {
      code?: string
    }
    error.code = payload.code
    throw error
  }
  return response
}

export interface ModelGenerationResult {
  worksheet: Worksheet
  mode: 'gemini'
  model: string
  sourceEvidence: string[]
  sourceMode: 'image-vision' | 'source-text'
}

export async function generateWorksheetFromModel(input: {
  profile: ClassProfile
  source: SourceMaterial
  constraints: WorksheetConstraints
}, modelTimeoutMs?: number) {
  const fileCount = input.source.files?.length ?? 1
  const isImage = input.source.kind === 'image' || Boolean(input.source.files?.some((f) => f.kind === 'image'))
  const requestTimeoutMs = modelTimeoutMs ?? (isImage ? Math.min(120_000, 60_000 + fileCount * 12_000) : 60_000)
  const response = await request('/api/generate', {
    method: 'POST',
    body: JSON.stringify({ ...input, modelTimeoutMs }),
  }, requestTimeoutMs + 10_000)
  const payload = await response.json() as Partial<ModelGenerationResult>
  if (
    !payload.worksheet ||
    !Array.isArray(payload.worksheet.questions) ||
    !Array.isArray(payload.sourceEvidence) ||
    typeof payload.model !== 'string'
  ) {
    const error = new Error('The generation API returned an invalid worksheet payload.') as Error & { code?: string }
    error.code = 'INVALID_API_RESPONSE'
    throw error
  }
  return payload as ModelGenerationResult
}

export async function generateReplacementFromModel(input: {
  profile: ClassProfile
  source: SourceMaterial
  constraints: WorksheetConstraints
  question: WorkspaceState['worksheet']['questions'][number]
  reason: string
}, modelTimeoutMs?: number) {
  const fileCount = input.source.files?.length ?? 1
  const isImage = input.source.kind === 'image' || Boolean(input.source.files?.some((f) => f.kind === 'image'))
  const requestTimeoutMs = modelTimeoutMs ?? (isImage ? Math.min(100_000, 45_000 + fileCount * 10_000) : 45_000)
  const response = await request('/api/swap', {
    method: 'POST',
    body: JSON.stringify({ ...input, modelTimeoutMs }),
  }, requestTimeoutMs + 10_000)
  const payload = await response.json() as Partial<{
    question: WorkspaceState['worksheet']['questions'][number]
    mode: 'gemini'
    model: string
  }>
  if (!payload.question || typeof payload.question !== 'object' || typeof payload.model !== 'string') {
    const error = new Error('The generation API returned an invalid replacement payload.') as Error & { code?: string }
    error.code = 'INVALID_API_RESPONSE'
    throw error
  }
  return payload as {
    question: WorkspaceState['worksheet']['questions'][number]
    mode: 'gemini'
    model: string
  }
}

export async function loadWorkspaceFromDatabase(id = workspaceId()) {
  try {
    const cloudWorkspace = await loadWorkspaceFromCloud(id)
    if (cloudWorkspace) return cloudWorkspace
  } catch (error) {
    console.warn('Classroom cloud load failed.', error)
  }
  try {
    const response = await request(`/api/workspaces/${id}`)
    const payload = await response.json() as { workspace?: WorkspaceState | null }
    return payload.workspace ?? null
  } catch {
    return null
  }
}

export async function saveWorkspaceToDatabase(workspace: WorkspaceState, id = workspaceId()) {
  try {
    if (await saveWorkspaceToCloud(workspace, id)) return true
  } catch (error) {
    console.warn('Classroom cloud save failed.', error)
  }
  try {
    await request(`/api/workspaces/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ workspace }),
    })
    return true
  } catch {
    return false
  }
}

export async function deleteWorkspaceFromDatabase(id = workspaceId()) {
  try {
    if (await deleteWorkspaceFromCloud(id)) return true
  } catch (error) {
    console.warn('Classroom cloud delete failed.', error)
  }
  try {
    await request(`/api/workspaces/${id}`, { method: 'DELETE' })
    return true
  } catch {
    return false
  }
}

export async function listWorkspacesFromDatabase() {
  try {
    return await listWorkspacesFromCloud()
  } catch (error) {
    console.warn('Classroom cloud worksheet list failed.', error)
    return []
  }
}

import type { WorkspaceState } from './worksheet'
import {
  SHESHAT_ASSET_BUCKET,
  getSheshatSupabaseClient,
  getSheshatUser,
  getSheshatAuthState,
} from './sheshatCloud'

export interface ClassroomCloudStatus {
  state: 'offline' | 'syncing' | 'online' | 'error'
  detail: string
}

interface AssetInfo {
  token: string
  path: string
  mimeType: string
  byteSize: number
  hash: string
}

const initialStatus: ClassroomCloudStatus = { state: 'offline', detail: '' }
let status = { ...initialStatus }
const listeners = new Set<(next: ClassroomCloudStatus) => void>()
const uploadedAssets = new Map<string, AssetInfo>()

function emitStatus(next: ClassroomCloudStatus) {
  status = next
  listeners.forEach((listener) => listener(status))
}

export function getClassroomCloudStatus() {
  return status
}

export function subscribeClassroomCloudStatus(listener: (next: ClassroomCloudStatus) => void) {
  listeners.add(listener)
  listener(status)
  return () => { listeners.delete(listener) }
}

function clone<T>(value: T): T {
  return value == null ? value : JSON.parse(JSON.stringify(value))
}

function dataUrlParts(dataUrl: string) {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl)
  if (!match || !match[2]) return null
  return { mime: match[1] || 'application/octet-stream', data: match[3] || '' }
}

function isMediaDataUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.startsWith('data:') || value.length <= 80) return false
  const parts = dataUrlParts(value)
  return Boolean(parts && /^(image|video|audio)\//.test(parts.mime))
}

function dataUrlToBlob(dataUrl: string) {
  const parts = dataUrlParts(dataUrl)
  if (!parts) throw new Error('Invalid media data URL')
  const binary = atob(parts.data)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return { blob: new Blob([bytes], { type: parts.mime }), bytes, mime: parts.mime }
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

async function sha256Hex(bytes: Uint8Array) {
  const copy = new Uint8Array(bytes)
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer)
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function extensionFor(mimeType: string) {
  if (mimeType === 'image/jpeg') return 'jpg'
  return (mimeType.split('/')[1] || 'bin').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'bin'
}

async function uploadDataUrl(dataUrl: string, worksheetId: string, userId: string, assets: Record<string, AssetInfo>) {
  const { blob, bytes, mime } = dataUrlToBlob(dataUrl)
  const hash = await sha256Hex(bytes)
  const cacheKey = `${userId}:${worksheetId}:${hash}`
  const existing = uploadedAssets.get(cacheKey)
  if (existing) {
    assets[existing.token] = existing
    return existing.token
  }
  const token = `sheshat-classroom-asset://${hash}`
  const path = `${userId}/classroom/${worksheetId}/${hash}.${extensionFor(mime)}`
  const info: AssetInfo = {
    token,
    path,
    mimeType: mime,
    byteSize: bytes.byteLength,
    hash,
  }
  if (!assets[token]) {
    const supabase = await getSheshatSupabaseClient()
    const { error } = await supabase.storage.from(SHESHAT_ASSET_BUCKET).upload(path, blob, {
      contentType: mime,
      upsert: true,
      cacheControl: '31536000, immutable',
    })
    if (error) throw error
  }
  assets[token] = info
  uploadedAssets.set(cacheKey, info)
  return token
}

async function transformOutbound(value: unknown, worksheetId: string, userId: string, assets: Record<string, AssetInfo>): Promise<unknown> {
  if (isMediaDataUrl(value)) return uploadDataUrl(value, worksheetId, userId, assets)
  if (Array.isArray(value)) {
    await Promise.all(value.map(async (item, index) => {
      value[index] = await transformOutbound(item, worksheetId, userId, assets)
    }))
    return value
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    await Promise.all(Object.keys(record).map(async (key) => {
      record[key] = await transformOutbound(record[key], worksheetId, userId, assets)
    }))
  }
  return value
}

async function transformInbound(value: unknown, replacements: Record<string, string>): Promise<unknown> {
  if (typeof value === 'string' && replacements[value]) return replacements[value]
  if (Array.isArray(value)) {
    await Promise.all(value.map(async (item, index) => {
      value[index] = await transformInbound(item, replacements)
    }))
    return value
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    await Promise.all(Object.keys(record).map(async (key) => {
      record[key] = await transformInbound(record[key], replacements)
    }))
  }
  return value
}

async function prepareDocument(workspace: WorkspaceState, worksheetId: string, userId: string) {
  const documentBody = clone(workspace) as WorkspaceState & { _cloudAssets?: Record<string, AssetInfo>; cloudFormat?: number }
  // Generation/validation errors are transient interface feedback; they are
  // never part of the saved worksheet document.
  documentBody.lastError = ''
  const assets: Record<string, AssetInfo> = {}
  await transformOutbound(documentBody, worksheetId, userId, assets)
  documentBody._cloudAssets = assets
  documentBody.cloudFormat = 1
  return {
    documentBody,
    assetRows: Object.values(assets).map((asset) => ({
      worksheet_id: worksheetId,
      owner_id: userId,
      storage_path: asset.path,
      mime_type: asset.mimeType,
      byte_size: asset.byteSize,
      sha256: asset.hash,
      kind: 'source',
    })),
  }
}

async function hydrateDocument(documentBody: unknown) {
  const copy = clone(documentBody) as {
    _cloudAssets?: Record<string, { path?: string; mimeType?: string; byteSize?: number; hash?: string }>
    cloudFormat?: number
  }
  const assets = copy._cloudAssets || {}
  const replacements: Record<string, string> = {}
  const supabase = await getSheshatSupabaseClient()
  await Promise.all(Object.entries(assets).map(async ([token, asset]) => {
    if (!asset.path) return
    try {
      const { data, error } = await supabase.storage.from(SHESHAT_ASSET_BUCKET).download(asset.path)
      if (error) throw error
      replacements[token] = await blobToDataUrl(data)
    } catch (error) {
      console.warn('Could not hydrate a classroom source asset.', error)
    }
  }))
  const hydrated = await transformInbound(copy, replacements) as Record<string, unknown>
  delete hydrated._cloudAssets
  delete hydrated.cloudFormat
  return hydrated as unknown as WorkspaceState
}

export async function saveWorkspaceToCloud(workspace: WorkspaceState, worksheetId: string, owner: string) {
  const user = await getSheshatUser()
  if (!user || user.id !== owner) {
    emitStatus({ state: 'offline', detail: '' })
    return false
  }
  emitStatus({ state: 'syncing', detail: '' })
  try {
    const supabase = await getSheshatSupabaseClient()
    const prepared = await prepareDocument(workspace, worksheetId, String(user.id))
    if (getSheshatAuthState().userId !== owner) return false
    const { error } = await supabase.rpc('upsert_classroom_worksheet', {
      p_id: worksheetId,
      p_document: prepared.documentBody,
      p_title: workspace.worksheet.title || workspace.profile.topic || 'Untitled worksheet',
      p_grade: workspace.profile.grade,
      p_subject: workspace.profile.subject,
      p_topic: workspace.profile.topic,
    })
    if (error) throw error
    if (prepared.assetRows.length) {
      const assetsResult = await supabase.from('classroom_assets').upsert(prepared.assetRows, { onConflict: 'storage_path' })
      if (assetsResult.error) throw assetsResult.error
    }
    emitStatus({ state: 'online', detail: '' })
    return true
  } catch (error) {
    emitStatus({
      state: 'error',
      detail: error instanceof Error ? error.message : 'Worksheet cloud sync failed.',
    })
    return false
  }
}

export async function loadWorkspaceFromCloud(worksheetId: string) {
  const user = await getSheshatUser()
  if (!user) return null
  const supabase = await getSheshatSupabaseClient()
  const { data, error } = await supabase
    .from('classroom_worksheets')
    .select('document')
    .eq('owner_id', user.id)
    .eq('id', worksheetId)
    .maybeSingle()
  if (error) throw error
  if (!data?.document) return null
  return hydrateDocument(data.document)
}

export async function listWorkspacesFromCloud() {
  const user = await getSheshatUser()
  if (!user) throw new Error('Sign in again to load worksheets.')
  const supabase = await getSheshatSupabaseClient()
  const { data, error } = await supabase
    .from('classroom_worksheets')
    .select('id,document,updated_at')
    .eq('owner_id', user.id)
    .order('updated_at', { ascending: false })
  if (error) throw error
  const rows = data || []
  return Promise.all(rows.map(async (row: { id: string; document: unknown }) => ({
    id: row.id,
    workspace: await hydrateDocument(row.document),
  })))
}

export async function deleteWorkspaceFromCloud(worksheetId: string) {
  const user = await getSheshatUser()
  if (!user) return false
  const supabase = await getSheshatSupabaseClient()
  const assetRows = await supabase
    .from('classroom_assets')
    .select('storage_path')
    .eq('worksheet_id', worksheetId)
    .eq('owner_id', user.id)
  if (!assetRows.error && assetRows.data?.length) {
    await supabase.storage.from(SHESHAT_ASSET_BUCKET).remove(assetRows.data.map((row: { storage_path: string }) => row.storage_path))
  }
  const { error } = await supabase
    .from('classroom_worksheets')
    .delete()
    .eq('id', worksheetId)
    .eq('owner_id', user.id)
  if (error) throw error
  return true
}

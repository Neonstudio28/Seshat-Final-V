/* Sheshat Creative cloud: Supabase auth, offline cache, project sync, private assets, and public share snapshots. */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://mtimqkxoowlawnhdyvmc.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_D6nitkBkUJIoKt3ioWPUwA__eB8zzHT';
  const ASSET_BUCKET = 'sheshat-assets';
  const SHARE_BUCKET = 'sheshat-public-shares';
  const DB_NAME = 'sheshat-creative-cloud';
  const LOCAL_KEY = 'sheshat.shareTokens.v1';
  const INTERNAL_KEYS = new Set([
    '_cloudAssets', '_cloudDocument', '_cloudNeedsHydration', '_cloudLocalReady', '_cloudDirty',
    '_cloudRevision', '_cloudSyncedAt', '_cloudSyncing', '_cloudRemoteUpdatedAt', 'preview_path'
  ]);

  const api = {};
  const AUTH_PROVIDER_KEY = 'sheshat.authProvider.v1';
  let supabaseClient = null;
  let auth0Client = null;
  let client = null;
  let activeProvider = '';
  let S = null;
  let session = null;
  let user = null;
  let db = null;
  let dbReady = false;
  let cachedProjects = [];
  let cacheTimer = 0;
  let syncTimer = 0;
  let realtimeTimer = 0;
  let syncInFlight = null;
  let realtimeChannel = null;
  let status = 'offline';
  const deletedProjects = new Set();
  let statusDetail = '';
  let accountOpen = false;
  const uploadQueues = new Map();
  const uploadTimers = new Map();
  const uploadedPaths = new Set();
  const assetUrlCache = new Map();

  function clone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  function openIdb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return resolve(null);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains('projects')) d.createObjectStore('projects');
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function idbStore(name, mode) {
    return db.transaction(name, mode).objectStore(name);
  }

  function idbGetAll(name) {
    return new Promise((resolve, reject) => {
      const req = idbStore(name, 'readonly').getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  function idbPut(name, key, value) {
    return new Promise((resolve, reject) => {
      const req = idbStore(name, 'readwrite').put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  function idbClear(name) {
    return new Promise((resolve, reject) => {
      const req = idbStore(name, 'readwrite').clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async function initLocalCache() {
    try {
      db = await openIdb();
      if (!db) return;
      cachedProjects = (await idbGetAll('projects')).filter(p => p && p.id);
      dbReady = true;
    } catch (e) {
      console.warn('Sheshat cloud cache unavailable', e);
    }
  }

  function cleanForCache(project) {
    const copy = clone(project);
    if (!copy) return copy;
    delete copy._cloudSyncing;
    return copy;
  }

  async function writeCache(projects) {
    if (!dbReady) return;
    try {
      await idbClear('projects');
      for (const project of projects || []) {
        if (project && project.id) await idbPut('projects', project.id, cleanForCache(project));
      }
    } catch (e) {
      console.warn('Sheshat cloud cache write failed', e);
    }
  }

  function newer(a, b) {
    return (b.modified || 0) - (a.modified || 0);
  }

  api.mergeCachedProjects = state => {
    if (!cachedProjects.length) return;
    const merged = new Map();
    cachedProjects.forEach(p => merged.set(p.id, p));
    (state.projects || []).forEach(p => {
      const old = merged.get(p.id);
      merged.set(p.id, old && (old.modified || 0) > (p.modified || 0) ? old : p);
    });
    state.projects = Array.from(merged.values()).sort(newer);
  };

  api.cacheProjects = projects => {
    cachedProjects = (projects || []).map(cleanForCache).filter(p => p && p.id);
    clearTimeout(cacheTimer);
    cacheTimer = setTimeout(() => writeCache(cachedProjects), 650);
  };

  function setStatus(next, detail) {
    status = next;
    statusDetail = detail || '';
    updateAccountUi();
  }

  function initials(text) {
    const parts = String(text || 'S').trim().split(/\s+/).filter(Boolean);
    return (parts[0] || 'S')[0].toUpperCase() + (parts[1] ? parts[1][0].toUpperCase() : '');
  }

  function updateAccountUi() {
    if (!document.body) return;
    const signed = !!user;
    const name = user && (user.user_metadata?.full_name || user.user_metadata?.name || user.email || 'Account');
    const label = signed ? initials(name) : 'Sign in';
    document.querySelectorAll('.cloud-avatar').forEach(el => {
      if (el.textContent !== label) el.textContent = label;
      el.title = signed ? `${name} — cloud account` : 'Sign in to sync designs';
    });
    const statusText = signed
      ? status === 'syncing' ? 'Syncing…' : status === 'error' ? 'Sync error' : 'Cloud'
      : 'Local';
    document.querySelectorAll('.cloud-sync-pill').forEach(el => {
      if (el.textContent !== statusText) el.textContent = statusText;
      el.title = signed ? (statusDetail || 'Supabase cloud sync') : 'Designs are saved only in this browser until you sign in';
      el.classList.toggle('cloud-error', status === 'error');
      el.classList.toggle('cloud-online', signed && status !== 'error');
    });
  }

  function storedProvider() {
    try { return localStorage.getItem(AUTH_PROVIDER_KEY) || ''; } catch (e) { return ''; }
  }

  function rememberProvider(provider) {
    activeProvider = provider || '';
    try {
      if (provider) localStorage.setItem(AUTH_PROVIDER_KEY, provider);
      else localStorage.removeItem(AUTH_PROVIDER_KEY);
    } catch (e) {}
  }

  function makeSupabaseClient() {
    if (supabaseClient || !window.supabase) return supabaseClient;
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: window.location.pathname !== '/auth0/callback'
      }
    });
    return supabaseClient;
  }

  function makeAuth0Client() {
    if (auth0Client || !window.supabase) return auth0Client;
    auth0Client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      accessToken: async () => window.SheshatAuth0.getIdToken()
    });
    return auth0Client;
  }

  function makeClient() {
    if (activeProvider === 'auth0' && window.SheshatAuth0 && window.SheshatAuth0.isConfigured()) {
      client = makeAuth0Client();
    } else {
      client = makeSupabaseClient();
    }
    return client;
  }

  async function getAuth0UserSafely() {
    if (!window.SheshatAuth0 || !window.SheshatAuth0.isConfigured()) return null;
    try {
      return await window.SheshatAuth0.getUser();
    } catch (error) {
      console.warn('Auth0 session unavailable', error);
      setStatus('error', error.message || 'Auth0 sign-in could not be restored.');
      return null;
    }
  }

  function activateSupabase(nextSession) {
    rememberProvider('supabase');
    session = nextSession || null;
    user = session && session.user || null;
    client = makeClient();
    setStatus(user ? 'online' : 'offline');
    return session;
  }

  async function activateAuth0() {
    const auth0User = await getAuth0UserSafely();
    if (!auth0User) return null;
    rememberProvider('auth0');
    session = null;
    user = auth0User;
    client = makeClient();
    setStatus('online');
    return user;
  }

  async function refreshSession(next) {
    if (activeProvider === 'auth0') {
      user = await getAuth0UserSafely();
      session = null;
      setStatus(user ? 'online' : 'offline');
      return null;
    }
    const supabase = makeSupabaseClient();
    session = next === undefined ? (await supabase.auth.getSession()).data.session : next;
    user = session && session.user || null;
    setStatus(user ? 'online' : 'offline');
    return session;
  }

  api.getAccessToken = async () => {
    if (activeProvider === 'auth0') return window.SheshatAuth0 && window.SheshatAuth0.isConfigured() ? window.SheshatAuth0.getIdToken() : '';
    const supabase = makeSupabaseClient();
    if (!supabase) return '';
    if (session && session.access_token) return session.access_token;
    const { data } = await supabase.auth.getSession();
    session = data.session || null;
    user = session && session.user || null;
    return session && session.access_token || '';
  };

  function shareTokens() {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}'); } catch (e) { return {}; }
  }

  function saveShareToken(projectId, token) {
    const all = shareTokens();
    all[projectId] = token;
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(all)); } catch (e) {}
  }

  function shareUrl(token) {
    return `${location.origin}${location.pathname}${location.search}#/share/${token}`;
  }

  function openAccount() {
    if (!S || accountOpen) return;
    accountOpen = true;
    const done = () => { accountOpen = false; };
    if (!user) {
      const auth0Available = !!(window.SheshatAuth0 && window.SheshatAuth0.isConfigured());
      S.showModal('Sign in to Sheshat Cloud', `
        <div class="cloud-auth">
          <p>Use Auth0 or a magic email link. Your designs stay local-first, then sync privately to your Sheshat account.</p>
          ${auth0Available ? '<button class="btn primary wide" id="cloudAuth0Signin">Continue with Auth0</button><div class="cloud-auth-divider"><span>or</span></div>' : ''}
          <label class="ask-field"><span>Email address</span><input id="cloudEmail" type="email" autocomplete="email" placeholder="you@example.com"></label>
          <div class="ask-actions"><button class="btn secondary" data-close-modal>Not now</button><button class="btn primary" id="cloudSendLink">Email sign-in link</button></div>
          <div class="cloud-form-status" id="cloudFormStatus"></div>
        </div>`, '');
      const input = document.getElementById('cloudEmail');
      if (input) input.focus();
      const auth0Button = document.getElementById('cloudAuth0Signin');
      if (auth0Button) auth0Button.onclick = async () => {
        const out = document.getElementById('cloudFormStatus');
        out.textContent = 'Opening Auth0…';
        rememberProvider('auth0');
        try {
          await window.SheshatAuth0.login();
        } catch (error) {
          rememberProvider('');
          out.textContent = error.message || 'Auth0 sign-in could not be started.';
        }
      };
      document.getElementById('cloudSendLink').onclick = async () => {
        const out = document.getElementById('cloudFormStatus');
        const email = input.value.trim();
        if (!/^\S+@\S+\.\S+$/.test(email)) { out.textContent = 'Enter a valid email address'; return; }
        out.textContent = 'Sending sign-in link…';
        const redirectTo = `${location.origin}${location.pathname}${location.search}`;
        const { error } = await makeSupabaseClient().auth.signInWithOtp({
          email,
          options: { emailRedirectTo: redirectTo, shouldCreateUser: true }
        });
        out.textContent = error ? error.message : 'Check your email for the sign-in link.';
        if (!error) {
          rememberProvider('supabase');
          S.toast('Sign-in email sent');
        }
      };
      const observer = new MutationObserver(() => {
        if (!document.getElementById('modalBackdrop')) { observer.disconnect(); done(); }
      });
      observer.observe(document.body, { childList: true });
      return;
    }

    const email = user.email || 'Signed in';
    S.showModal('Sheshat Cloud', `
      <div class="cloud-auth">
        <div class="cloud-account-summary"><span class="avatar cloud-avatar">${initials(email)}</span><div><strong>${S.esc(email)}</strong><small>${status === 'syncing' ? 'Syncing now…' : status === 'error' ? 'Sync needs attention' : 'Cloud sync is connected'}</small></div></div>
        <p>Projects, uploads and generated media sync privately. Local offline copies remain available in IndexedDB.</p>
        ${statusDetail ? `<p class="cloud-error-text">${S.esc(statusDetail)}</p>` : ''}
        <div class="ask-actions"><button class="btn secondary" id="cloudSignOut">Sign out</button><button class="btn primary" id="cloudSyncNow">Sync now</button></div>
      </div>`, '');
    document.getElementById('cloudSignOut').onclick = async () => {
      if (activeProvider === 'auth0') {
        rememberProvider('');
        user = null;
        session = null;
        setStatus('offline');
        await window.SheshatAuth0.logout();
        return;
      }
      rememberProvider('');
      await makeSupabaseClient().auth.signOut();
      user = null;
      session = null;
      setStatus('offline');
      S.closeModal();
      S.toast('Signed out. Local copies remain on this device.');
    };
    document.getElementById('cloudSyncNow').onclick = () => {
      S.closeModal();
      syncNow(true).catch(showSyncError);
    };
    const observer = new MutationObserver(() => {
      if (!document.getElementById('modalBackdrop')) { observer.disconnect(); done(); }
    });
    observer.observe(document.body, { childList: true });
  }

  function dataUrlParts(dataUrl) {
    const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl || '');
    if (!match || !match[2]) return null;
    return { mime: match[1] || 'application/octet-stream', data: match[3] || '' };
  }

  function isMediaDataUrl(value) {
    const parts = typeof value === 'string' && value.startsWith('data:') ? dataUrlParts(value) : null;
    return !!(parts && /^(image|video|audio)\//.test(parts.mime) && value.length > 80);
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrlParts(dataUrl);
    if (!parts) throw new Error('Invalid media data URL');
    const binary = atob(parts.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: parts.mime });
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function sha256Hex(buffer) {
    if (crypto.subtle) {
      const digest = await crypto.subtle.digest('SHA-256', buffer.slice(0));
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i++) {
      const ch = bytes[i];
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    return (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16) + bytes.length.toString(16);
  }

  function extensionFor(mime) {
    const subtype = (mime.split('/')[1] || 'bin').split(';')[0].toLowerCase();
    return {
      'jpeg': 'jpg', 'svg+xml': 'svg', 'x-png': 'png', 'mp4': 'mp4', 'webm': 'webm',
      'quicktime': 'mov', 'mpeg': 'mp3', 'wav': 'wav', 'x-wav': 'wav', 'ogg': 'ogg'
    }[subtype] || subtype.replace(/[^a-z0-9]/g, '').slice(0, 8) || 'bin';
  }

  async function uploadBlob(blob, path, projectId, kind) {
    const body = await blob.arrayBuffer();
    const hash = await sha256Hex(body);
    if (!uploadedPaths.has(path)) {
      const { error } = await makeClient().storage.from(ASSET_BUCKET).upload(path, blob, {
        contentType: blob.type || 'application/octet-stream',
        upsert: false
      });
      if (error && !(String(error.statusCode || error.status || '') === '409' || /already exists|duplicate/i.test(error.message || ''))) throw error;
      uploadedPaths.add(path);
    }
    const row = {
      project_id: projectId,
      owner_id: user.id,
      bucket_id: ASSET_BUCKET,
      storage_path: path,
      mime_type: blob.type || 'application/octet-stream',
      byte_size: blob.size,
      sha256: hash,
      kind: kind || 'upload'
    };
    return { path, hash, mimeType: row.mime_type, byteSize: blob.size, row };
  }

  async function upsertAssetRows(rows) {
    const unique = Array.from(new Map((rows || []).map(row => [row.storage_path, row])).values());
    if (!unique.length) return;
    const { error } = await makeClient().from('assets').upsert(unique, { onConflict: 'storage_path' });
    if (error) throw error;
  }

  async function uploadDataUrl(dataUrl, projectId, kind) {
    const blob = dataUrlToBlob(dataUrl);
    const body = await blob.arrayBuffer();
    const hash = await sha256Hex(body);
    const ext = extensionFor(blob.type);
    const path = `${user.id}/${projectId}/${hash}.${ext}`;
    const cacheKey = `${projectId}:${hash}`;
    if (assetUrlCache.has(cacheKey)) return assetUrlCache.get(cacheKey);
    const token = `sheshat-asset://${hash}`;
    const pending = (async () => {
      const uploaded = await uploadBlob(new Blob([body], { type: blob.type }), path, projectId, kind || 'media');
      return { token, ...uploaded };
    })();
    assetUrlCache.set(cacheKey, pending);
    try {
      const out = await pending;
      assetUrlCache.set(cacheKey, out);
      return out;
    } catch (e) {
      assetUrlCache.delete(cacheKey);
      throw e;
    }
  }

  function registerAssetRow(ctx, asset) {
    if (!ctx || !ctx.assetRowMap || !asset || !asset.row) return;
    ctx.assetRowMap.set(asset.path, asset.row);
  }

  function looksLikeSerializedJson(value) {
    if (typeof value !== 'string' || value.length < 20 || value.length > 30_000_000) return false;
    const first = value.trim()[0];
    return (first === '{' || first === '[') && /"(objects|version|src|videoSrc|backgroundImage)"/.test(value.slice(0, 1200));
  }

  async function transformOutbound(value, ctx) {
    if (typeof value === 'string') {
      if (isMediaDataUrl(value)) {
        const asset = await uploadDataUrl(value, ctx.projectId, ctx.kind || 'media');
        registerAssetRow(ctx, asset);
        ctx.assets[asset.token] = {
          path: asset.path,
          mimeType: asset.mimeType,
          byteSize: asset.byteSize,
          sha256: asset.hash
        };
        return asset.token;
      }
      if (looksLikeSerializedJson(value)) {
        try {
          const parsed = JSON.parse(value);
          const transformed = await transformOutbound(parsed, ctx);
          return JSON.stringify(transformed);
        } catch (e) {
          return value;
        }
      }
      return value;
    }
    if (Array.isArray(value)) {
      await Promise.all(value.map(async (item, index) => { value[index] = await transformOutbound(item, ctx); }));
      return value;
    }
    if (value && typeof value === 'object') {
      await Promise.all(Object.keys(value).map(async key => { value[key] = await transformOutbound(value[key], ctx); }));
      return value;
    }
    return value;
  }

  async function transformInbound(value, replacements) {
    if (typeof value === 'string') {
      if (replacements[value]) return replacements[value];
      if (looksLikeSerializedJson(value)) {
        try {
          const parsed = JSON.parse(value);
          const transformed = await transformInbound(parsed, replacements);
          return JSON.stringify(transformed);
        } catch (e) {
          return value;
        }
      }
      return value;
    }
    if (Array.isArray(value)) {
      await Promise.all(value.map(async (item, index) => { value[index] = await transformInbound(item, replacements); }));
      return value;
    }
    if (value && typeof value === 'object') {
      await Promise.all(Object.keys(value).map(async key => { value[key] = await transformInbound(value[key], replacements); }));
      return value;
    }
    return value;
  }

  async function uploadPreview(project, ctx) {
    if (!project.preview || !isMediaDataUrl(project.preview)) return project.preview_path || null;
    const asset = await uploadDataUrl(project.preview, project.id, 'preview');
    registerAssetRow(ctx, asset);
    return asset.path;
  }

  async function prepareDocument(project) {
    const documentBody = clone(project);
    INTERNAL_KEYS.forEach(key => delete documentBody[key]);
    delete documentBody.preview;
    const ctx = { projectId: project.id, assets: {}, kind: 'media', assetRowMap: new Map() };
    const [transformed, previewPath] = await Promise.all([
      transformOutbound(documentBody, ctx),
      uploadPreview(project, ctx)
    ]);
    transformed._cloudAssets = ctx.assets;
    transformed.cloudFormat = 1;
    return { documentBody: transformed, previewPath, assetRows: Array.from(ctx.assetRowMap.values()) };
  }

  async function downloadAsset(path) {
    const { data, error } = await makeClient().storage.from(ASSET_BUCKET).download(path);
    if (error) throw error;
    return blobToDataUrl(data);
  }

  async function hydrateDocument(documentBody, project) {
    const assets = documentBody && documentBody._cloudAssets || {};
    const entries = Object.entries(assets);
    const replacements = {};
    await Promise.all(entries.map(async ([token, asset]) => {
      try {
        replacements[token] = await downloadAsset(asset.path);
        if (project && project.id && asset.sha256) {
          assetUrlCache.set(`${project.id}:${asset.sha256}`, {
            token,
            path: asset.path,
            mimeType: asset.mimeType,
            byteSize: asset.byteSize,
            hash: asset.sha256
          });
        }
      } catch (e) {
        console.warn('Could not download Sheshat asset', asset.path, e);
      }
    }));
    const hydrated = await transformInbound(clone(documentBody), replacements);
    delete hydrated._cloudAssets;
    delete hydrated.cloudFormat;
    if (project && project.preview_path) {
      try { hydrated.preview = await downloadAsset(project.preview_path); } catch (e) {}
    }
    return hydrated;
  }

  async function fetchDocument(projectId) {
    const { data, error } = await makeClient()
      .from('project_documents')
      .select('document,revision,updated_at')
      .eq('project_id', projectId)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async function hydrateProject(project) {
    if (!project || !user) return project;
    let row = project._cloudDocument;
    let revision = project._cloudRevision || 0;
    if (!row) {
      const remote = await fetchDocument(project.id);
      if (!remote) throw new Error('This cloud design has no document yet');
      row = remote.document;
      revision = remote.revision || 1;
    }
    const hydrated = await hydrateDocument(row, project);
    const keep = {
      _cloudRevision: revision,
      _cloudSyncedAt: Date.now(),
      _cloudLocalReady: true,
      _cloudDirty: false,
      preview_path: project.preview_path || null
    };
    Object.keys(project).forEach(key => {
      if (!key.startsWith('_cloud') && key !== 'preview_path') delete project[key];
    });
    Object.assign(project, hydrated, keep);
    delete project._cloudNeedsHydration;
    if (S) api.cacheProjects(S.state.projects);
    return project;
  }

  api.prepareProject = async project => {
    if (!project) return project;
    if (!project._cloudNeedsHydration) {
      project._cloudLocalReady = true;
      return project;
    }
    return hydrateProject(project);
  };

  function rowToProject(row) {
    return {
      id: row.id,
      title: row.title || 'Untitled design',
      type: row.type || 'presentation',
      width: row.width || 1920,
      height: row.height || 1080,
      created: Date.parse(row.created_at) || Date.now(),
      modified: Date.parse(row.updated_at) || Date.now(),
      pages: [],
      uploads: [],
      preview: '',
      starred: !!row.starred,
      preview_path: row.preview_path || null,
      _cloudNeedsHydration: true,
      _cloudRemoteUpdatedAt: Date.parse(row.updated_at) || Date.now()
    };
  }

  async function hydratePreview(project) {
    if (!project || !project.preview_path || project.preview) return;
    try {
      project.preview = await downloadAsset(project.preview_path);
      if (S) api.cacheProjects(S.state.projects);
    } catch (e) {}
  }

  async function uploadProjectById(projectId) {
    if (!user || deletedProjects.has(projectId)) return;
    const project = S && S.state.projects.find(p => p.id === projectId);
    if (!project) return;
    if (project._cloudNeedsHydration) return;
    project._cloudSyncing = true;
    setStatus('syncing');
    try {
      const now = new Date().toISOString();
      const baseRow = {
        id: project.id,
        owner_id: user.id,
        title: project.title || 'Untitled design',
        type: project.type || 'presentation',
        width: Math.round(project.width || 1),
        height: Math.round(project.height || 1),
        starred: !!project.starred,
        preview_path: project.preview_path || null,
        updated_at: now
      };
      const prepared = await prepareDocument(project);
      const row = { ...baseRow, preview_path: prepared.previewPath };
      let res = await makeClient().from('projects').upsert(row, { onConflict: 'id' });
      if (res.error) throw res.error;

      await upsertAssetRows(prepared.assetRows);
      res = await makeClient().rpc('upsert_project_document', {
        p_project_id: project.id,
        p_document: prepared.documentBody
      });
      if (res.error) throw res.error;
      const nextRevision = Number(res.data) || ((project._cloudRevision || 0) + 1);
      project._cloudRevision = nextRevision;
      project._cloudSyncedAt = Date.now();
      project._cloudRemoteUpdatedAt = Date.parse(now) || Date.now();
      project._cloudDirty = false;
      project._cloudNeedsHydration = false;
      project._cloudDocument = null;
      project._cloudLocalReady = true;
      project.preview_path = prepared.previewPath;
      setStatus('online');
      api.cacheProjects(S.state.projects);
    } catch (e) {
      project._cloudDirty = true;
      throw e;
    } finally {
      project._cloudSyncing = false;
    }
  }

  function enqueueUpload(projectId, immediate) {
    if (deletedProjects.has(projectId)) return Promise.resolve();
    const run = () => {
      const prior = uploadQueues.get(projectId) || Promise.resolve();
      const next = prior.catch(() => {}).then(() => uploadProjectById(projectId));
      uploadQueues.set(projectId, next);
      return next;
    };
    if (immediate) return run();
    clearTimeout(uploadTimers.get(projectId));
    uploadTimers.set(projectId, setTimeout(() => run().catch(showSyncError), 750));
    return Promise.resolve();
  }

  api.saveProject = project => {
    if (!project) return;
    if (!project._cloudNeedsHydration) project._cloudDirty = true;
    if (S) api.cacheProjects(S.state.projects);
    if (user) enqueueUpload(project.id).catch(showSyncError);
    else setStatus('offline');
  };

  function showSyncError(error) {
    console.warn('Sheshat cloud sync failed', error);
    setStatus('error', error && error.message || String(error));
    if (S && S.toast) S.toast('Cloud sync failed. Your local copy is still saved.');
  }

  function mergeRemoteProject(row) {
    if (!S || deletedProjects.has(row.id)) return false;
    let project = S.state.projects.find(p => p.id === row.id);
    const remoteTime = Date.parse(row.updated_at) || Date.now();
    let changed = false;
    if (!project) {
      project = rowToProject(row);
      S.state.projects.unshift(project);
      changed = true;
    } else {
      const previousRemoteTime = project._cloudRemoteUpdatedAt || 0;
      changed = remoteTime !== previousRemoteTime;
      project.title = row.title || project.title;
      project.type = row.type || project.type;
      project.width = row.width || project.width;
      project.height = row.height || project.height;
      project.starred = !!row.starred;
      project.preview_path = row.preview_path || project.preview_path || null;
      if (!project._cloudDirty && remoteTime > previousRemoteTime && remoteTime > (project.modified || 0)) {
        project.modified = remoteTime;
        project._cloudNeedsHydration = true;
        project._cloudDocument = null;
        project.pages = project.pages || [];
      }
      project._cloudRemoteUpdatedAt = remoteTime;
    }
    hydratePreview(project);
    return changed;
  }

  async function syncNow(manual) {
    if (!user) {
      if (manual) openAccount();
      return;
    }
    if (syncInFlight) return syncInFlight;
    syncInFlight = (async () => {
      setStatus('syncing');
      const { data, error } = await makeClient()
        .from('projects')
        .select('id,title,type,width,height,starred,preview_path,created_at,updated_at')
        .is('deleted_at', null)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      const remoteIds = new Set((data || []).map(row => row.id));
      let remoteChanged = false;
      (data || []).forEach(row => { if (mergeRemoteProject(row)) remoteChanged = true; });
      if (S) {
        const before = S.state.projects.length;
        S.state.projects = S.state.projects.filter(p => remoteIds.has(p.id) || p._cloudDirty || !p._cloudRevision);
        if (before !== S.state.projects.length) {
          remoteChanged = true;
          api.cacheProjects(S.state.projects);
        }
      }

      const projects = (S ? S.state.projects : []).filter(p => p && p.id && !p._cloudNeedsHydration);
      for (const project of projects) {
        if (project._cloudDirty || !project._cloudRevision) await enqueueUpload(project.id, true);
      }
      api.cacheProjects(S.state.projects);
      setStatus('online');
      if (remoteChanged && S && S.state.screen === 'home') {
        if (window.Sheshat && window.Sheshat.renderHome) window.Sheshat.renderHome();
        else window.dispatchEvent(new Event('hashchange'));
      }
    })().catch(error => {
      showSyncError(error);
    }).finally(() => {
      syncInFlight = null;
    });
    return syncInFlight;
  }

  api.syncNow = syncNow;

  function subscribeRealtime() {
    if (!user || realtimeChannel) return;
    realtimeChannel = makeClient().channel(`sheshat-projects-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: `owner_id=eq.${user.id}` }, () => {
        clearTimeout(realtimeTimer);
        realtimeTimer = setTimeout(() => syncNow().catch(showSyncError), 500);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'project_documents', filter: `owner_id=eq.${user.id}` }, payload => {
        const id = payload.new && payload.new.project_id;
        const project = S && S.state.projects.find(p => p.id === id);
        if (!project || project._cloudDirty || project._cloudSyncing) return;
        const incomingRevision = payload.new.revision || 0;
        if (incomingRevision && incomingRevision <= (project._cloudRevision || 0)) return;
        project._cloudNeedsHydration = true;
        project._cloudDocument = payload.new.document || null;
        project._cloudRevision = incomingRevision || project._cloudRevision;
        if (S.state.project && S.state.project.id === id && S.state.screen === 'editor') {
          setStatus('online', 'A newer cloud version is available. Reopen the design to load it.');
        }
      })
      .subscribe();
  }

  async function sha256Text(text) {
    const bytes = new TextEncoder().encode(text);
    return sha256Hex(bytes.buffer);
  }

  function randomToken() {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function canvasToBlob(canvas) {
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png', .94));
  }

  function renderPagesForShare(indexes, mult, transparent) {
    if (window.SheshatFeatures && window.SheshatFeatures.renderPages) return window.SheshatFeatures.renderPages(indexes, mult, transparent);
    S.saveCurrentPageJson();
    return indexes.reduce((chain, i) => chain.then(list => new Promise(resolve => {
      const el = document.createElement('canvas');
      const fc = new fabric.StaticCanvas(el, { width: projectWidth(), height: projectHeight() });
      const done = () => {
        if (transparent) {
          fc.backgroundColor = null;
          fc.getObjects().filter(o => o.isBackground).forEach(o => fc.remove(o));
        }
        fc.renderAll();
        const out = fc.toCanvasElement(mult);
        fc.dispose();
        list.push(out);
        resolve(list);
      };
      const json = S.state.project.pages[i] && S.state.project.pages[i].json;
      if (json) fc.loadFromJSON(json, done);
      else { fc.backgroundColor = '#ffffff'; done(); }
    })), Promise.resolve([]));
  }

  function projectWidth() {
    return S.state.project.width || 1920;
  }

  function projectHeight() {
    return S.state.project.height || 1080;
  }

  async function createPublicShare(project) {
    if (!user) {
      openAccount();
      throw new Error('Sign in before creating a public link');
    }
    setStatus('syncing', 'Publishing public view…');
    await enqueueUpload(project.id, true);

    let token = shareTokens()[project.id] || '';
    let tokenHash = token ? await sha256Text(token) : '';
    let shareRow = null;
    if (tokenHash) {
      const existing = await makeClient().from('project_shares')
        .select('id,public_path,page_count')
        .eq('project_id', project.id)
        .eq('owner_id', user.id)
        .eq('token_hash', tokenHash)
        .maybeSingle();
      if (existing.error) throw existing.error;
      shareRow = existing.data;
    }
    if (!shareRow) {
      token = randomToken();
      tokenHash = await sha256Text(token);
    }
    const shareId = shareRow ? shareRow.id : (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
    const basePath = shareRow ? shareRow.public_path : `${user.id}/${project.id}/${shareId}`;

    S.saveCurrentPageJson();
    const indexes = project.pages.map((_, i) => i);
    const pages = await renderPagesForShare(indexes, 1, false);
    if (!pages.length) throw new Error('This design has no pages to publish');
    for (let i = 0; i < pages.length; i++) {
      const blob = await canvasToBlob(pages[i]);
      if (!blob) throw new Error('Could not render a page for publishing');
      const path = `${basePath}/page-${i + 1}.png`;
      const { error } = await makeClient().storage.from(SHARE_BUCKET).upload(path, blob, {
        contentType: 'image/png',
        upsert: true
      });
      if (error) throw error;
    }
    if (shareRow && shareRow.page_count > pages.length) {
      const stale = [];
      for (let i = pages.length + 1; i <= shareRow.page_count; i++) stale.push(`${basePath}/page-${i}.png`);
      await removeStoragePaths(SHARE_BUCKET, stale);
    }

    if (shareRow) {
      const { error } = await makeClient().from('project_shares')
        .update({ page_count: pages.length })
        .eq('id', shareRow.id)
        .eq('owner_id', user.id);
      if (error) throw error;
    } else {
      const { error } = await makeClient().from('project_shares').insert({
        id: shareId,
        project_id: project.id,
        owner_id: user.id,
        token_hash: tokenHash,
        public_path: basePath,
        page_count: pages.length
      });
      if (error) throw error;
    }
    saveShareToken(project.id, token);
    setStatus('online');
    return shareUrl(token);
  }

  api.getShareLink = project => createPublicShare(project);

  api.isSignedIn = () => !!user;

  api.copyShareLink = async project => {
    const url = await createPublicShare(project);
    if (navigator.clipboard) await navigator.clipboard.writeText(url);
    if (S) S.toast('Public view link copied');
    return url;
  };

  async function removeStoragePaths(bucket, paths) {
    const usable = (paths || []).filter(Boolean);
    if (!usable.length) return;
    const { error } = await makeClient().storage.from(bucket).remove(usable);
    if (error) console.warn('Could not remove Sheshat storage objects', error);
  }

  api.deleteProject = async projectId => {
    deletedProjects.add(projectId);
    clearTimeout(uploadTimers.get(projectId));
    uploadTimers.delete(projectId);
    const queued = uploadQueues.get(projectId);
    if (queued) await queued.catch(() => {});
    uploadQueues.delete(projectId);
    cachedProjects = cachedProjects.filter(p => p.id !== projectId);
    if (dbReady) {
      try {
        await new Promise((resolve, reject) => {
          const req = idbStore('projects', 'readwrite').delete(projectId);
          req.onsuccess = resolve;
          req.onerror = () => reject(req.error);
        });
      } catch (e) {}
    }
    if (!user) return;
    try {
      const [assetRows, shareRows] = await Promise.all([
        makeClient().from('assets').select('storage_path').eq('project_id', projectId).eq('owner_id', user.id),
        makeClient().from('project_shares').select('public_path,page_count').eq('project_id', projectId).eq('owner_id', user.id)
      ]);
      if (!assetRows.error) await removeStoragePaths(ASSET_BUCKET, (assetRows.data || []).map(row => row.storage_path));
      if (!shareRows.error) {
        const sharePaths = [];
        (shareRows.data || []).forEach(row => {
          for (let i = 1; i <= (row.page_count || 0); i++) sharePaths.push(`${row.public_path}/page-${i}.png`);
        });
        await removeStoragePaths(SHARE_BUCKET, sharePaths);
      }
      const { error } = await makeClient().from('projects').delete().eq('id', projectId).eq('owner_id', user.id);
      if (error) throw error;
    } catch (e) {
      console.warn('Cloud project delete failed', e);
      throw e;
    }
  };

  api.shareUrlFor = project => {
    const token = project && shareTokens()[project.id];
    return token ? shareUrl(token) : '';
  };

  function renderShareShell(content) {
    document.title = 'Shared design — Sheshat';
    const modal = document.getElementById('modalBackdrop');
    if (modal) modal.remove();
    document.getElementById('app').innerHTML = `<main class="public-share-shell">${content}</main>`;
    document.body.classList.add('public-share-page');
  }

  api.renderShare = async token => {
    makeClient();
    if (S) S.state.screen = 'share';
    renderShareShell('<div class="public-share-loading">Opening shared design…</div>');
    const { data, error } = await client.rpc('get_shared_project', { p_token: token });
    if (error) {
      renderShareShell(`<div class="public-share-loading"><h1>Could not open this design</h1><p>${escapeHtml(error.message)}</p></div>`);
      return;
    }
    if (!data) {
      renderShareShell('<div class="public-share-loading"><h1>Link unavailable</h1><p>This public view link was revoked or has expired.</p></div>');
      return;
    }
    const pages = data.pages || [];
    const ratio = data.width && data.height ? data.width / data.height : 16 / 9;
    const cacheVersion = Date.now();
    renderShareShell(`
      <header class="public-share-head"><a class="public-share-brand" href="${location.pathname}#/">Sheshat</a><div><strong>${escapeHtml(data.title || 'Untitled design')}</strong><span>${pages.length} page${pages.length === 1 ? '' : 's'}</span></div></header>
      <section class="public-share-pages">${pages.map(page => {
        const url = client.storage.from(SHARE_BUCKET).getPublicUrl(page.path).data.publicUrl + `?v=${cacheVersion}`;
        return `<figure style="aspect-ratio:${ratio}"><img src="${escapeHtml(url)}" alt="Page ${page.index + 1} of ${escapeHtml(data.title || 'shared design')}" loading="lazy"><figcaption>Page ${page.index + 1}</figcaption></figure>`;
      }).join('')}</section>`);
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));
  }

  function bindAccountButtons() {
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-action="cloud-account"], [data-action="nav-account"]');
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      openAccount();
    }, true);
  }

  function bindLifecycle() {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && user) syncNow().catch(showSyncError);
    });
    window.addEventListener('online', () => {
      if (user) syncNow().catch(showSyncError);
    });
  }

  async function initAuth() {
    const supabase = makeSupabaseClient();
    if (!supabase) {
      setStatus('error', 'The Supabase client could not be loaded.');
      return;
    }

    const { data } = await supabase.auth.getSession();
    const supabaseSession = data.session || null;
    const preferred = storedProvider();
    let activated = false;

    if (preferred === 'auth0') activated = !!(await activateAuth0());
    if (!activated && preferred === 'supabase' && supabaseSession) {
      activateSupabase(supabaseSession);
      activated = !!user;
    }
    if (!activated && supabaseSession) {
      activateSupabase(supabaseSession);
      activated = !!user;
    }
    if (!activated) activated = !!(await activateAuth0());
    if (!activated) {
      session = null;
      user = null;
      rememberProvider('');
      client = supabase;
      setStatus('offline');
    }

    supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (activeProvider === 'auth0') return;
      if (nextSession) activateSupabase(nextSession);
      else {
        session = null;
        user = null;
        rememberProvider('');
        setStatus('offline');
      }
      if (user) {
        subscribeRealtime();
        syncNow().catch(showSyncError);
      } else if (realtimeChannel) {
        makeClient().removeChannel(realtimeChannel);
        realtimeChannel = null;
      }
    });
    if (user) {
      subscribeRealtime();
      syncNow().catch(showSyncError);
    }
  }

  document.addEventListener('sheshat:ready', () => {
    S = window.Sheshat;
    window.SheshatCloud = api;
    bindAccountButtons();
    bindLifecycle();
    if (S.ext && S.ext.shareActions) {
      S.ext.shareActions.public = () => api.copyShareLink(S.state.project).catch(error => {
        console.error(error);
        S.toast(error.message || 'Could not create a public link');
      });
    }
    updateAccountUi();
    initAuth().catch(showSyncError);
    let uiTimer = 0;
    new MutationObserver(() => {
      clearTimeout(uiTimer);
      uiTimer = setTimeout(updateAccountUi, 150);
    }).observe(document.body, { childList: true, subtree: true });
  });

  window.SheshatCloud = api;
  api.ready = initLocalCache();
})();

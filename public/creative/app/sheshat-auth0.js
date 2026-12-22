/* Shared Auth0 SPA session for Sheshat Classroom and Creative. */
(() => {
  'use strict';

  const AUTH0_DOMAIN = 'auth.sheshat.tech';
  const AUTH0_CLIENT_ID = 'Zu1mt9Esj0A1pjQaN9FGfaHdTP58wK04';
  const OWNER_CLAIMS = ['sheshat_user_id', 'https://seshatwebmcp.vercel.app/user_id'];
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  // Classroom (app.sheshat.tech) and Creative (creative.sheshat.tech) keep their
  // own Auth0 token caches, so signing out of one must invalidate the other.
  const LOGOUT_EPOCH_COOKIE = 'sheshat_auth_logout';
  const LOGOUT_EPOCH_STORAGE = 'sheshat.authLogoutSeen';
  const LOGOUT_EPOCH_MAX_AGE = 60 * 60 * 24 * 365;

  let client = null;
  let clientPromise = null;
  let hasSession = false;
  let sharedLogoutListening = false;
  const listeners = new Set();

  function configured() {
    return Boolean(AUTH0_DOMAIN && AUTH0_CLIENT_ID && window.auth0 && window.auth0.createAuth0Client);
  }

  function isCreativeHost() {
    return window.location.hostname.toLowerCase() === 'creative.sheshat.tech';
  }

  function isAppHost() {
    return window.location.hostname.toLowerCase() === 'app.sheshat.tech';
  }

  function isCreativePath() {
    return isCreativeHost() || window.location.pathname.replace(/\/+$/, '').endsWith('/creative/app');
  }

  function productPath() {
    if (isCreativeHost()) return '/';
    if (isCreativePath()) return '/creative/app/';
    if (isAppHost()) return '/';
    return '/home';
  }

  function loginReturnTo() {
    const url = new URL(window.location.href);
    if (isAppHost() && url.pathname.replace(/\/+$/, '') === '/home') {
      return `${url.origin}/${url.search}${url.hash}`;
    }
    return url.href;
  }

  function redirectUri() {
    // Creative is served from the root of its own subdomain, so its relative
    // asset paths resolve correctly on the callback URL.
    if (isCreativeHost()) return `${window.location.origin}/`;
    return `${window.location.origin}/auth0/callback`;
  }

  function stripAuthRedirectParams() {
    const url = new URL(window.location.href);
    let changed = false;
    ['code', 'state', 'error', 'error_description'].forEach(key => {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    });
    if (changed) {
      const next = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(window.history.state, document.title, next);
    }
  }

  function notify() {
    listeners.forEach(listener => {
      try { listener(); } catch (error) { console.warn('Sheshat Auth0 listener failed', error); }
    });
  }

  function usesSharedLogoutCookie() {
    const host = window.location.hostname.toLowerCase();
    return host === 'sheshat.tech' || host.endsWith('.sheshat.tech');
  }

  function readCookie(name) {
    const prefix = `${name}=`;
    const parts = document.cookie ? document.cookie.split(';') : [];
    for (const part of parts) {
      const trimmed = part.trim();
      if (!trimmed.startsWith(prefix)) continue;
      try { return decodeURIComponent(trimmed.slice(prefix.length)); } catch { return trimmed.slice(prefix.length); }
    }
    return '';
  }

  function readLogoutEpoch() {
    const value = readCookie(LOGOUT_EPOCH_COOKIE);
    return /^[a-z0-9-]{6,80}$/i.test(value) ? value : '';
  }

  function seenLogoutEpoch() {
    try { return window.localStorage.getItem(LOGOUT_EPOCH_STORAGE) || ''; } catch { return ''; }
  }

  function markLogoutEpochSeen(epoch) {
    if (!epoch) return;
    try { window.localStorage.setItem(LOGOUT_EPOCH_STORAGE, epoch); } catch { /* storage unavailable */ }
  }

  function markLoggedOut() {
    const epoch = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    const domain = usesSharedLogoutCookie() ? '; Domain=.sheshat.tech' : '';
    document.cookie = `${LOGOUT_EPOCH_COOKIE}=${encodeURIComponent(epoch)}; Path=/; Max-Age=${LOGOUT_EPOCH_MAX_AGE}${domain}${secure}; SameSite=Lax`;
    markLogoutEpochSeen(epoch);
    hasSession = false;
    return epoch;
  }

  async function clearLocalSessionOnly(auth0Client) {
    try {
      // `openUrl: false` clears this origin's cached Auth0 tokens without leaving the page.
      await auth0Client.logout({
        openUrl: false,
        logoutParams: { returnTo: `${window.location.origin}${productPath()}` }
      });
    } catch (error) {
      console.warn('Auth0 local session cleanup failed', error);
    }
  }

  async function enforceSharedLogout() {
    if (!configured()) return false;
    const epoch = readLogoutEpoch();
    if (!epoch || seenLogoutEpoch() === epoch) return false;
    markLogoutEpochSeen(epoch);
    let auth0Client;
    try { auth0Client = await createClient(); } catch { return false; }
    const hadSession = hasSession || await auth0Client.isAuthenticated().catch(() => false);
    await clearLocalSessionOnly(auth0Client);
    hasSession = false;
    if (hadSession) notify();
    return true;
  }

  async function handleSameOriginTokenCleared() {
    if (!hasSession) return;
    let auth0Client;
    try { auth0Client = await createClient(); } catch { return; }
    await clearLocalSessionOnly(auth0Client);
    hasSession = false;
    notify();
  }

  function ensureSharedLogoutListener() {
    if (sharedLogoutListening || typeof document === 'undefined') return;
    sharedLogoutListening = true;
    const check = () => { void enforceSharedLogout(); };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    window.addEventListener('focus', check);
    window.addEventListener('storage', event => {
      if (event.key === LOGOUT_EPOCH_STORAGE) check();
      // Another tab on this origin removed the cached tokens on sign-out.
      if (event.key && event.key.startsWith('@@auth0spajs@@') && event.newValue === null) {
        void handleSameOriginTokenCleared();
      }
    });
  }

  async function createClient() {
    if (!configured()) throw new Error('Auth0 is not configured for Sheshat yet.');
    if (!clientPromise) {
      clientPromise = window.auth0.createAuth0Client({
        domain: AUTH0_DOMAIN,
        clientId: AUTH0_CLIENT_ID,
        cacheLocation: 'localstorage',
        useRefreshTokens: true,
        authorizationParams: {
          redirect_uri: redirectUri(),
          scope: 'openid profile email'
        }
      }).then(async created => {
        client = created;
        const params = new URLSearchParams(window.location.search);
        if (params.has('code') && params.has('state')) {
          const result = await client.handleRedirectCallback();
          stripAuthRedirectParams();
          // A completed redirect is a brand-new sign-in; accept it even if an
          // older sign-out marker exists on the shared .sheshat.tech cookie.
          markLogoutEpochSeen(readLogoutEpoch());
          const target = result && result.appState && result.appState.returnTo;
          if (target && typeof target === 'string' && target !== window.location.href) {
            try {
              const targetUrl = new URL(target, window.location.origin);
              if (targetUrl.origin === window.location.origin) window.location.replace(targetUrl.href);
            } catch {
              // Ignore malformed return targets.
            }
          }
        } else if (params.has('error')) {
          const message = params.get('error_description') || params.get('error') || 'Auth0 sign-in failed.';
          stripAuthRedirectParams();
          throw new Error(message);
        }
        return client;
      }).catch(error => {
        clientPromise = null;
        client = null;
        throw error;
      });
    }
    return clientPromise;
  }

  function ownerIdFromClaims(claims) {
    if (!claims) return '';
    for (const key of OWNER_CLAIMS) {
      const value = claims[key];
      if (typeof value === 'string' && UUID_RE.test(value)) return value;
    }
    return '';
  }

  async function getIdToken() {
    const auth0Client = await createClient();
    try {
      const tokens = await auth0Client.getTokenSilently({ detailedResponse: true });
      if (tokens && tokens.id_token) return tokens.id_token;
    } catch (error) {
      console.warn('Auth0 silent token renewal failed', error);
    }
    const claims = await auth0Client.getIdTokenClaims();
    if (claims && claims.__raw) return claims.__raw;
    throw new Error('Missing Auth0 ID token. Sign in again.');
  }

  async function getUser() {
    if (!configured()) return null;
    const auth0Client = await createClient();
    const epoch = readLogoutEpoch();
    if (epoch && seenLogoutEpoch() !== epoch) {
      // Signed out on another Sheshat surface; drop this origin's cached tokens.
      const hadSession = hasSession;
      markLogoutEpochSeen(epoch);
      await clearLocalSessionOnly(auth0Client);
      hasSession = false;
      if (hadSession) notify();
      return null;
    }
    if (!(await auth0Client.isAuthenticated())) {
      hasSession = false;
      return null;
    }
    const claims = await auth0Client.getIdTokenClaims();
    if (!claims) {
      hasSession = false;
      return null;
    }
    const ownerId = ownerIdFromClaims(claims);
    if (!ownerId) throw new Error('This Auth0 account is missing the Sheshat owner claim. Sign out, then sign in again after the Auth0 Action is deployed.');
    const name = claims.name || claims.nickname || claims.email || 'Sheshat account';
    hasSession = true;
    return {
      id: ownerId,
      email: claims.email || name,
      auth0_sub: claims.sub,
      user_metadata: {
        given_name: claims.given_name || "",
        full_name: claims.name || '',
        name,
        avatar_url: claims.picture || '',
        auth_provider: 'auth0',
        auth0_sub: claims.sub
      }
    };
  }

  window.SheshatAuth0 = {
    isConfigured: configured,
    client: createClient,
    getIdToken,
    getUser,
    ownerIdFromClaims,
    redirectUri,
    async login() {
      const auth0Client = await createClient();
      await auth0Client.loginWithRedirect({
        appState: { returnTo: loginReturnTo() },
        authorizationParams: {
          redirect_uri: redirectUri(),
          scope: 'openid profile email'
        }
      });
    },
    async logout() {
      markLoggedOut();
      const auth0Client = await createClient();
      return auth0Client.logout({
        logoutParams: { returnTo: `${window.location.origin}${productPath()}` }
      });
    },
    async revalidate() {
      return enforceSharedLogout();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    notify
  };

  ensureSharedLogoutListener();
})();

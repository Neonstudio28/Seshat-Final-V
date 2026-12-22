/* Shared Auth0 SPA session for Sheshat Classroom and Creative. */
(() => {
  'use strict';

  const AUTH0_DOMAIN = 'auth.sheshat.tech';
  const AUTH0_CLIENT_ID = 'Zu1mt9Esj0A1pjQaN9FGfaHdTP58wK04';
  const OWNER_CLAIMS = ['sheshat_user_id', 'https://seshatwebmcp.vercel.app/user_id'];
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  let client = null;
  let clientPromise = null;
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
    if (!(await auth0Client.isAuthenticated())) return null;
    const claims = await auth0Client.getIdTokenClaims();
    if (!claims) return null;
    const ownerId = ownerIdFromClaims(claims);
    if (!ownerId) throw new Error('This Auth0 account is missing the Sheshat owner claim. Sign out, then sign in again after the Auth0 Action is deployed.');
    const name = claims.name || claims.nickname || claims.email || 'Sheshat account';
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
      const auth0Client = await createClient();
      notify();
      return auth0Client.logout({
        logoutParams: { returnTo: `${window.location.origin}${productPath()}` }
      });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    notify
  };
})();

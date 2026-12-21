/**
 * Auth0 post-login Action for Sheshat's Supabase third-party-auth integration.
 * Owner IDs are deterministic UUIDs derived from Auth0's stable user_id, with an
 * optional server-controlled app_metadata override for deliberate account linking.
 */
const SHESHAT_CLIENT_IDS = [
  'Zu1mt9Esj0A1pjQaN9FGfaHdTP58wK04'
];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function uuidFromBytes(bytes) {
  const hex = Array.from(bytes.slice(0, 16), value => value.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

async function ownerIdFor(userId) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`sheshat-owner-v1:${userId}`));
  const bytes = new Uint8Array(digest);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return uuidFromBytes(bytes);
}

exports.onExecutePostLogin = async (event, api) => {
  if (!SHESHAT_CLIENT_IDS.includes(event.client.client_id)) return;

  const override = event.user.app_metadata && event.user.app_metadata.sheshat_user_id;
  const ownerId = typeof override === 'string' && UUID_RE.test(override)
    ? override
    : await ownerIdFor(event.user.user_id);

  // Supabase requires the literal `role` claim on the ID token. Auth0 strips
  // this non-namespaced claim from access tokens, so clients must send the ID token.
  api.idToken.setCustomClaim('role', 'authenticated');
  api.idToken.setCustomClaim('sheshat_user_id', ownerId);
  api.idToken.setCustomClaim('https://seshatwebmcp.vercel.app/user_id', ownerId);
};

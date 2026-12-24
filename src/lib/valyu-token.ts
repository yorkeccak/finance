/**
 * Reads the OAuth client a Valyu access token was issued to.
 *
 * This only decodes the token. Call it after Valyu has accepted the same token.
 */
export function getTokenClientId(accessToken: string): string | null {
  const payload = accessToken.split('.')[1];
  if (!payload) return null;

  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof claims?.client_id === 'string' && claims.client_id ? claims.client_id : null;
  } catch {
    return null;
  }
}

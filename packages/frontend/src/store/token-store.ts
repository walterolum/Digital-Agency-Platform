let _accessToken: string | null = null;
let _refreshToken: string | null = null;
let _logoutHandler: (() => void) | null = null;
let _tokenVersion = 0;

export function setTokenStore(access: string | null, refresh: string | null) {
  _accessToken = access;
  _refreshToken = refresh;
  _tokenVersion++;
}

export function getAccessToken(): string | null {
  return _accessToken;
}

export function getRefreshToken(): string | null {
  return _refreshToken;
}

export function getTokenVersion(): number {
  return _tokenVersion;
}

export function clearTokens() {
  _accessToken = null;
  _refreshToken = null;
}

export function onLogout(handler: () => void) {
  _logoutHandler = handler;
}

export function triggerLogout() {
  clearTokens();
  _logoutHandler?.();
}

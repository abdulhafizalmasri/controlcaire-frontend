let accessToken: string | null = localStorage.getItem("token");

/**
 * Returns the current access token.
 */
export function getAccessToken(): string | null {
  return accessToken;
}

/**
 * Returns true if an access token exists.
 */
export function hasAccessToken(): boolean {
  return accessToken !== null;
}

/**
 * Stores a new access token.
 */
export function setAccessToken(token: string | null): void {
  accessToken = token;

  if (token) {
    localStorage.setItem("token", token);
  } else {
    localStorage.removeItem("token");
  }
}

/**
 * Clears the current access token.
 */
export function clearAccessToken(): void {
  accessToken = null;
  localStorage.removeItem("token");
}
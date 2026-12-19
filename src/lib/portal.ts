/**
 * The member portal owns every account. The website never holds a password:
 * both the Log In and Register buttons hand the visitor to the portal, so there
 * is one user table, one session cookie and one place where a password is checked.
 */
export const PORTAL_URL = (process.env.NEXT_PUBLIC_EAZ_PORTAL_URL ?? "http://localhost:3001").replace(
  /\/+$/,
  "",
);

export const PORTAL_LOGIN_URL = `${PORTAL_URL}/login`;
export const PORTAL_REGISTER_URL = `${PORTAL_URL}/register`;

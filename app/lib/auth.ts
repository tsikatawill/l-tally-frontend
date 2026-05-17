const TOKEN_KEY = "lt_token";
const USER_KEY  = "lt_user";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  avatar_url: string | null;
}

export const getToken  = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken  = (t: string): void => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

export const getUser = (): AuthUser | null => {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};
export const setUser  = (u: AuthUser): void => localStorage.setItem(USER_KEY, JSON.stringify(u));
export const clearUser = (): void => localStorage.removeItem(USER_KEY);

export const signOut = (): void => { clearToken(); clearUser(); };

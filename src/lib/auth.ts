import { cookies } from "next/headers";

const SESSION_COOKIE = "crm_session";
const SENHA_GERAL = process.env.SENHA_GERAL || "admin123";

export interface SessionData {
  usuario: string;
  loggedAt: string;
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64").toString("utf-8")) as SessionData;
  } catch {
    return null;
  }
}

export function createSessionCookie(usuario: string): string {
  const data: SessionData = { usuario, loggedAt: new Date().toISOString() };
  return Buffer.from(JSON.stringify(data)).toString("base64");
}

export function validatePassword(senha: string): boolean {
  return senha === SENHA_GERAL;
}

export { SESSION_COOKIE };

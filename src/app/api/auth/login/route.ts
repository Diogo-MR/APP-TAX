import { NextRequest, NextResponse } from "next/server";
import { createSessionCookie, validatePassword, SESSION_COOKIE } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { usuario, senha } = await req.json();

  if (!usuario || !senha) {
    return NextResponse.json({ error: "Usuário e senha são obrigatórios" }, { status: 400 });
  }

  if (!validatePassword(senha)) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 401 });
  }

  const db = getDb();
  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(usuario, "Login");

  const sessionValue = createSessionCookie(usuario);
  const response = NextResponse.json({ ok: true, usuario });
  response.cookies.set(SESSION_COOKIE, sessionValue, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 hours
    path: "/",
  });

  return response;
}

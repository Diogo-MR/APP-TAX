import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const db = getDb();
  const metas = db.prepare("SELECT * FROM metas ORDER BY mes DESC").all();
  return NextResponse.json(metas);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json();
  const { mes, valor_meta } = body;

  if (!mes) return NextResponse.json({ error: "Mês é obrigatório" }, { status: 400 });

  const db = getDb();
  const existing = db.prepare("SELECT id FROM metas WHERE mes = ?").get(mes);

  if (existing) {
    db.prepare("UPDATE metas SET valor_meta = ? WHERE mes = ?").run(valor_meta || 0, mes);
  } else {
    db.prepare("INSERT INTO metas (mes, valor_meta) VALUES (?, ?)").run(mes, valor_meta || 0);
  }

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Atualizou meta ${mes}`
  );

  return NextResponse.json({ ok: true });
}

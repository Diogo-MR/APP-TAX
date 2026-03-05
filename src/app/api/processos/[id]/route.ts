import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const {
    tipo_credito,
    fase,
    valor_recuperado,
    percentual_honorarios,
    percentual_comissao,
    data_monetizacao,
    status,
  } = body;

  const honorarios_previstos = (valor_recuperado || 0) * ((percentual_honorarios || 0) / 100);
  const comissao_calculada = honorarios_previstos * ((percentual_comissao || 0) / 100);

  const db = getDb();
  db.prepare(
    `UPDATE processos SET tipo_credito=?, fase=?, valor_recuperado=?, percentual_honorarios=?,
     honorarios_previstos=?, percentual_comissao=?, comissao_calculada=?, data_monetizacao=?, status=?
     WHERE id=?`
  ).run(
    tipo_credito || null,
    fase || null,
    valor_recuperado || 0,
    percentual_honorarios || 0,
    honorarios_previstos,
    percentual_comissao || 0,
    comissao_calculada,
    data_monetizacao || null,
    status || "Ativo",
    id
  );

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Editou processo ID ${id}`
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM processos WHERE id = ?").run(id);

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Removeu processo ID ${id}`
  );

  return NextResponse.json({ ok: true });
}

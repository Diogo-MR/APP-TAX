import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const clienteId = searchParams.get("cliente_id");

  const db = getDb();
  let rows;
  if (clienteId) {
    rows = db
      .prepare(
        `SELECT p.*, c.razao_social, c.cnpj FROM pipeline p
         JOIN clientes c ON c.id = p.cliente_id
         WHERE p.cliente_id = ? ORDER BY p.etapa`
      )
      .all(clienteId);
  } else {
    rows = db
      .prepare(
        `SELECT p.*, c.razao_social, c.cnpj FROM pipeline p
         JOIN clientes c ON c.id = p.cliente_id
         ORDER BY c.razao_social, p.etapa`
      )
      .all();
  }
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json();
  const {
    cliente_id,
    etapa,
    contrato,
    prioridade,
    ky_user,
    potencial_credito,
    complexidade,
    regime,
    facilidade,
    observacao,
  } = body;

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM pipeline WHERE cliente_id = ? AND etapa = ?")
    .get(cliente_id, etapa);

  if (existing) {
    db.prepare(
      `UPDATE pipeline SET contrato=?, prioridade=?, ky_user=?, potencial_credito=?,
       complexidade=?, regime=?, facilidade=?, observacao=?, atualizado_em=datetime('now')
       WHERE cliente_id=? AND etapa=?`
    ).run(
      contrato || null,
      prioridade || null,
      ky_user || null,
      potencial_credito ?? null,
      complexidade ?? null,
      regime || null,
      facilidade ?? null,
      observacao || null,
      cliente_id,
      etapa
    );
  } else {
    db.prepare(
      `INSERT INTO pipeline (cliente_id, etapa, contrato, prioridade, ky_user,
       potencial_credito, complexidade, regime, facilidade, observacao)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      cliente_id,
      etapa,
      contrato || null,
      prioridade || null,
      ky_user || null,
      potencial_credito ?? null,
      complexidade ?? null,
      regime || null,
      facilidade ?? null,
      observacao || null
    );
  }

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Atualizou pipeline cliente ID ${cliente_id} etapa ${etapa}`
  );

  return NextResponse.json({ ok: true });
}

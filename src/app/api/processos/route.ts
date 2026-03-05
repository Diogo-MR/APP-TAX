import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const clienteId = searchParams.get("cliente_id");

  const db = getDb();
  let processos;
  if (clienteId) {
    processos = db
      .prepare(
        `SELECT p.*, c.razao_social, c.cnpj FROM processos p
         JOIN clientes c ON c.id = p.cliente_id
         WHERE p.cliente_id = ? ORDER BY p.criado_em DESC`
      )
      .all(clienteId);
  } else {
    processos = db
      .prepare(
        `SELECT p.*, c.razao_social, c.cnpj FROM processos p
         JOIN clientes c ON c.id = p.cliente_id
         ORDER BY p.criado_em DESC`
      )
      .all();
  }
  return NextResponse.json(processos);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json();
  const {
    cliente_id,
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
  const result = db
    .prepare(
      `INSERT INTO processos
       (cliente_id, tipo_credito, fase, valor_recuperado, percentual_honorarios,
        honorarios_previstos, percentual_comissao, comissao_calculada, data_monetizacao, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      cliente_id,
      tipo_credito || null,
      fase || null,
      valor_recuperado || 0,
      percentual_honorarios || 0,
      honorarios_previstos,
      percentual_comissao || 0,
      comissao_calculada,
      data_monetizacao || null,
      status || "Ativo"
    );

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Criou processo para cliente ID ${cliente_id}`
  );

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}

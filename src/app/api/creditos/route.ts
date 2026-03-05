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
        `SELECT cr.*, c.razao_social, c.cnpj FROM creditos cr
         JOIN clientes c ON c.id = cr.cliente_id
         WHERE cr.cliente_id = ? ORDER BY cr.tipo, cr.esfera`
      )
      .all(clienteId);
  } else {
    rows = db
      .prepare(
        `SELECT cr.*, c.razao_social, c.cnpj FROM creditos cr
         JOIN clientes c ON c.id = cr.cliente_id
         ORDER BY c.razao_social, cr.tipo, cr.esfera`
      )
      .all();
  }
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json();
  const { cliente_id, tipo, esfera, credito_apurado, credito_utilizado, saldo, origem_etapa } =
    body;

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM creditos WHERE cliente_id = ? AND tipo = ? AND esfera = ?")
    .get(cliente_id, tipo, esfera);

  if (existing) {
    db.prepare(
      `UPDATE creditos SET credito_apurado=?, credito_utilizado=?, saldo=?, origem_etapa=?,
       atualizado_em=datetime('now') WHERE cliente_id=? AND tipo=? AND esfera=?`
    ).run(
      credito_apurado || 0,
      credito_utilizado || 0,
      saldo || 0,
      origem_etapa || null,
      cliente_id,
      tipo,
      esfera
    );
  } else {
    db.prepare(
      `INSERT INTO creditos (cliente_id, tipo, esfera, credito_apurado, credito_utilizado, saldo, origem_etapa)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      cliente_id,
      tipo,
      esfera,
      credito_apurado || 0,
      credito_utilizado || 0,
      saldo || 0,
      origem_etapa || null
    );
  }

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Atualizou crédito cliente ID ${cliente_id} ${tipo}/${esfera}`
  );

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const cliente = db.prepare("SELECT * FROM clientes WHERE id = ?").get(id);
  if (!cliente) return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
  return NextResponse.json(cliente);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { razao_social, cnpj, segmento, responsavel, status } = body;

  const db = getDb();
  db.prepare(
    "UPDATE clientes SET razao_social=?, cnpj=?, segmento=?, responsavel=?, status=? WHERE id=?"
  ).run(razao_social, cnpj || null, segmento || null, responsavel || null, status, id);

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Editou cliente ID ${id}`
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM processos WHERE cliente_id = ?").run(id);
  db.prepare("DELETE FROM pipeline WHERE cliente_id = ?").run(id);
  db.prepare("DELETE FROM creditos WHERE cliente_id = ?").run(id);
  db.prepare("DELETE FROM clientes WHERE id = ?").run(id);

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Removeu cliente ID ${id}`
  );

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const db = getDb();
  const clientes = db.prepare("SELECT * FROM clientes ORDER BY razao_social").all();
  return NextResponse.json(clientes);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json();
  const { razao_social, cnpj, segmento, responsavel, status } = body;

  if (!razao_social) {
    return NextResponse.json({ error: "Razão social é obrigatória" }, { status: 400 });
  }

  const db = getDb();

  if (cnpj) {
    const existing = db.prepare("SELECT id FROM clientes WHERE cnpj = ?").get(cnpj);
    if (existing) {
      return NextResponse.json({ error: "Já existe cliente com esse CNPJ" }, { status: 409 });
    }
  }

  const result = db
    .prepare(
      "INSERT INTO clientes (razao_social, cnpj, segmento, responsavel, status) VALUES (?, ?, ?, ?, ?)"
    )
    .run(razao_social, cnpj || null, segmento || null, responsavel || null, status || "Não Iniciado");

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Cadastrou cliente ${razao_social}`
  );

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}

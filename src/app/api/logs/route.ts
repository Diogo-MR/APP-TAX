import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const db = getDb();
  const logs = db.prepare("SELECT * FROM logs ORDER BY data DESC LIMIT 500").all();
  return NextResponse.json(logs);
}

import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const db = getDb();

  const totalClientes = (db.prepare("SELECT COUNT(*) as n FROM clientes").get() as { n: number }).n;

  const totals = db
    .prepare(
      `SELECT
        COALESCE(SUM(valor_recuperado), 0) as total_recuperado,
        COALESCE(SUM(honorarios_previstos), 0) as total_honorarios,
        COALESCE(SUM(comissao_calculada), 0) as total_comissao
       FROM processos`
    )
    .get() as { total_recuperado: number; total_honorarios: number; total_comissao: number };

  const statusData = db
    .prepare(
      `SELECT status, COUNT(*) as quantidade FROM clientes GROUP BY status ORDER BY quantidade DESC`
    )
    .all() as { status: string; quantidade: number }[];

  const receitaMensal = db
    .prepare(
      `SELECT strftime('%Y-%m', data_monetizacao) as mes,
              SUM(honorarios_previstos) as receita
       FROM processos
       WHERE data_monetizacao IS NOT NULL
       GROUP BY strftime('%Y-%m', data_monetizacao)
       ORDER BY mes`
    )
    .all() as { mes: string; receita: number }[];

  const rankingResponsavel = db
    .prepare(
      `SELECT c.responsavel, SUM(p.honorarios_previstos) as honorarios
       FROM processos p
       JOIN clientes c ON c.id = p.cliente_id
       WHERE c.responsavel IS NOT NULL
       GROUP BY c.responsavel
       ORDER BY honorarios DESC`
    )
    .all() as { responsavel: string; honorarios: number }[];

  const faseData = db
    .prepare(
      `SELECT fase, COUNT(*) as quantidade FROM processos WHERE fase IS NOT NULL GROUP BY fase`
    )
    .all() as { fase: string; quantidade: number }[];

  return NextResponse.json({
    totalClientes,
    totalRecuperado: totals.total_recuperado,
    totalHonorarios: totals.total_honorarios,
    totalComissao: totals.total_comissao,
    statusData,
    receitaMensal,
    rankingResponsavel,
    faseData,
  });
}

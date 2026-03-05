import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import * as XLSX from "xlsx";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) return NextResponse.json({ error: "Arquivo não enviado" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(buffer, { type: "buffer" });

  const db = getDb();
  let clientesProcessados = 0;
  let pipelineRegistros = 0;
  let creditosRegistros = 0;

  // Sheet: Clientes
  if (workbook.SheetNames.includes("Clientes")) {
    const sheet = workbook.Sheets["Clientes"];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

    for (const row of rows) {
      const razao = String(row["razao_social"] || row["Razão Social"] || row["RAZAO_SOCIAL"] || "").trim();
      const cnpj = String(row["cnpj"] || row["CNPJ"] || "").trim();
      const segmento = String(row["segmento"] || row["Segmento"] || "").trim();
      const responsavel = String(row["responsavel"] || row["Responsável"] || "").trim();
      const status = String(row["status"] || row["Status"] || "Não Iniciado").trim();

      if (!razao) continue;

      const existing = cnpj
        ? db.prepare("SELECT id FROM clientes WHERE cnpj = ?").get(cnpj)
        : null;

      if (!existing) {
        db.prepare(
          "INSERT INTO clientes (razao_social, cnpj, segmento, responsavel, status) VALUES (?, ?, ?, ?, ?)"
        ).run(razao, cnpj || null, segmento || null, responsavel || null, status);
        clientesProcessados++;
      }
    }
  }

  // Sheet: Pipeline
  if (workbook.SheetNames.includes("Pipeline")) {
    const sheet = workbook.Sheets["Pipeline"];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

    for (const row of rows) {
      const cnpj = String(row["cnpj"] || row["CNPJ"] || "").trim();
      const etapa = String(row["etapa"] || row["Etapa"] || "").trim();

      if (!cnpj || !etapa) continue;

      const cliente = db.prepare("SELECT id FROM clientes WHERE cnpj = ?").get(cnpj) as
        | { id: number }
        | undefined;
      if (!cliente) continue;

      const existing = db
        .prepare("SELECT id FROM pipeline WHERE cliente_id = ? AND etapa = ?")
        .get(cliente.id, etapa);

      const contrato = String(row["contrato"] || "").trim() || null;
      const prioridade = String(row["prioridade"] || "").trim() || null;
      const ky_user = String(row["ky_user"] || "").trim() || null;
      const potencial = Number(row["potencial_credito"]) || null;
      const complexidade = Number(row["complexidade"]) || null;
      const regime = String(row["regime"] || "").trim() || null;
      const facilidade = Number(row["facilidade"]) || null;
      const observacao = String(row["observacao"] || "").trim() || null;

      if (existing) {
        db.prepare(
          `UPDATE pipeline SET contrato=?, prioridade=?, ky_user=?, potencial_credito=?,
           complexidade=?, regime=?, facilidade=?, observacao=?, atualizado_em=datetime('now')
           WHERE cliente_id=? AND etapa=?`
        ).run(contrato, prioridade, ky_user, potencial, complexidade, regime, facilidade, observacao, cliente.id, etapa);
      } else {
        db.prepare(
          `INSERT INTO pipeline (cliente_id, etapa, contrato, prioridade, ky_user,
           potencial_credito, complexidade, regime, facilidade, observacao)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(cliente.id, etapa, contrato, prioridade, ky_user, potencial, complexidade, regime, facilidade, observacao);
      }
      pipelineRegistros++;
    }
  }

  // Sheet: Creditos
  if (workbook.SheetNames.includes("Creditos") || workbook.SheetNames.includes("Créditos")) {
    const sheetName = workbook.SheetNames.includes("Creditos") ? "Creditos" : "Créditos";
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

    for (const row of rows) {
      const cnpj = String(row["cnpj"] || row["CNPJ"] || "").trim();
      const tipo = String(row["tipo"] || row["Tipo"] || "").trim();
      const esfera = String(row["esfera"] || row["Esfera"] || "").trim();

      if (!cnpj || !tipo || !esfera) continue;

      const cliente = db.prepare("SELECT id FROM clientes WHERE cnpj = ?").get(cnpj) as
        | { id: number }
        | undefined;
      if (!cliente) continue;

      const apurado = Number(row["credito_apurado"]) || 0;
      const utilizado = Number(row["credito_utilizado"]) || 0;
      const saldo = Number(row["saldo"]) || 0;
      const origem = String(row["origem_etapa"] || "").trim() || null;

      const existing = db
        .prepare("SELECT id FROM creditos WHERE cliente_id = ? AND tipo = ? AND esfera = ?")
        .get(cliente.id, tipo, esfera);

      if (existing) {
        db.prepare(
          `UPDATE creditos SET credito_apurado=?, credito_utilizado=?, saldo=?, origem_etapa=?,
           atualizado_em=datetime('now') WHERE cliente_id=? AND tipo=? AND esfera=?`
        ).run(apurado, utilizado, saldo, origem, cliente.id, tipo, esfera);
      } else {
        db.prepare(
          `INSERT INTO creditos (cliente_id, tipo, esfera, credito_apurado, credito_utilizado, saldo, origem_etapa)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(cliente.id, tipo, esfera, apurado, utilizado, saldo, origem);
      }
      creditosRegistros++;
    }
  }

  db.prepare("INSERT INTO logs (usuario, acao) VALUES (?, ?)").run(
    session.usuario,
    `Importou planilha: ${clientesProcessados} clientes, ${pipelineRegistros} pipeline, ${creditosRegistros} créditos`
  );

  return NextResponse.json({ clientesProcessados, pipelineRegistros, creditosRegistros });
}

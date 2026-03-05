import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "crm_tributario.db");

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initSchema(_db);
  }
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      razao_social TEXT NOT NULL,
      cnpj TEXT UNIQUE,
      segmento TEXT,
      responsavel TEXT,
      status TEXT DEFAULT 'Não Iniciado',
      criado_em TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS processos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL REFERENCES clientes(id),
      tipo_credito TEXT,
      fase TEXT,
      valor_recuperado REAL DEFAULT 0,
      percentual_honorarios REAL DEFAULT 0,
      honorarios_previstos REAL DEFAULT 0,
      percentual_comissao REAL DEFAULT 0,
      comissao_calculada REAL DEFAULT 0,
      data_monetizacao TEXT,
      status TEXT DEFAULT 'Ativo',
      criado_em TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pipeline (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL REFERENCES clientes(id),
      etapa TEXT NOT NULL,
      contrato TEXT,
      prioridade TEXT,
      ky_user TEXT,
      potencial_credito REAL,
      complexidade REAL,
      regime TEXT,
      facilidade REAL,
      observacao TEXT,
      atualizado_em TEXT DEFAULT (datetime('now')),
      UNIQUE(cliente_id, etapa)
    );

    CREATE TABLE IF NOT EXISTS creditos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL REFERENCES clientes(id),
      tipo TEXT NOT NULL,
      esfera TEXT NOT NULL,
      credito_apurado REAL DEFAULT 0,
      credito_utilizado REAL DEFAULT 0,
      saldo REAL DEFAULT 0,
      origem_etapa TEXT,
      atualizado_em TEXT DEFAULT (datetime('now')),
      UNIQUE(cliente_id, tipo, esfera)
    );

    CREATE TABLE IF NOT EXISTS metas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mes TEXT UNIQUE NOT NULL,
      valor_meta REAL DEFAULT 0,
      criado_em TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT NOT NULL,
      acao TEXT NOT NULL,
      data TEXT DEFAULT (datetime('now'))
    );
  `);
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Cliente {
  id: number;
  razao_social: string;
  cnpj: string | null;
  segmento: string | null;
  responsavel: string | null;
  status: string;
  criado_em: string;
}

export interface Processo {
  id: number;
  cliente_id: number;
  tipo_credito: string | null;
  fase: string | null;
  valor_recuperado: number;
  percentual_honorarios: number;
  honorarios_previstos: number;
  percentual_comissao: number;
  comissao_calculada: number;
  data_monetizacao: string | null;
  status: string;
  criado_em: string;
}

export interface Pipeline {
  id: number;
  cliente_id: number;
  etapa: string;
  contrato: string | null;
  prioridade: string | null;
  ky_user: string | null;
  potencial_credito: number | null;
  complexidade: number | null;
  regime: string | null;
  facilidade: number | null;
  observacao: string | null;
  atualizado_em: string;
}

export interface Credito {
  id: number;
  cliente_id: number;
  tipo: string;
  esfera: string;
  credito_apurado: number;
  credito_utilizado: number;
  saldo: number;
  origem_etapa: string | null;
  atualizado_em: string;
}

export interface Meta {
  id: number;
  mes: string;
  valor_meta: number;
  criado_em: string;
}

export interface Log {
  id: number;
  usuario: string;
  acao: string;
  data: string;
}

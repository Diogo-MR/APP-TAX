"use client";

import { useState, useRef } from "react";
import { Upload, CheckCircle, AlertCircle, FileSpreadsheet } from "lucide-react";

interface ImportResult {
  clientesProcessados: number;
  pipelineRegistros: number;
  creditosRegistros: number;
}

export default function Administracao() {
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setResult(null);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/importar", {
      method: "POST",
      body: formData,
    });

    setImporting(false);

    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Erro na importação");
      return;
    }

    const data = await res.json();
    setResult(data);

    // Reset input
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Administração</h1>
        <p className="text-slate-400 text-sm mt-1">Importação de dados e configurações do sistema</p>
      </div>

      {/* Import section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="text-white font-semibold flex items-center gap-2">
            <FileSpreadsheet size={18} className="text-blue-400" />
            Importação de Planilha
          </h3>
          <p className="text-slate-400 text-sm mt-1">
            Importe dados de clientes, pipeline e créditos via planilha Excel (.xlsx)
          </p>
        </div>

        {/* Format guide */}
        <div className="bg-slate-800/50 rounded-lg p-4 space-y-3">
          <p className="text-slate-300 text-sm font-medium">Formato esperado da planilha:</p>
          <div className="space-y-2 text-xs text-slate-400">
            <div>
              <span className="text-blue-400 font-medium">Aba &quot;Clientes&quot;:</span>{" "}
              razao_social, cnpj, segmento, responsavel, status
            </div>
            <div>
              <span className="text-purple-400 font-medium">Aba &quot;Pipeline&quot;:</span>{" "}
              cnpj, etapa, contrato, prioridade, ky_user, potencial_credito, complexidade, regime, facilidade, observacao
            </div>
            <div>
              <span className="text-emerald-400 font-medium">Aba &quot;Creditos&quot;:</span>{" "}
              cnpj, tipo, esfera, credito_apurado, credito_utilizado, saldo, origem_etapa
            </div>
          </div>
        </div>

        {/* Upload area */}
        <div
          className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl p-8 text-center cursor-pointer transition-colors"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={32} className="mx-auto text-slate-500 mb-3" />
          <p className="text-slate-300 font-medium">Clique para selecionar o arquivo</p>
          <p className="text-slate-500 text-sm mt-1">Suporta arquivos .xlsx</p>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx"
            onChange={handleImport}
            className="hidden"
          />
        </div>

        {importing && (
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg px-4 py-3 text-blue-400 text-sm flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            Importando dados...
          </div>
        )}

        {result && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-medium">
              <CheckCircle size={16} />
              Importação concluída com sucesso!
            </div>
            <div className="grid grid-cols-3 gap-3 mt-3">
              {[
                { label: "Clientes", value: result.clientesProcessados, color: "text-blue-400" },
                { label: "Pipeline", value: result.pipelineRegistros, color: "text-purple-400" },
                { label: "Créditos", value: result.creditosRegistros, color: "text-emerald-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-slate-800/50 rounded-lg p-3 text-center">
                  <p className={`text-xl font-bold ${color}`}>{value}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
      </div>

      {/* System info */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-white font-semibold mb-4">Informações do Sistema</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Versão</span>
            <span className="text-slate-300">CRM Tributário v2.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Framework</span>
            <span className="text-slate-300">Next.js 16 + TypeScript</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Banco de Dados</span>
            <span className="text-slate-300">SQLite (better-sqlite3)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Senha padrão</span>
            <span className="text-slate-300 font-mono">admin123</span>
          </div>
        </div>
        <p className="text-slate-500 text-xs mt-4">
          Para alterar a senha, defina a variável de ambiente <code className="text-slate-400">SENHA_GERAL</code>.
        </p>
      </div>
    </div>
  );
}

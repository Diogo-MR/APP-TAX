"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

interface Log {
  id: number;
  usuario: string;
  acao: string;
  data: string;
}

export default function Registros() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/logs")
      .then((r) => r.json())
      .then((d: Log[]) => {
        setLogs(d);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetch("/api/logs")
      .then((r) => r.json())
      .then((d: Log[]) => {
        setLogs(d);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Registros de Atividade</h1>
          <p className="text-slate-400 text-sm mt-1">Log de todas as ações realizadas no sistema</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-600 px-3 py-2 rounded-lg text-sm transition-colors"
        >
          <RefreshCw size={15} />
          Atualizar
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left px-4 py-3 text-slate-400 font-medium">#</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Usuário</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Ação</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Data/Hora</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-slate-500">Carregando...</td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-slate-500">Nenhum registro encontrado</td>
              </tr>
            ) : (
              logs.map((l, i) => (
                <tr key={l.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">{l.usuario[0]?.toUpperCase()}</span>
                      </div>
                      <span className="text-slate-300">{l.usuario}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{l.acao}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs font-mono">{l.data}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

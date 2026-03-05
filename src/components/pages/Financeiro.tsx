"use client";

import { useEffect, useState } from "react";
import { DollarSign, TrendingUp, Award } from "lucide-react";

interface Processo {
  id: number;
  razao_social: string;
  tipo_credito: string | null;
  fase: string | null;
  valor_recuperado: number;
  honorarios_previstos: number;
  comissao_calculada: number;
  data_monetizacao: string | null;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Financeiro() {
  const [processos, setProcessos] = useState<Processo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/processos")
      .then((r) => r.json())
      .then((d) => {
        setProcessos(d);
        setLoading(false);
      });
  }, []);

  const totalHonorarios = processos.reduce((s, p) => s + p.honorarios_previstos, 0);
  const totalComissao = processos.reduce((s, p) => s + p.comissao_calculada, 0);
  const totalRecuperado = processos.reduce((s, p) => s + p.valor_recuperado, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Controle Financeiro</h1>
        <p className="text-slate-400 text-sm mt-1">Visão consolidada de honorários e comissões</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <TrendingUp size={20} className="text-blue-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Valor Recuperado</p>
              <p className="text-white text-xl font-bold">{fmt(totalRecuperado)}</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
              <DollarSign size={20} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Honorários</p>
              <p className="text-white text-xl font-bold">{fmt(totalHonorarios)}</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-500/10 rounded-lg border border-orange-500/20">
              <Award size={20} className="text-orange-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Comissão</p>
              <p className="text-white text-xl font-bold">{fmt(totalComissao)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Cliente</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Tipo</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Fase</th>
              <th className="text-right px-4 py-3 text-slate-400 font-medium">Valor Rec.</th>
              <th className="text-right px-4 py-3 text-slate-400 font-medium">Honorários</th>
              <th className="text-right px-4 py-3 text-slate-400 font-medium">Comissão</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Monetização</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-slate-500">Carregando...</td>
              </tr>
            ) : processos.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-slate-500">Nenhum processo cadastrado</td>
              </tr>
            ) : (
              processos.map((p) => (
                <tr key={p.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{p.razao_social}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded text-xs">{p.tipo_credito}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{p.fase}</td>
                  <td className="px-4 py-3 text-right text-slate-300">{fmt(p.valor_recuperado)}</td>
                  <td className="px-4 py-3 text-right text-emerald-400 font-medium">{fmt(p.honorarios_previstos)}</td>
                  <td className="px-4 py-3 text-right text-orange-400 font-medium">{fmt(p.comissao_calculada)}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{p.data_monetizacao || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
          {processos.length > 0 && (
            <tfoot>
              <tr className="border-t border-slate-700 bg-slate-800/50">
                <td colSpan={3} className="px-4 py-3 text-slate-300 font-semibold">Total</td>
                <td className="px-4 py-3 text-right text-slate-300 font-semibold">{fmt(totalRecuperado)}</td>
                <td className="px-4 py-3 text-right text-emerald-400 font-semibold">{fmt(totalHonorarios)}</td>
                <td className="px-4 py-3 text-right text-orange-400 font-semibold">{fmt(totalComissao)}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

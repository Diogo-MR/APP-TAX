"use client";

import { useEffect, useState } from "react";
import { Save, CheckCircle } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface Meta {
  id: number;
  mes: string;
  valor_meta: number;
}

interface ReceitaMes {
  mes: string;
  receita: number;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Metas() {
  const [metas, setMetas] = useState<Meta[]>([]);
  const [receitas, setReceitas] = useState<ReceitaMes[]>([]);
  const [mes, setMes] = useState(() => new Date().toISOString().slice(0, 7));
  const [valorMeta, setValorMeta] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const loadMetas = () => {
    fetch("/api/metas")
      .then((r) => r.json())
      .then(setMetas);
  };

  const loadReceitas = () => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setReceitas(d.receitaMensal || []));
  };

  useEffect(() => {
    loadMetas();
    loadReceitas();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/metas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mes, valor_meta: Number(valorMeta) || 0 }),
    });
    setSaving(false);
    setSuccess(true);
    loadMetas();
    setTimeout(() => setSuccess(false), 2000);
  };

  // Merge metas + receitas
  const chartData = metas.map((m) => {
    const r = receitas.find((x) => x.mes === m.mes);
    return {
      mes: m.mes,
      Meta: m.valor_meta,
      Receita: r?.receita || 0,
    };
  });

  const mesAtual = new Date().toISOString().slice(0, 7);
  const metaAtual = metas.find((m) => m.mes === mesAtual);
  const receitaAtual = receitas.find((r) => r.mes === mesAtual);
  const percentual = metaAtual && metaAtual.valor_meta > 0
    ? ((receitaAtual?.receita || 0) / metaAtual.valor_meta) * 100
    : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Gestão de Metas</h1>
        <p className="text-slate-400 text-sm mt-1">Defina e acompanhe metas mensais de receita</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-white font-semibold">Definir Meta</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Mês (YYYY-MM)</label>
              <input
                type="month"
                value={mes}
                onChange={(e) => setMes(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Valor da Meta (R$)</label>
              <input
                type="number"
                value={valorMeta}
                onChange={(e) => setValorMeta(e.target.value)}
                min="0"
                step="0.01"
                placeholder="0,00"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle size={14} />
                Meta salva!
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Save size={15} />
              {saving ? "Salvando..." : "Salvar Meta"}
            </button>
          </form>

          {/* Current month indicator */}
          {percentual !== null && (
            <div className="mt-4 pt-4 border-t border-slate-800">
              <p className="text-slate-400 text-xs mb-2">Performance do mês atual</p>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Meta</span>
                  <span className="text-white">{fmt(metaAtual?.valor_meta || 0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Receita</span>
                  <span className="text-white">{fmt(receitaAtual?.receita || 0)}</span>
                </div>
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-400">% Atingido</span>
                  <span className={percentual >= 100 ? "text-emerald-400" : percentual >= 70 ? "text-yellow-400" : "text-red-400"}>
                    {percentual.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="mt-2 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${percentual >= 100 ? "bg-emerald-500" : percentual >= 70 ? "bg-yellow-500" : "bg-red-500"}`}
                  style={{ width: `${Math.min(percentual, 100)}%` }}
                />
              </div>
              <p className={`text-xs mt-2 ${percentual >= 100 ? "text-emerald-400" : percentual >= 70 ? "text-yellow-400" : "text-red-400"}`}>
                {percentual >= 100 ? "🟢 Meta atingida!" : percentual >= 70 ? "🟡 Atenção: abaixo da meta" : "🔴 Abaixo do esperado"}
              </p>
            </div>
          )}
        </div>

        {/* Chart + Table */}
        <div className="lg:col-span-2 space-y-4">
          {chartData.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-4">Meta vs Realizado</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="mes" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8 }}
                    labelStyle={{ color: "#e2e8f0" }}
                    formatter={(v: number | undefined) => [fmt(v ?? 0)]}
                  />
                  <Legend />
                  <Bar dataKey="Meta" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Receita" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">Mês</th>
                  <th className="text-right px-4 py-3 text-slate-400 font-medium">Meta</th>
                  <th className="text-right px-4 py-3 text-slate-400 font-medium">Receita</th>
                  <th className="text-right px-4 py-3 text-slate-400 font-medium">Diferença</th>
                  <th className="text-right px-4 py-3 text-slate-400 font-medium">% Atingido</th>
                </tr>
              </thead>
              <tbody>
                {metas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-slate-500">Nenhuma meta cadastrada</td>
                  </tr>
                ) : (
                  metas.map((m) => {
                    const r = receitas.find((x) => x.mes === m.mes);
                    const rec = r?.receita || 0;
                    const diff = rec - m.valor_meta;
                    const pct = m.valor_meta > 0 ? (rec / m.valor_meta) * 100 : 0;
                    return (
                      <tr key={m.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 text-white font-medium">{m.mes}</td>
                        <td className="px-4 py-3 text-right text-slate-300">{fmt(m.valor_meta)}</td>
                        <td className="px-4 py-3 text-right text-emerald-400">{fmt(rec)}</td>
                        <td className={`px-4 py-3 text-right font-medium ${diff >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {diff >= 0 ? "+" : ""}{fmt(diff)}
                        </td>
                        <td className={`px-4 py-3 text-right font-medium ${pct >= 100 ? "text-emerald-400" : pct >= 70 ? "text-yellow-400" : "text-red-400"}`}>
                          {pct.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

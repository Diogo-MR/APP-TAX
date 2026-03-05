"use client";

import { useEffect, useState } from "react";
import { Save, CheckCircle } from "lucide-react";

interface Cliente {
  id: number;
  razao_social: string;
  cnpj: string | null;
}

interface PipelineRow {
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

const ETAPAS = ["NAO_INICIADO", "INICIADO", "ANALISE_CONCLUIDA", "MONETIZAR", "CANCELADO"];
const ETAPA_COLORS: Record<string, string> = {
  NAO_INICIADO: "bg-slate-700 text-slate-300",
  INICIADO: "bg-blue-500/20 text-blue-300",
  ANALISE_CONCLUIDA: "bg-purple-500/20 text-purple-300",
  MONETIZAR: "bg-emerald-500/20 text-emerald-300",
  CANCELADO: "bg-red-500/20 text-red-300",
};

export default function PipelinePage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [etapa, setEtapa] = useState(ETAPAS[0]);
  const [historico, setHistorico] = useState<PipelineRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    contrato: "",
    prioridade: "",
    ky_user: "",
    potencial_credito: "",
    complexidade: "",
    regime: "",
    facilidade: "",
    observacao: "",
  });

  useEffect(() => {
    fetch("/api/clientes")
      .then((r) => r.json())
      .then((d) => {
        setClientes(d);
        if (d.length > 0) setSelectedId(d[0].id);
      });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    fetch(`/api/pipeline?cliente_id=${selectedId}`)
      .then((r) => r.json())
      .then((rows: PipelineRow[]) => {
        setHistorico(rows);
        const existing = rows.find((r) => r.etapa === etapa);
        if (existing) {
          setForm({
            contrato: existing.contrato || "",
            prioridade: existing.prioridade || "",
            ky_user: existing.ky_user || "",
            potencial_credito: existing.potencial_credito != null ? String(existing.potencial_credito) : "",
            complexidade: existing.complexidade != null ? String(existing.complexidade) : "",
            regime: existing.regime || "",
            facilidade: existing.facilidade != null ? String(existing.facilidade) : "",
            observacao: existing.observacao || "",
          });
        } else {
          setForm({ contrato: "", prioridade: "", ky_user: "", potencial_credito: "", complexidade: "", regime: "", facilidade: "", observacao: "" });
        }
      });
  }, [selectedId, etapa]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    await fetch("/api/pipeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cliente_id: selectedId,
        etapa,
        contrato: form.contrato || null,
        prioridade: form.prioridade || null,
        ky_user: form.ky_user || null,
        potencial_credito: form.potencial_credito ? Number(form.potencial_credito) : null,
        complexidade: form.complexidade ? Number(form.complexidade) : null,
        regime: form.regime || null,
        facilidade: form.facilidade ? Number(form.facilidade) : null,
        observacao: form.observacao || null,
      }),
    });
    setSaving(false);
    setSuccess(true);
    // Refresh historico
    const rows = await fetch(`/api/pipeline?cliente_id=${selectedId}`).then((r) => r.json());
    setHistorico(rows);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Pipeline</h1>
        <p className="text-slate-400 text-sm mt-1">Etapas e scores por cliente</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Form */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Cliente</label>
            <select
              value={selectedId || ""}
              onChange={(e) => setSelectedId(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            >
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.razao_social}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Etapa</label>
            <select
              value={etapa}
              onChange={(e) => setEtapa(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            >
              {ETAPAS.map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {[
              { name: "contrato", label: "Contrato" },
              { name: "prioridade", label: "Prioridade" },
              { name: "ky_user", label: "KY User" },
              { name: "regime", label: "Regime" },
            ].map(({ name, label }) => (
              <div key={name}>
                <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
                <input
                  name={name}
                  value={form[name as keyof typeof form]}
                  onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}

            {[
              { name: "potencial_credito", label: "Potencial (1-5)" },
              { name: "complexidade", label: "Complexidade (1-5)" },
              { name: "facilidade", label: "Facilidade (1-5)" },
            ].map(({ name, label }) => (
              <div key={name}>
                <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
                <input
                  type="number"
                  name={name}
                  value={form[name as keyof typeof form]}
                  onChange={handleChange}
                  min="0"
                  max="5"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Observação</label>
              <textarea
                name="observacao"
                value={form.observacao}
                onChange={handleChange}
                rows={3}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle size={14} />
                Pipeline atualizado!
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Save size={15} />
              {saving ? "Salvando..." : "Salvar Pipeline"}
            </button>
          </form>
        </div>

        {/* History */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800">
            <h3 className="text-white font-semibold">Histórico do Cliente</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Etapa</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Contrato</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Prioridade</th>
                <th className="text-center px-4 py-3 text-slate-400 font-medium">Potencial</th>
                <th className="text-center px-4 py-3 text-slate-400 font-medium">Complexidade</th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">Atualizado</th>
              </tr>
            </thead>
            <tbody>
              {historico.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-500">
                    Sem registros no pipeline
                  </td>
                </tr>
              ) : (
                historico.map((h) => (
                  <tr key={h.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ETAPA_COLORS[h.etapa] || "bg-slate-700 text-slate-300"}`}>
                        {h.etapa}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{h.contrato || "—"}</td>
                    <td className="px-4 py-3 text-slate-300">{h.prioridade || "—"}</td>
                    <td className="px-4 py-3 text-center text-slate-300">{h.potencial_credito ?? "—"}</td>
                    <td className="px-4 py-3 text-center text-slate-300">{h.complexidade ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{h.atualizado_em}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

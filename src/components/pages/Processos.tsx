"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, CheckCircle } from "lucide-react";

interface Cliente {
  id: number;
  razao_social: string;
  cnpj: string | null;
}

interface Processo {
  id: number;
  cliente_id: number;
  razao_social: string;
  tipo_credito: string | null;
  fase: string | null;
  valor_recuperado: number;
  percentual_honorarios: number;
  honorarios_previstos: number;
  percentual_comissao: number;
  comissao_calculada: number;
  data_monetizacao: string | null;
  status: string;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const TIPOS = ["ICMS", "IPI", "PIS/COFINS", "IRPJ", "Outros"];
const FASES = ["Diagnóstico", "Levantamento", "Habilitação", "Compensação", "Finalizado"];

export default function Processos() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [processos, setProcessos] = useState<Processo[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    cliente_id: "",
    tipo_credito: "ICMS",
    fase: "Diagnóstico",
    valor_recuperado: "",
    percentual_honorarios: "",
    percentual_comissao: "",
    data_monetizacao: "",
    status: "Ativo",
  });

  const load = () => {
    fetch("/api/processos")
      .then((r) => r.json())
      .then(setProcessos);
  };

  useEffect(() => {
    fetch("/api/clientes")
      .then((r) => r.json())
      .then((d) => {
        setClientes(d);
        if (d.length > 0) setForm((f) => ({ ...f, cliente_id: String(d[0].id) }));
      });
    load();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/processos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        cliente_id: Number(form.cliente_id),
        valor_recuperado: Number(form.valor_recuperado) || 0,
        percentual_honorarios: Number(form.percentual_honorarios) || 0,
        percentual_comissao: Number(form.percentual_comissao) || 0,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      setError("Erro ao salvar processo");
      return;
    }
    setSuccess(true);
    setShowForm(false);
    load();
    setTimeout(() => setSuccess(false), 2000);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remover este processo?")) return;
    await fetch(`/api/processos/${id}`, { method: "DELETE" });
    load();
  };

  const honorarios = (Number(form.valor_recuperado) || 0) * ((Number(form.percentual_honorarios) || 0) / 100);
  const comissao = honorarios * ((Number(form.percentual_comissao) || 0) / 100);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestão de Processos</h1>
          <p className="text-slate-400 text-sm mt-1">{processos.length} processos cadastrados</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Novo Processo
        </button>
      </div>

      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3 text-emerald-400 text-sm flex items-center gap-2">
          <CheckCircle size={16} />
          Processo salvo com sucesso!
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Novo Processo</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Cliente</label>
                <select
                  name="cliente_id"
                  value={form.cliente_id}
                  onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.razao_social} {c.cnpj ? `(${c.cnpj})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Tipo de Crédito</label>
                <select
                  name="tipo_credito"
                  value={form.tipo_credito}
                  onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {TIPOS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Fase</label>
                <select
                  name="fase"
                  value={form.fase}
                  onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {FASES.map((f) => <option key={f}>{f}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Data de Monetização</label>
                <input
                  type="date"
                  name="data_monetizacao"
                  value={form.data_monetizacao}
                  onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Valor Recuperado (R$)</label>
                <input
                  type="number"
                  name="valor_recuperado"
                  value={form.valor_recuperado}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">% Honorários</label>
                <input
                  type="number"
                  name="percentual_honorarios"
                  value={form.percentual_honorarios}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="0"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">% Comissão</label>
                <input
                  type="number"
                  name="percentual_comissao"
                  value={form.percentual_comissao}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="0"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Preview */}
            {(honorarios > 0 || comissao > 0) && (
              <div className="bg-slate-800/50 rounded-lg p-3 flex gap-6 text-sm">
                <div>
                  <span className="text-slate-400">Honorários: </span>
                  <span className="text-emerald-400 font-medium">{fmt(honorarios)}</span>
                </div>
                <div>
                  <span className="text-slate-400">Comissão: </span>
                  <span className="text-orange-400 font-medium">{fmt(comissao)}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                {saving ? "Salvando..." : "Salvar Processo"}
              </button>
            </div>
          </form>
        </div>
      )}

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
              <th className="text-right px-4 py-3 text-slate-400 font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {processos.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-10 text-slate-500">
                  Nenhum processo cadastrado
                </td>
              </tr>
            ) : (
              processos.map((p) => (
                <tr key={p.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{p.razao_social}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded text-xs">
                      {p.tipo_credito}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{p.fase}</td>
                  <td className="px-4 py-3 text-right text-slate-300">{fmt(p.valor_recuperado)}</td>
                  <td className="px-4 py-3 text-right text-emerald-400">{fmt(p.honorarios_previstos)}</td>
                  <td className="px-4 py-3 text-right text-orange-400">{fmt(p.comissao_calculada)}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{p.data_monetizacao || "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

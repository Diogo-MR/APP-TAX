"use client";

import { useEffect, useState } from "react";
import { Save, CheckCircle } from "lucide-react";

interface Cliente {
  id: number;
  razao_social: string;
  cnpj: string | null;
}

interface CreditoRow {
  id: number;
  tipo: string;
  esfera: string;
  credito_apurado: number;
  credito_utilizado: number;
  saldo: number;
  origem_etapa: string | null;
  atualizado_em: string;
}

const TIPOS = ["PIS_COFINS", "ICMS", "IPI", "ADMIN_TOTAL", "TOTAL"];
const ESFERAS = ["ADM", "JUD", "GERAL"];

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Creditos() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [tipo, setTipo] = useState(TIPOS[0]);
  const [esfera, setEsfera] = useState(ESFERAS[0]);
  const [todos, setTodos] = useState<CreditoRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    credito_apurado: "",
    credito_utilizado: "",
    saldo: "",
    origem_etapa: "",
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
    fetch(`/api/creditos?cliente_id=${selectedId}`)
      .then((r) => r.json())
      .then((rows: CreditoRow[]) => {
        setTodos(rows);
        const existing = rows.find((r) => r.tipo === tipo && r.esfera === esfera);
        if (existing) {
          setForm({
            credito_apurado: String(existing.credito_apurado),
            credito_utilizado: String(existing.credito_utilizado),
            saldo: String(existing.saldo),
            origem_etapa: existing.origem_etapa || "",
          });
        } else {
          setForm({ credito_apurado: "", credito_utilizado: "", saldo: "", origem_etapa: "" });
        }
      });
  }, [selectedId, tipo, esfera]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    await fetch("/api/creditos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cliente_id: selectedId,
        tipo,
        esfera,
        credito_apurado: Number(form.credito_apurado) || 0,
        credito_utilizado: Number(form.credito_utilizado) || 0,
        saldo: Number(form.saldo) || 0,
        origem_etapa: form.origem_etapa || null,
      }),
    });
    setSaving(false);
    setSuccess(true);
    const rows = await fetch(`/api/creditos?cliente_id=${selectedId}`).then((r) => r.json());
    setTodos(rows);
    setTimeout(() => setSuccess(false), 2000);
  };

  const totalApurado = todos.reduce((s, r) => s + r.credito_apurado, 0);
  const totalUtilizado = todos.reduce((s, r) => s + r.credito_utilizado, 0);
  const totalSaldo = todos.reduce((s, r) => s + r.saldo, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Créditos Tributários</h1>
        <p className="text-slate-400 text-sm mt-1">Apurado / Utilizado / Saldo por cliente</p>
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Tipo</label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              >
                {TIPOS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Esfera</label>
              <select
                value={esfera}
                onChange={(e) => setEsfera(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              >
                {ESFERAS.map((e) => <option key={e}>{e}</option>)}
              </select>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {[
              { name: "credito_apurado", label: "Crédito Apurado (R$)" },
              { name: "credito_utilizado", label: "Crédito Utilizado (R$)" },
              { name: "saldo", label: "Saldo (R$)" },
            ].map(({ name, label }) => (
              <div key={name}>
                <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
                <input
                  type="number"
                  name={name}
                  value={form[name as keyof typeof form]}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Origem/Etapa</label>
              <input
                name="origem_etapa"
                value={form.origem_etapa}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle size={14} />
                Crédito atualizado!
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Save size={15} />
              {saving ? "Salvando..." : "Salvar Crédito"}
            </button>
          </form>
        </div>

        {/* Table */}
        <div className="lg:col-span-2 space-y-4">
          {/* Totals */}
          {todos.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Total Apurado", value: totalApurado, color: "text-blue-400" },
                { label: "Total Utilizado", value: totalUtilizado, color: "text-orange-400" },
                { label: "Saldo Total", value: totalSaldo, color: "text-emerald-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <p className="text-slate-400 text-xs">{label}</p>
                  <p className={`text-lg font-bold mt-1 ${color}`}>{fmt(value)}</p>
                </div>
              ))}
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">Tipo</th>
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">Esfera</th>
                  <th className="text-right px-4 py-3 text-slate-400 font-medium">Apurado</th>
                  <th className="text-right px-4 py-3 text-slate-400 font-medium">Utilizado</th>
                  <th className="text-right px-4 py-3 text-slate-400 font-medium">Saldo</th>
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">Origem</th>
                </tr>
              </thead>
              <tbody>
                {todos.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-500">
                      Sem créditos cadastrados
                    </td>
                  </tr>
                ) : (
                  todos.map((c) => (
                    <tr key={c.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3">
                        <span className="bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded text-xs">{c.tipo}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{c.esfera}</td>
                      <td className="px-4 py-3 text-right text-blue-400">{fmt(c.credito_apurado)}</td>
                      <td className="px-4 py-3 text-right text-orange-400">{fmt(c.credito_utilizado)}</td>
                      <td className="px-4 py-3 text-right text-emerald-400">{fmt(c.saldo)}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{c.origem_etapa || "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

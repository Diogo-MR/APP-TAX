"use client";

import { useEffect, useState } from "react";
import { Save, CheckCircle } from "lucide-react";

interface Cliente {
  id: number;
  razao_social: string;
  cnpj: string | null;
  segmento: string | null;
  responsavel: string | null;
  status: string;
}

export default function EditarCliente() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState({
    razao_social: "",
    cnpj: "",
    segmento: "",
    responsavel: "",
    status: "Não Iniciado",
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const selectCliente = (c: Cliente) => {
    setSelectedId(c.id);
    setForm({
      razao_social: c.razao_social,
      cnpj: c.cnpj || "",
      segmento: c.segmento || "",
      responsavel: c.responsavel || "",
      status: c.status,
    });
    setSuccess(false);
    setError("");
  };

  useEffect(() => {
    fetch("/api/clientes")
      .then((r) => r.json())
      .then((d: Cliente[]) => {
        setClientes(d);
        if (d.length > 0) {
          selectCliente(d[0]);
        }
      });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    const res = await fetch(`/api/clientes/${selectedId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      setError("Erro ao salvar");
      return;
    }
    setSuccess(true);
    // Refresh list
    const updated = await fetch("/api/clientes").then((r) => r.json());
    setClientes(updated);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Editar Cliente</h1>
        <p className="text-slate-400 text-sm mt-1">Atualize os dados de um cliente existente</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        {/* Select client */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Selecionar Cliente
          </label>
          <select
            value={selectedId || ""}
            onChange={(e) => {
              const c = clientes.find((x) => x.id === Number(e.target.value));
              if (c) selectCliente(c);
            }}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.razao_social} {c.cnpj ? `(${c.cnpj})` : ""}
              </option>
            ))}
          </select>
        </div>

        <hr className="border-slate-800" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Razão Social <span className="text-red-400">*</span>
              </label>
              <input
                name="razao_social"
                value={form.razao_social}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">CNPJ</label>
              <input
                name="cnpj"
                value={form.cnpj}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Segmento</label>
              <input
                name="segmento"
                value={form.segmento}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Responsável</label>
              <input
                name="responsavel"
                value={form.responsavel}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option>Não Iniciado</option>
                <option>Em Andamento</option>
                <option>Concluído</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3 text-emerald-400 text-sm flex items-center gap-2">
              <CheckCircle size={16} />
              Cliente atualizado com sucesso!
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving || !selectedId}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Save size={16} />
              {saving ? "Salvando..." : "Salvar Alterações"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

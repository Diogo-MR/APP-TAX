"use client";

import { useEffect, useState } from "react";
import { Search, Plus, Trash2, Edit } from "lucide-react";

interface Cliente {
  id: number;
  razao_social: string;
  cnpj: string | null;
  segmento: string | null;
  responsavel: string | null;
  status: string;
  criado_em: string;
}

const STATUS_COLORS: Record<string, string> = {
  "Não Iniciado": "bg-slate-700 text-slate-300",
  "Em Andamento": "bg-blue-500/20 text-blue-300",
  Concluído: "bg-emerald-500/20 text-emerald-300",
};

interface ClientesProps {
  onEdit?: () => void;
}

export default function Clientes({ onEdit }: ClientesProps) {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    fetch("/api/clientes")
      .then((r) => r.json())
      .then((d) => {
        setClientes(d);
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: number, nome: string) => {
    if (!confirm(`Remover cliente "${nome}"? Todos os dados relacionados serão excluídos.`)) return;
    await fetch(`/api/clientes/${id}`, { method: "DELETE" });
    load();
  };

  const filtered = clientes.filter(
    (c) =>
      c.razao_social.toLowerCase().includes(search.toLowerCase()) ||
      (c.cnpj || "").includes(search) ||
      (c.responsavel || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Clientes</h1>
          <p className="text-slate-400 text-sm mt-1">{clientes.length} clientes cadastrados</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Buscar por nome, CNPJ ou responsável..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left px-4 py-3 text-slate-400 font-medium">#</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Cliente</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">CNPJ</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Segmento</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Responsável</th>
              <th className="text-left px-4 py-3 text-slate-400 font-medium">Status</th>
              <th className="text-right px-4 py-3 text-slate-400 font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-slate-500">
                  Carregando...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-slate-500">
                  Nenhum cliente encontrado
                </td>
              </tr>
            ) : (
              filtered.map((c, i) => (
                <tr key={c.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                  <td className="px-4 py-3 text-white font-medium">{c.razao_social}</td>
                  <td className="px-4 py-3 text-slate-300 font-mono text-xs">{c.cnpj || "—"}</td>
                  <td className="px-4 py-3 text-slate-400">{c.segmento || "—"}</td>
                  <td className="px-4 py-3 text-slate-400">{c.responsavel || "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[c.status] || "bg-slate-700 text-slate-300"}`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {onEdit && (
                        <button
                          onClick={onEdit}
                          className="text-slate-500 hover:text-blue-400 transition-colors"
                          title="Editar"
                        >
                          <Edit size={15} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(c.id, c.razao_social)}
                        className="text-slate-500 hover:text-red-400 transition-colors"
                        title="Remover"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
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

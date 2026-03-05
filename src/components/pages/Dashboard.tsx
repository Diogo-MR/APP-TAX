"use client";

import { useEffect, useState } from "react";
import { Users, DollarSign, TrendingUp, Award } from "lucide-react";
import MetricCard from "@/components/ui/MetricCard";
import { Card, CardTitle } from "@/components/ui/Card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";

interface DashboardData {
  totalClientes: number;
  totalRecuperado: number;
  totalHonorarios: number;
  totalComissao: number;
  statusData: { status: string; quantidade: number }[];
  receitaMensal: { mes: string; receita: number }[];
  rankingResponsavel: { responsavel: string; honorarios: number }[];
  faseData: { fase: string; quantidade: number }[];
}

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400 animate-pulse">Carregando dashboard...</div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Executivo</h1>
        <p className="text-slate-400 text-sm mt-1">Visão geral dos projetos tributários</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total de Clientes"
          value={String(data.totalClientes)}
          icon={Users}
          color="blue"
        />
        <MetricCard
          title="Valor Recuperado"
          value={fmt(data.totalRecuperado)}
          icon={TrendingUp}
          color="green"
        />
        <MetricCard
          title="Honorários Previstos"
          value={fmt(data.totalHonorarios)}
          icon={DollarSign}
          color="purple"
        />
        <MetricCard
          title="Comissão Gerada"
          value={fmt(data.totalComissao)}
          icon={Award}
          color="orange"
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardTitle>Pipeline de Clientes por Status</CardTitle>
          {data.statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="status" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8 }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Bar dataKey="quantidade" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-500 text-sm text-center py-10">Sem dados</p>
          )}
        </Card>

        <Card>
          <CardTitle>Processos por Fase</CardTitle>
          {data.faseData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.faseData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis dataKey="fase" type="category" tick={{ fill: "#94a3b8", fontSize: 11 }} width={100} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8 }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Bar dataKey="quantidade" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-500 text-sm text-center py-10">Sem dados</p>
          )}
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardTitle>Receita Mensal (Honorários)</CardTitle>
          {data.receitaMensal.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.receitaMensal}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="mes" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8 }}
                  labelStyle={{ color: "#e2e8f0" }}
                  formatter={(v: number | undefined) => [fmt(v ?? 0), "Receita"]}
                />
                <Line type="monotone" dataKey="receita" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981" }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-500 text-sm text-center py-10">Sem dados de monetização</p>
          )}
        </Card>

        <Card>
          <CardTitle>Ranking por Responsável</CardTitle>
          {data.rankingResponsavel.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.rankingResponsavel}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="responsavel" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8 }}
                  labelStyle={{ color: "#e2e8f0" }}
                  formatter={(v: number | undefined) => [fmt(v ?? 0), "Honorários"]}
                />
                <Bar dataKey="honorarios" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-500 text-sm text-center py-10">Sem dados</p>
          )}
        </Card>
      </div>
    </div>
  );
}

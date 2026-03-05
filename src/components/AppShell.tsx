"use client";

import { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  DollarSign,
  Target,
  FileText,
  Activity,
  Settings,
  GitBranch,
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Clientes from "./pages/Clientes";
import NovoCliente from "./pages/NovoCliente";
import EditarCliente from "./pages/EditarCliente";
import Processos from "./pages/Processos";
import PipelinePage from "./pages/PipelinePage";
import Creditos from "./pages/Creditos";
import Financeiro from "./pages/Financeiro";
import Metas from "./pages/Metas";
import Registros from "./pages/Registros";
import Administracao from "./pages/Administracao";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "clientes", label: "Clientes", icon: Users },
  { id: "novo-cliente", label: "Novo Cliente", icon: Users },
  { id: "editar-cliente", label: "Editar Cliente", icon: Users },
  { id: "processos", label: "Processos", icon: FolderKanban },
  { id: "pipeline", label: "Pipeline", icon: GitBranch },
  { id: "creditos", label: "Créditos", icon: CreditCard },
  { id: "financeiro", label: "Financeiro", icon: DollarSign },
  { id: "metas", label: "Metas", icon: Target },
  { id: "registros", label: "Registros", icon: Activity },
  { id: "administracao", label: "Administração", icon: Settings },
] as const;

type PageId = (typeof NAV_ITEMS)[number]["id"];

interface AppShellProps {
  usuario: string;
}

export default function AppShell({ usuario }: AppShellProps) {
  const [page, setPage] = useState<PageId>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  }, []);

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return <Dashboard />;
      case "clientes":
        return <Clientes onEdit={() => setPage("editar-cliente")} />;
      case "novo-cliente":
        return <NovoCliente onSuccess={() => setPage("clientes")} />;
      case "editar-cliente":
        return <EditarCliente />;
      case "processos":
        return <Processos />;
      case "pipeline":
        return <PipelinePage />;
      case "creditos":
        return <Creditos />;
      case "financeiro":
        return <Financeiro />;
      case "metas":
        return <Metas />;
      case "registros":
        return <Registros />;
      case "administracao":
        return <Administracao />;
      default:
        return <Dashboard />;
    }
  };

  const currentItem = NAV_ITEMS.find((i) => i.id === page);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? "w-60" : "w-0 overflow-hidden"} transition-all duration-300 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CRM</span>
            </div>
            <div>
              <p className="text-white font-semibold text-sm leading-tight">CRM Tributário</p>
              <p className="text-slate-400 text-xs">Empresarial</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors mb-0.5 ${
                page === id
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
              {page === id && <ChevronRight size={14} className="ml-auto" />}
            </button>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">{usuario[0]?.toUpperCase()}</span>
            </div>
            <span className="text-slate-300 text-sm flex-1 truncate">{usuario}</span>
            <button
              onClick={handleLogout}
              className="text-slate-500 hover:text-red-400 transition-colors"
              title="Sair"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center px-4 gap-3 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">CRM Tributário</span>
            <ChevronRight size={14} className="text-slate-600" />
            <span className="text-white font-medium">{currentItem?.label}</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">{renderPage()}</main>
      </div>
    </div>
  );
}

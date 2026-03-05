"use client";

import { useState, useEffect } from "react";
import Login from "./Login";
import AppShell from "./AppShell";

export default function App() {
  const [usuario, setUsuario] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => {
        if (r.ok) return r.json();
        return null;
      })
      .then((d) => {
        if (d?.usuario) setUsuario(d.usuario);
        setChecking(false);
      })
      .catch(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 animate-pulse">Carregando...</div>
      </div>
    );
  }

  if (!usuario) {
    return <Login onLogin={(u) => setUsuario(u)} />;
  }

  return <AppShell usuario={usuario} />;
}

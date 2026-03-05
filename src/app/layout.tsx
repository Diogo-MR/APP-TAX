import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRM Tributário Empresarial",
  description: "Gestão de projetos tributários",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-950 text-slate-100 min-h-screen">{children}</body>
    </html>
  );
}

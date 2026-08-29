"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldCheck,
  Building2,
  TrendingUp,
  CreditCard,
  LogOut,
  Sparkles,
  LayoutDashboard,
  Layers,
} from "lucide-react";
import { signOut } from "@/backend/services/auth.service";
import { useToast } from "@/frontend/components/Toast";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const nav = [
    { label: "Vue Globale SaaS", href: "/admin", icon: LayoutDashboard },
    { label: "Gestion des Ateliers", href: "/admin/ateliers", icon: Building2 },
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast("Déconnexion Super-Admin", "info");
      router.push("/login");
    } catch {
      router.push("/login");
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1f18] text-[#f6f1e4] flex flex-col md:flex-row">
      {/* Sidebar Super Admin */}
      <aside className="w-full md:w-64 bg-[#0a1813] border-r border-[#163a2c] p-6 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo SaaS */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#e4572e] text-white flex items-center justify-center font-bold shadow-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display font-black text-lg text-white">Fil d'Or</h2>
              <span className="text-[11px] font-bold text-[#f2b33d] uppercase tracking-wider">
                SUPER ADMIN
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {nav.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    active
                      ? "bg-[#163a2c] text-[#f2b33d] font-bold shadow-sm"
                      : "text-white/70 hover:bg-[#163a2c]/50 hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-[#163a2c] space-y-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xs font-bold text-emerald-400 hover:underline px-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tester l'Espace Atelier</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Receipt,
  LogOut,
  Scissors,
  PlusCircle,
  Menu,
  X,
  Settings,
  Bell,
  Clock,
  AlertTriangle,
  MessageCircle,
} from "lucide-react";
import { signOut } from "@/backend/services/auth.service";
import { relLivraison, openWhatsApp, fmtDate } from "@/frontend/lib/utils";
import { useToast } from "@/frontend/components/Toast";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";
import { useAlertesLivraison } from "@/frontend/hooks/useAlertesLivraison";
import { initOfflineSync, getPendingCount, onOfflineSyncEvent, flushQueue } from "@/frontend/lib/offlineSync";

export default function AtelierLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { atelierId, atelierNom, loading: atelierLoading, error: atelierError } = useCurrentAtelier();
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSync, setPendingSync] = useState(0);

  // Notifications Alertes Délais
  const { alertes } = useAlertesLivraison(atelierId);
  const [showNotifPopover, setShowNotifPopover] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowNotifPopover(false);
  }, [pathname]);

  // Connectivité
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Synchronisation hors-ligne : file d'attente locale (commandes/clients créés sans réseau)
  useEffect(() => {
    initOfflineSync();
    getPendingCount().then(setPendingSync);

    const unsubPending = onOfflineSyncEvent("pending-change", () => {
      getPendingCount().then(setPendingSync);
    });
    const unsubSync = onOfflineSyncEvent("sync", ({ synced, remaining }: { synced: number; remaining: number }) => {
      setPendingSync(remaining);
      if (synced > 0) {
        showToast(
          `${synced} action${synced > 1 ? "s" : ""} synchronisée${synced > 1 ? "s" : ""} avec le serveur`,
          "success"
        );
      }
    });

    return () => {
      unsubPending();
      unsubSync();
    };
  }, []);

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Commandes", href: "/commandes", icon: ShoppingBag },
    { label: "Clients", href: "/clients", icon: Users },
    { label: "Factures", href: "/factures", icon: Receipt },
    { label: "Notifications", href: "/notifications", icon: Bell },
    { label: "Paramètres", href: "/parametres", icon: Settings },
  ];

  const bottomNavItems = [
    { label: "Accueil", href: "/dashboard", icon: LayoutDashboard },
    { label: "Commandes", href: "/commandes", icon: ShoppingBag },
    { label: "Clients", href: "/clients", icon: Users },
    { label: "Factures", href: "/factures", icon: Receipt },
    { label: "Alertes", href: "/notifications", icon: Bell },
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast("Déconnexion réussie", "info");
      router.push("/login");
    } catch {
      router.push("/login");
    }
  };

  return (
    <div className="h-dvh bg-[#f6f1e4] flex flex-col md:flex-row text-[#10251d] overflow-hidden overflow-x-hidden">
      {/* Sidebar Desktop Fixe */}
      <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-[#122b21] text-[#f6f1e4] p-5 shrink-0 shadow-xl justify-between border-r border-[#1a3d30] overflow-hidden select-none z-30">
        <div>
          {/* Logo & Nom Atelier + Bouton Notification Cloche */}
          <div className="flex items-center justify-between mb-7 px-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#d89b2f] flex items-center justify-center text-[#163a2c] shadow-sm font-bold">
                <Scissors className="w-4 h-4 rotate-45 text-[#122b21]" />
              </div>
              <div>
                <h2 className="font-extrabold text-base leading-tight text-white">Fil d'Or</h2>
                <span className="text-[10px] font-bold text-[#f2b33d] uppercase tracking-wider block">
                  Atelier Pro
                </span>
              </div>
            </div>

            {/* Cloche de Notification avec Badge d'Alertes Délais */}
            <div className="relative">
              <button
                onClick={() => setShowNotifPopover(!showNotifPopover)}
                className="relative p-2 rounded-xl bg-[#1a3e30] hover:bg-[#23523f] text-[#f6f1e4] transition-colors"
                title="Alertes délais de livraison clients"
              >
                <Bell className="w-4 h-4 text-[#f2b33d]" />
                {alertes.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-600 text-white font-extrabold text-[10px] flex items-center justify-center border-2 border-[#122b21] animate-pulse">
                    {alertes.length}
                  </span>
                )}
              </button>

              {/* Popover Alertes Délais */}
              {showNotifPopover && (
                <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl p-3.5 shadow-2xl border border-[#ece4cf] text-[#10251d] z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#ece4cf]">
                    <span className="font-bold text-xs flex items-center gap-1.5 text-[#163a2c]">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Alertes Délais ({alertes.length})</span>
                    </span>
                    <span className="text-[10px] text-[#10251d]/50">En direct</span>
                  </div>

                  {alertes.length > 0 ? (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {alertes.map((cmd) => (
                        <div
                          key={cmd.id}
                          className="p-2.5 rounded-xl bg-[#fdfbf7] border border-[#ece4cf] space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#10251d] truncate max-w-[130px]">
                              {cmd.client?.nom}
                            </span>
                            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                              {relLivraison(cmd.date_livraison)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#10251d]/70 truncate">{cmd.modele}</p>
                          <div className="flex items-center justify-between pt-1 border-t border-[#ece4cf]/60">
                            <span className="text-[10px] text-[#10251d]/50 font-mono">
                              {fmtDate(cmd.date_livraison)}
                            </span>
                            <button
                              onClick={() => {
                                const msg = `Bonjour ${cmd.client?.nom?.split(" ")[0]} 👋\nPoint sur votre commande *${cmd.modele}* chez ${atelierNom} :\nLivraison prévue : ${fmtDate(cmd.date_livraison)}.`;
                                openWhatsApp(cmd.client?.telephone || "", msg);
                              }}
                              className="text-[10px] font-bold text-[#2e6b4f] hover:underline flex items-center gap-0.5"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#10251d]/50 text-center py-3 italic">
                      Aucune commande en retard ou urgente ! 🎉
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#23523f] text-white shadow-sm font-bold"
                      : "text-[#f6f1e4]/75 hover:bg-[#1a3e30] hover:text-white"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-[#f2b33d]" : "text-[#9db8a8]"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Sidebar : Bouton Commande EN BAS + Infos */}
        <div className="pt-4 border-t border-[#1a3d30] space-y-3">
          {/* BOUTON COMMANDE POSITIONNÉ EN BAS DE LA SIDEBAR */}
          <Link
            href="/commandes/nouvelle"
            className="w-full py-2.5 px-3.5 rounded-xl bg-[#f2b33d] text-[#163a2c] font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#ffd27a] transition-all shadow-md active:scale-98"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Nouvelle Commande</span>
          </Link>

          {/* Badge Connectivité */}
          <div className="flex items-center justify-between px-1 text-[10px] text-[#9db8a8]">
            <span className="flex items-center gap-1.5 font-medium">
              {isOnline ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  <span>En ligne</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block animate-pulse" />
                  <span className="text-amber-300 font-bold">Hors-ligne</span>
                </>
              )}
            </span>
            <span className="text-[9px] text-[#9db8a8]/60 font-mono">v1.0 MVP</span>
          </div>

          {pendingSync > 0 && (
            <button
              onClick={() => flushQueue()}
              disabled={!isOnline}
              title={isOnline ? "Synchroniser maintenant" : "En attente de connexion pour synchroniser"}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#3a2a10] border border-[#5c3f10] text-[10px] font-bold text-[#f2b33d] disabled:opacity-70"
            >
              <span>
                {pendingSync} action{pendingSync > 1 ? "s" : ""} en attente de synchro
              </span>
              <span className="underline">{isOnline ? "Synchroniser" : "..."}</span>
            </button>
          )}

          {/* Info Atelier */}
          <div className="bg-[#0c1f17] rounded-xl p-2.5 border border-[#1a3d30]">
            <p className="text-[10px] text-[#9db8a8] font-medium">Atelier connecté :</p>
            <p className="text-xs font-bold text-white truncate">{atelierNom}</p>
          </div>

          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-300 hover:bg-rose-950/40 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </aside>

      {/* Header Mobile */}
      <header className="md:hidden flex items-center justify-between bg-[#122b21] text-white px-4 py-3 shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#d89b2f] flex items-center justify-center text-[#163a2c] font-bold">
            <Scissors className="w-3.5 h-3.5 rotate-45" />
          </div>
          <span className="font-extrabold text-sm text-white">Fil d'Or</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Notification Cloche Mobile */}
          <button
            onClick={() => setShowNotifPopover(!showNotifPopover)}
            className="relative p-1.5 rounded-lg bg-[#1a3e30] text-white"
          >
            <Bell className="w-4 h-4 text-[#f2b33d]" />
            {alertes.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white font-bold text-[9px] flex items-center justify-center">
                {alertes.length}
              </span>
            )}
          </button>

          <Link
            href="/commandes/nouvelle"
            className="p-1.5 rounded-lg bg-[#f2b33d] text-[#163a2c] font-bold"
          >
            <PlusCircle className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg text-white hover:bg-[#1a3e30]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#122b21] text-white p-4 border-b border-[#1a3d30] space-y-1.5 animate-in slide-in-from-top-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium ${
                  active ? "bg-[#23523f] text-white font-bold" : "text-white/80 hover:bg-[#1a3e30]"
                }`}
              >
                <Icon className="w-4 h-4 text-[#f2b33d]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="pt-2 border-t border-[#1a3d30]">
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-3 py-2 text-rose-300 text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Se déconnecter</span>
            </button>
          </div>
        </div>
      )}

      {/* Contenu Principal */}
      <main className="flex-1 p-4 pb-28 md:p-8 overflow-y-auto overflow-x-hidden max-w-7xl mx-auto w-full">
        {!atelierLoading && atelierError && (
          <div className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-semibold text-rose-800">
              Impossible de charger votre atelier.{" "}
              {isOnline
                ? "Votre session a peut-être expiré."
                : "Vous êtes hors-ligne et aucune donnée locale n'est disponible pour ce compte."}
            </p>
            <button
              onClick={() => router.push("/login")}
              className="shrink-0 py-1.5 px-3 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
            >
              Se reconnecter
            </button>
          </div>
        )}
        {children}
      </main>

      {/* Barre de Navigation Inférieure Mobile */}
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-[80]">
        <div className="bg-[#122b21]/95 backdrop-blur-xl border border-white/10 rounded-full py-2 px-2 flex items-center justify-around text-white shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          {bottomNavItems.map((item) => {
            const active =
              pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-full text-[10px] font-semibold transition-colors ${
                  active ? "bg-[#23523f] text-white" : "text-white/60 hover:text-white"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-[#f2b33d]" : ""}`} />
                <span>{item.label}</span>
                {item.href === "/notifications" && alertes.length > 0 && (
                  <span className="absolute top-0 right-1.5 w-3.5 h-3.5 rounded-full bg-rose-600 text-white font-extrabold text-[8px] flex items-center justify-center border-2 border-[#122b21]">
                    {alertes.length}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

import { useMemo, useState } from "react";
import { Btn, useToast } from "../components/ui";
import {
  IconNeedle,
  IconGrid,
  IconHanger,
  IconUsers,
  IconBell,
  IconPlus,
  IconAlert,
  IconClock,
  IconWhatsApp,
  IconDownload,
  IconRefresh,
  IconChevron,
} from "../lib/icons";
import { useStore, getAlertes, exporterJSON, openWhatsApp, msgPrete, ATELIER_NOM, type Statut } from "../lib/store";
import Dashboard from "./Dashboard";
import Orders from "./Orders";
import Clients from "./Clients";
import OrderForm from "./OrderForm";
import OrderDetail from "./OrderDetail";

type Vue = "bord" | "commandes" | "clients";

export default function Shell() {
  const store = useStore();
  const toast = useToast();
  const [vue, setVue] = useState<Vue>("bord");
  const [formOpen, setFormOpen] = useState(false);
  const [formDefaults, setFormDefaults] = useState<{ clientNom?: string; clientTel?: string } | undefined>(undefined);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [bellOpen, setBellOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const alertes = useMemo(() => getAlertes(store.cmds), [store.cmds]);

  const NAV: { k: Vue; label: string; icon: React.ReactNode }[] = [
    { k: "bord", label: "Tableau de bord", icon: <IconGrid size={19} /> },
    { k: "commandes", label: "Commandes", icon: <IconHanger size={19} /> },
    { k: "clients", label: "Clients", icon: <IconUsers size={19} /> },
  ];

  const nouvelleCommande = (defaults?: { clientNom: string; clientTel: string }) => {
    setFormDefaults(defaults);
    setFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-paper text-ink font-body">
      {/* ======= sidebar desktop ======= */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 bg-pine text-paper flex-col z-40">
        <a href="#/" className="flex items-center gap-2.5 px-5 pt-6 pb-5 group">
          <span className="grid place-items-center size-10 rounded-xl bg-goldbright text-ink group-hover:rotate-12 transition-transform">
            <IconNeedle size={21} />
          </span>
          <span className="font-display font-extrabold text-lg leading-none">
            Fil d'Or
            <span className="block font-mono text-[9px] font-normal tracking-[0.2em] text-paper/50 uppercase mt-1">{ATELIER_NOM}</span>
          </span>
        </a>
        <nav className="px-3 space-y-1 mt-2">
          {NAV.map((n) => (
            <button
              key={n.k}
              onClick={() => setVue(n.k)}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition-all cursor-pointer ${
                vue === n.k ? "bg-goldbright text-ink shadow-lg shadow-ink/30" : "text-paper/65 hover:bg-paper/10 hover:text-paper"
              }`}
            >
              {n.icon}
              {n.label}
              {n.k === "commandes" && (
                <span className={`ml-auto font-mono text-xs ${vue === n.k ? "text-ink/60" : "text-paper/40"}`}>{store.cmds.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="px-5 mt-6">
          <Btn onClick={() => nouvelleCommande()} className="w-full !py-3">
            <IconPlus size={16} /> Nouvelle commande
          </Btn>
        </div>

        <div className="mt-auto px-3 pb-5 space-y-1">
          <div className="stitched-gold mx-2 mb-3" />
          <button
            onClick={() => exporterJSON(store.cmds)}
            className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-paper/60 hover:bg-paper/10 hover:text-paper cursor-pointer transition-colors"
          >
            <IconDownload size={17} /> Exporter les données
          </button>
          {confirmReset ? (
            <div className="px-3.5 py-2 text-xs">
              <p className="text-paper/70 font-semibold mb-1.5">Recharger la démo ?</p>
              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    store.resetDemo();
                    setConfirmReset(false);
                    toast.push({ titre: "Démo rechargée", detail: "Les commandes d'exemple sont de retour.", tone: "ok" });
                  }}
                  className="flex-1 bg-flame text-paper rounded-lg py-1.5 font-bold cursor-pointer"
                >
                  Oui
                </button>
                <button onClick={() => setConfirmReset(false)} className="flex-1 bg-paper/10 rounded-lg py-1.5 font-bold cursor-pointer">
                  Non
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-paper/60 hover:bg-paper/10 hover:text-paper cursor-pointer transition-colors"
            >
              <IconRefresh size={17} /> Réinitialiser la démo
            </button>
          )}
          <a href="#/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-paper/60 hover:bg-paper/10 hover:text-paper transition-colors">
            <IconChevron size={17} className="rotate-180" /> Retour au site
          </a>
        </div>
      </aside>

      {/* ======= zone principale ======= */}
      <div className="lg:pl-60">
        {/* barre du haut */}
        <header className="sticky top-0 z-50 bg-paper/85 backdrop-blur-md border-b border-ink/10">
          <div className="px-4 md:px-8 h-16 flex items-center gap-3">
            <a href="#/" className="lg:hidden flex items-center gap-2 group">
              <span className="grid place-items-center size-9 rounded-xl bg-pine text-goldbright">
                <IconNeedle size={18} />
              </span>
              <span className="font-display font-extrabold">Fil d'Or</span>
            </a>
            <p className="hidden lg:block font-mono text-xs text-ink/45 tracking-wider uppercase">
              {vue === "bord" ? "Tableau de bord" : vue === "commandes" ? "Carnet de commandes" : "Fiches clients"} · données sur cet appareil
            </p>

            <div className="ml-auto flex items-center gap-2">
              {/* cloche */}
              <div className="relative">
                <button
                  onClick={() => setBellOpen(!bellOpen)}
                  className={`relative grid place-items-center size-10 rounded-xl border-2 cursor-pointer transition-all ${
                    alertes.length ? "border-goldbright bg-goldbright/15 text-ink" : "border-ink/10 bg-card text-ink/50"
                  }`}
                  aria-label="Alertes"
                >
                  <IconBell size={18} />
                  {alertes.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-flame text-paper font-mono text-[10px] font-bold pulse-gold">
                      {alertes.length}
                    </span>
                  )}
                </button>
                {bellOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setBellOpen(false)} />
                    <div className="absolute right-0 mt-2 w-[min(92vw,360px)] bg-card border border-ink/10 rounded-2xl shadow-2xl shadow-ink/20 z-20 animate-rise overflow-hidden">
                      <p className="px-4 py-3 font-display font-bold border-b border-dashed border-ink/15 flex items-center gap-2">
                        Alertes <span className="font-mono text-xs bg-ink text-paper rounded-full px-2 py-0.5">{alertes.length}</span>
                      </p>
                      {alertes.length === 0 ? (
                        <p className="px-4 py-6 text-sm text-ink/50 text-center">Rien à signaler — l'atelier tourne rond.</p>
                      ) : (
                        <ul className="max-h-80 overflow-y-auto no-scrollbar divide-y divide-ink/5">
                          {alertes.map((a) => (
                            <li key={a.id}>
                              <button
                                onClick={() => {
                                  setBellOpen(false);
                                  setDetailId(a.cmdId);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-sand/60 cursor-pointer"
                              >
                                <span
                                  className={`grid place-items-center size-8 rounded-lg shrink-0 ${
                                    a.niveau === "danger" ? "bg-flame/12 text-flame" : a.niveau === "warn" ? "bg-goldbright/25 text-[#8a5c10]" : "bg-fern/12 text-fern"
                                  }`}
                                >
                                  {a.niveau === "danger" ? <IconAlert size={15} /> : a.niveau === "warn" ? <IconClock size={15} /> : <IconWhatsApp size={15} />}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-sm font-bold leading-tight">{a.titre}</p>
                                  <p className="text-xs text-ink/50 truncate">{a.detail}</p>
                                </div>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </>
                )}
              </div>
              <Btn onClick={() => nouvelleCommande()} className="!px-4 !py-2.5 text-[13px] hidden sm:inline-flex">
                <IconPlus size={15} /> Commande
              </Btn>
            </div>
          </div>
        </header>

        <main className="px-4 md:px-8 py-6 md:py-8 max-w-6xl mx-auto pb-28 lg:pb-10">
          {vue === "bord" && <Dashboard onOpen={setDetailId} onNew={() => nouvelleCommande()} />}
          {vue === "commandes" && <Orders onOpen={setDetailId} onNew={() => nouvelleCommande()} />}
          {vue === "clients" && <Clients onOpen={setDetailId} onNew={(d) => nouvelleCommande(d)} />}
        </main>
      </div>

      {/* ======= nav mobile ======= */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-pine text-paper border-t border-paper/10 px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-4">
          {NAV.map((n) => (
            <button
              key={n.k}
              onClick={() => setVue(n.k)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold cursor-pointer ${
                vue === n.k ? "text-goldbright" : "text-paper/55"
              }`}
            >
              {n.icon}
              {n.label.split(" ")[0]}
            </button>
          ))}
          <button
            onClick={() => nouvelleCommande()}
            className="flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold text-goldbright cursor-pointer"
          >
            <span className="grid place-items-center size-7 rounded-lg bg-goldbright text-ink -mt-1">
              <IconPlus size={16} />
            </span>
            Ajouter
          </button>
        </div>
      </nav>

      {/* ======= overlays ======= */}
      {formOpen && (
        <OrderForm
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setFormDefaults(undefined);
          }}
          defaults={formDefaults}
          onSaved={(c) => setDetailId(c.id)}
        />
      )}
      {detailId && <OrderDetail cmdId={detailId} onClose={() => setDetailId(null)} />}
    </div>
  );
}

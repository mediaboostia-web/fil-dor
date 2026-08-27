import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ToastProvider } from "./components/ui";
import {
  StoreContext,
  load,
  seed,
  KEY,
  uid,
  type Store,
  type Commande,
  type Statut,
  type ModePaiement,
  type Photo,
  type Mesure,
} from "./lib/store";
import Landing from "./landing/Landing";
import Shell from "./app/Shell";

/* ============ Fournisseur de données (persistance locale) ============ */

function StoreProvider({ children }: { children: ReactNode }) {
  const [cmds, setCmds] = useState<Commande[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(cmds));
    } catch {
      /* stockage plein : les photos compressées limitent le risque */
    }
  }, [cmds]);

  const api = useMemo<Store>(() => {
    const update = (id: string, patch: Partial<Commande>) =>
      setCmds((xs) => xs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    return {
      cmds,
      nextNumero: () => {
        const max = cmds.reduce((m, c) => {
          const n = parseInt(c.numero.replace(/\D/g, ""), 10) || 0;
          return Math.max(m, n);
        }, 1000);
        return `CMD-${max + 1}`;
      },
      addCommande: (c) => setCmds((xs) => [c, ...xs]),
      updateCommande: update,
      setStatut: (id, s: Statut) =>
        setCmds((xs) =>
          xs.map((c) => (c.id === id ? { ...c, statut: s, notifiee: s === "prete" ? false : c.notifiee } : c))
        ),
      removeCommande: (id) => setCmds((xs) => xs.filter((c) => c.id !== id)),
      addPaiement: (cmdId: string, montant: number, mode: ModePaiement) =>
        setCmds((xs) =>
          xs.map((c) =>
            c.id === cmdId
              ? { ...c, paiements: [...c.paiements, { id: uid(), montant, mode, date: new Date().toISOString() }] }
              : c
          )
        ),
      addTissu: (cmdId: string, photo: Photo) =>
        setCmds((xs) => xs.map((c) => (c.id === cmdId ? { ...c, tissus: [...c.tissus, photo] } : c))),
      removeTissu: (cmdId: string, photoId: string) =>
        setCmds((xs) =>
          xs.map((c) => (c.id === cmdId ? { ...c, tissus: c.tissus.filter((t) => t.id !== photoId) } : c))
        ),
      setMesures: (cmdId: string, mesures: Mesure[]) =>
        setCmds((xs) => xs.map((c) => (c.id === cmdId ? { ...c, mesures } : c))),
      resetDemo: () => setCmds(seed()),
    };
  }, [cmds]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

/* ============ Mini-routeur par hash ============ */

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHashRoute();
  const inApp = hash.startsWith("#/app");

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [inApp]);

  return (
    <StoreProvider>
      <ToastProvider>{inApp ? <Shell /> : <Landing />}</ToastProvider>
    </StoreProvider>
  );
}

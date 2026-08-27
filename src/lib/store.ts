import { createContext, useContext } from "react";

/* ================= Types ================= */

export type Statut = "nouvelle" | "encours" | "prete" | "livree";
export type ModePaiement = "Espèces" | "Mobile Money" | "Virement";

export interface Photo {
  id: string;
  src: string;
  label?: string;
  date: string; // ISO
}
export interface Mesure {
  id: string;
  label: string;
  valeur: string;
}
export interface Paiement {
  id: string;
  montant: number;
  date: string; // ISO
  mode: ModePaiement;
}
export interface Commande {
  id: string;
  numero: string;
  clientNom: string;
  clientTel: string;
  modele: string;
  tissus: Photo[];
  mesures: Mesure[];
  prix: number;
  paiements: Paiement[];
  statut: Statut;
  dateCreation: string;
  dateLivraison: string; // yyyy-mm-dd
  note?: string;
  notifiee?: boolean; // alerte WhatsApp « prête » envoyée
}

export interface Alerte {
  id: string;
  cmdId: string;
  niveau: "danger" | "warn" | "ok";
  titre: string;
  detail: string;
}

/* ================= Constantes ================= */

export const ATELIER_NOM = "Atelier Fil d'Or";

export const STATUTS: Record<
  Statut,
  { label: string; badge: string; dot: string; next?: Statut; nextLabel?: string }
> = {
  nouvelle: {
    label: "Nouvelle",
    badge: "bg-[#e0ecf5] text-[#2b5e8a]",
    dot: "bg-[#4a86b8]",
    next: "encours",
    nextLabel: "Démarrer la coupe",
  },
  encours: {
    label: "En cours",
    badge: "bg-goldbright/20 text-[#8a5c10]",
    dot: "bg-gold",
    next: "prete",
    nextLabel: "Marquer prête",
  },
  prete: {
    label: "Prête",
    badge: "bg-fern/15 text-fern",
    dot: "bg-fern",
    next: "livree",
    nextLabel: "Marquer livrée",
  },
  livree: {
    label: "Livrée",
    badge: "bg-sand text-ink/60",
    dot: "bg-sage",
  },
};

export const MESURES_DEFAUT = [
  "Poitrine",
  "Taille",
  "Hanches",
  "Épaules",
  "Longueur",
  "Manches",
  "Tour de bras",
  "Encolure",
  "Dos",
  "Longueur pantalon",
];

/* ================= Helpers ================= */

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

export const fmtF = (n: number) => `${new Intl.NumberFormat("fr-FR").format(Math.round(n))} F`;

export const fmtDate = (iso: string) =>
  new Date(iso.length <= 10 ? iso + "T12:00:00" : iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });

export const fmtHeure = (iso: string) =>
  new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

const todayISO = () => new Date().toISOString().slice(0, 10);

export const dayOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const relLivraison = (iso: string) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const d = new Date(iso + "T00:00:00");
  const diff = Math.round((d.getTime() - now.getTime()) / 86400000);
  if (diff === 0) return "aujourd'hui";
  if (diff === 1) return "demain";
  if (diff === -1) return "hier";
  if (diff > 1) return `dans ${diff} j`;
  return `en retard de ${-diff} j`;
};

export const resteDe = (c: Commande) =>
  Math.max(0, c.prix - c.paiements.reduce((s, p) => s + p.montant, 0));

export const payeDe = (c: Commande) => c.paiements.reduce((s, p) => s + p.montant, 0);

export const cleanPhone = (tel: string) => tel.replace(/\D/g, "");

export const waLink = (tel: string, text: string) =>
  `https://wa.me/${cleanPhone(tel)}?text=${encodeURIComponent(text)}`;

export const openWhatsApp = (tel: string, text: string) =>
  window.open(waLink(tel, text), "_blank", "noopener");

/* ============ Messages WhatsApp prêts à l'envoi ============ */

export const msgConfirmation = (c: Commande) =>
  `Bonjour ${c.clientNom.split(" ")[0]} 👋\nVotre commande ${c.numero} (${c.modele}) est bien enregistrée chez ${ATELIER_NOM}.\n💰 Acompte reçu : ${fmtF(payeDe(c))}\n📌 Reste à payer : ${fmtF(resteDe(c))}\n📅 Livraison prévue : ${fmtDate(c.dateLivraison)}\nMerci de votre confiance !`;

export const msgPrete = (c: Commande) =>
  `Bonjour ${c.clientNom.split(" ")[0]} 🎉\nBonne nouvelle : votre ${c.modele} (commande ${c.numero}) est PRÊTE !\nVous pouvez passer la récupérer à l'atelier.\n💵 Reste à payer : ${fmtF(resteDe(c))}\nÀ très vite — ${ATELIER_NOM} ✂️`;

export const msgRappelSolde = (c: Commande) =>
  `Bonjour ${c.clientNom.split(" ")[0]} 🙏\nPetit rappel de ${ATELIER_NOM} : pour votre commande ${c.numero} (${c.modele}), il reste un solde de ${fmtF(resteDe(c))} sur ${fmtF(c.prix)}.\nMerci et bonne journée !`;

export const msgLivree = (c: Commande) =>
  `Merci ${c.clientNom.split(" ")[0]} 🌟\nVotre commande ${c.numero} (${c.modele}) a bien été livrée.\nC'était un plaisir de coudre pour vous — à bientôt chez ${ATELIER_NOM} !`;

/* ================= Alertes ================= */

export function getAlertes(cmds: Commande[]): Alerte[] {
  const out: Alerte[] = [];
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  for (const c of cmds) {
    if (c.statut === "prete" && !c.notifiee)
      out.push({
        id: `notif-${c.id}`,
        cmdId: c.id,
        niveau: "ok",
        titre: `Commande ${c.numero} prête`,
        detail: `Prévenez ${c.clientNom} sur WhatsApp`,
      });
    if (c.statut === "nouvelle" || c.statut === "encours") {
      const dl = new Date(c.dateLivraison + "T00:00:00");
      const diff = Math.round((dl.getTime() - now.getTime()) / 86400000);
      if (diff < 0)
        out.push({
          id: `retard-${c.id}`,
          cmdId: c.id,
          niveau: "danger",
          titre: `${c.numero} en retard`,
          detail: `${c.clientNom} — livraison prévue ${relLivraison(c.dateLivraison)}`,
        });
      else if (diff <= 2)
        out.push({
          id: `echeance-${c.id}`,
          cmdId: c.id,
          niveau: "warn",
          titre: `Échéance ${relLivraison(c.dateLivraison)}`,
          detail: `${c.numero} · ${c.modele} pour ${c.clientNom}`,
        });
    }
    const r = resteDe(c);
    if (r > 0 && c.statut === "livree")
      out.push({
        id: `reste-${c.id}`,
        cmdId: c.id,
        niveau: "danger",
        titre: `Reste à encaisser : ${fmtF(r)}`,
        detail: `${c.numero} · ${c.clientNom} déjà livré(e)`,
      });
  }
  const ordre = { danger: 0, warn: 1, ok: 2 } as const;
  return out.sort((a, b) => ordre[a.niveau] - ordre[b.niveau]);
}

/* ================= Images ================= */

export function compressImage(file: File, maxDim = 1000, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lecture du fichier impossible"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas indisponible"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Image invalide"));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function exporterJSON(cmds: Commande[]) {
  const blob = new Blob([JSON.stringify({ atelier: ATELIER_NOM, exporteLe: new Date().toISOString(), commandes: cmds }, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `fildor-export-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ================= Données de démo ================= */

export const IMG = {
  atelier:
    "https://image.qwenlm.ai/generated-images/dffa0a69-d52c-4f5b-916d-4d93ecd7a27d/_result.png",
  wax1: "https://image.qwenlm.ai/generated-images/469c6c69-6c65-4e49-afab-aa56757f5e9c/_result.png",
  wax2: "https://image.qwenlm.ai/generated-images/6c74850d-1abc-4257-b007-0805f37f7ab4/_result.png",
  wax3: "https://image.qwenlm.ai/generated-images/e4fe42d8-276e-43c4-921b-4721e6274ee2/_result.png",
  wax4: "https://image.qwenlm.ai/generated-images/fe92f804-c518-4d94-a220-99750d105db7/_result.png",
};

const m = (label: string, valeur: string): Mesure => ({ id: uid(), label, valeur });
const p = (src: string, label: string, daysAgo: number): Photo => ({
  id: uid(),
  src,
  label,
  date: new Date(Date.now() - daysAgo * 86400000).toISOString(),
});
const pay = (montant: number, mode: ModePaiement, daysAgo: number): Paiement => ({
  id: uid(),
  montant,
  mode,
  date: new Date(Date.now() - daysAgo * 86400000).toISOString(),
});

export function seed(): Commande[] {
  return [
    {
      id: uid(),
      numero: "CMD-1042",
      clientNom: "Awa Diallo",
      clientTel: "+221 77 654 32 10",
      modele: "Boubou brodé bazin — 3 pièces",
      tissus: [p(IMG.wax2, "Bazin indigo — face", 3), p(IMG.wax2, "Broderie col", 3)],
      mesures: [m("Poitrine", "96"), m("Taille", "84"), m("Hanches", "104"), m("Épaules", "42"), m("Longueur", "135"), m("Manches", "58")],
      prix: 85000,
      paiements: [pay(50000, "Mobile Money", 3)],
      statut: "encours",
      dateCreation: dayOffset(-3),
      dateLivraison: dayOffset(2),
      note: "Broderie or au col et aux manches. Cliente pressée — confirmer par WhatsApp avant livraison.",
    },
    {
      id: uid(),
      numero: "CMD-1041",
      clientNom: "Fatou Ndiaye",
      clientTel: "+225 07 08 09 10 11",
      modele: "Robe Ankara fendue",
      tissus: [p(IMG.wax1, "Wax sunburst — coupon complet", 6)],
      mesures: [m("Poitrine", "92"), m("Taille", "74"), m("Hanches", "98"), m("Longueur", "118"), m("Encolure", "38")],
      prix: 45000,
      paiements: [pay(45000, "Espèces", 6)],
      statut: "prete",
      dateCreation: dayOffset(-6),
      dateLivraison: dayOffset(0),
      note: "Fermeture invisible côté gauche.",
    },
    {
      id: uid(),
      numero: "CMD-1040",
      clientNom: "Moussa Traoré",
      clientTel: "+226 70 11 22 33",
      modele: "Tenue complète wax homme",
      tissus: [p(IMG.wax4, "Tissé main — 6 yards", 9)],
      mesures: [m("Épaules", "46"), m("Poitrine", "102"), m("Taille", "88"), m("Manches", "62"), m("Longueur pantalon", "104")],
      prix: 60000,
      paiements: [pay(20000, "Mobile Money", 9)],
      statut: "encours",
      dateCreation: dayOffset(-9),
      dateLivraison: dayOffset(-1),
      note: "Chemise + pantalon. Retard tissu fournisseur.",
    },
    {
      id: uid(),
      numero: "CMD-1039",
      clientNom: "Aïcha Koné",
      clientTel: "+223 76 55 44 33",
      modele: "Tailleur pagne tissé femme",
      tissus: [p(IMG.wax3, "Dentelle ivoire — devant", 14)],
      mesures: [m("Poitrine", "94"), m("Taille", "78"), m("Hanches", "100"), m("Épaules", "40"), m("Longueur", "72"), m("Manches", "45")],
      prix: 120000,
      paiements: [pay(60000, "Mobile Money", 14), pay(40000, "Espèces", 5)],
      statut: "livree",
      dateCreation: dayOffset(-14),
      dateLivraison: dayOffset(-4),
    },
    {
      id: uid(),
      numero: "CMD-1038",
      clientNom: "Jean-Claude Kouassi",
      clientTel: "+225 05 44 33 22 11",
      modele: "Chemise brodée cérémonie",
      tissus: [p(IMG.wax2, "Bazin — empiècement", 20)],
      mesures: [m("Épaules", "45"), m("Poitrine", "99"), m("Manches", "60"), m("Encolure", "41")],
      prix: 25000,
      paiements: [pay(25000, "Espèces", 20)],
      statut: "livree",
      notifiee: true,
      dateCreation: dayOffset(-20),
      dateLivraison: dayOffset(-12),
    },
    {
      id: uid(),
      numero: "CMD-1043",
      clientNom: "Mariam Ouédraogo",
      clientTel: "+226 65 77 88 99",
      modele: "Ensemble wax mère & fille",
      tissus: [p(IMG.wax1, "Wax orange — 2 coupons", 1)],
      mesures: [m("Poitrine", "90"), m("Taille", "72"), m("Hanches", "96"), m("Longueur", "110")],
      prix: 70000,
      paiements: [pay(30000, "Espèces", 1)],
      statut: "nouvelle",
      dateCreation: dayOffset(-1),
      dateLivraison: dayOffset(5),
      note: "Tenue assortie : robe dame + robe fillette 6 ans.",
    },
  ];
}

/* ================= Store ================= */

const KEY = "fildor.commandes.v1";

function load(): Commande[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Commande[];
    }
  } catch {
    /* données corrompues → re-seed */
  }
  return seed();
}

export interface Store {
  cmds: Commande[];
  nextNumero: () => string;
  addCommande: (c: Commande) => void;
  updateCommande: (id: string, patch: Partial<Commande>) => void;
  setStatut: (id: string, s: Statut) => void;
  removeCommande: (id: string) => void;
  addPaiement: (cmdId: string, montant: number, mode: ModePaiement) => void;
  addTissu: (cmdId: string, photo: Photo) => void;
  removeTissu: (cmdId: string, photoId: string) => void;
  setMesures: (cmdId: string, mesures: Mesure[]) => void;
  resetDemo: () => void;
}

export const StoreContext = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(StoreContext);

export { load, KEY };

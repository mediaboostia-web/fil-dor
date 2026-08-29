export const fmtF = (n: number) =>
  `${new Intl.NumberFormat("fr-FR").format(Math.round(n))} F`;

export const fmtDate = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso.length <= 10 ? iso + "T12:00:00" : iso);
  return isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
};

export const relLivraison = (iso: string) => {
  if (!iso) return "";
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const d = new Date(iso.length <= 10 ? iso + "T00:00:00" : iso);
  const diff = Math.round((d.getTime() - now.getTime()) / 86400000);
  if (diff === 0) return "aujourd'hui";
  if (diff === 1) return "demain";
  if (diff === -1) return "hier";
  if (diff > 1) return `dans ${diff} j`;
  return `en retard de ${-diff} j`;
};

export const cleanPhone = (tel: string) => tel.replace(/\D/g, "");

export const waLink = (tel: string, text: string) =>
  `https://wa.me/${cleanPhone(tel)}?text=${encodeURIComponent(text)}`;

export const openWhatsApp = (tel: string, text: string) => {
  if (typeof window !== "undefined") {
    window.open(waLink(tel, text), "_blank", "noopener");
  }
};

export function compressImage(file: File, maxDim = 1000, quality = 0.75): Promise<string> {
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

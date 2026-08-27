import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { IconCheck, IconAlert, IconX } from "../lib/icons";

/* ============ Toasts ============ */

export interface ToastItem {
  id: number;
  titre: string;
  detail?: string;
  tone: "ok" | "warn" | "gold";
  action?: { label: string; onClick: () => void };
}

const ToastContext = createContext<{ push: (t: Omit<ToastItem, "id">) => void }>({
  push: () => {},
});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(1);

  const push = useCallback((t: Omit<ToastItem, "id">) => {
    const id = idRef.current++;
    setItems((xs) => [...xs.slice(-3), { ...t, id }]);
    window.setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 6000);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-6 z-[90] flex flex-col gap-2 w-[min(94vw,380px)] pointer-events-none">
        {items.map((t) => (
          <div
            key={t.id}
            className="animate-toast pointer-events-auto bg-ink text-paper rounded-xl shadow-2xl shadow-ink/40 border border-paper/10 overflow-hidden"
          >
            <div className="flex items-start gap-3 p-3.5">
              <span
                className={`mt-0.5 grid place-items-center size-7 rounded-full shrink-0 ${
                  t.tone === "ok" ? "bg-fern text-paper" : t.tone === "warn" ? "bg-flame text-paper" : "bg-goldbright text-ink"
                }`}
              >
                {t.tone === "warn" ? <IconAlert size={15} /> : <IconCheck size={15} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm leading-snug">{t.titre}</p>
                {t.detail && <p className="text-xs text-paper/65 mt-0.5 leading-snug">{t.detail}</p>}
                {t.action && (
                  <button
                    onClick={() => {
                      t.action!.onClick();
                      setItems((xs) => xs.filter((x) => x.id !== t.id));
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold bg-goldbright text-ink rounded-lg px-3 py-1.5 hover:bg-gold transition-colors"
                  >
                    {t.action.label}
                  </button>
                )}
              </div>
              <button
                onClick={() => setItems((xs) => xs.filter((x) => x.id !== t.id))}
                className="text-paper/40 hover:text-paper transition-colors shrink-0"
                aria-label="Fermer"
              >
                <IconX size={15} />
              </button>
            </div>
            <div className={`h-1 ${t.tone === "ok" ? "bg-fern" : t.tone === "warn" ? "bg-flame" : "bg-goldbright"}`} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ============ Reveal on scroll ============ */

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${inView ? "in" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/* ============ Boutons ============ */

export function Btn({
  children,
  variant = "gold",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "gold" | "dark" | "ghost" | "outline" | "flame" | "wa";
}) {
  const styles: Record<string, string> = {
    gold: "bg-goldbright text-ink hover:bg-gold shadow-[0_4px_0_0_#9a6c17] active:shadow-none active:translate-y-1",
    dark: "bg-ink text-paper hover:bg-pine shadow-[0_4px_0_0_#060f0b] active:shadow-none active:translate-y-1",
    ghost: "bg-transparent hover:bg-ink/5 text-ink",
    outline: "border-2 border-ink/20 hover:border-ink/50 text-ink bg-transparent",
    flame: "bg-flame text-paper hover:bg-[#c94522] shadow-[0_4px_0_0_#8f2f14] active:shadow-none active:translate-y-1",
    wa: "bg-wa text-paper hover:bg-[#166245] shadow-[0_4px_0_0_#0e4630] active:shadow-none active:translate-y-1",
  };
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 font-bold rounded-xl px-5 py-3 text-sm transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function LinkBtn({
  children,
  variant = "gold",
  className = "",
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: "gold" | "dark" | "outline" | "ghost" }) {
  const styles: Record<string, string> = {
    gold: "bg-goldbright text-ink hover:bg-gold shadow-[0_4px_0_0_#9a6c17] active:shadow-none active:translate-y-1",
    dark: "bg-ink text-paper hover:bg-pine shadow-[0_4px_0_0_#060f0b] active:shadow-none active:translate-y-1",
    outline: "border-2 border-ink/25 hover:border-ink/60 text-ink",
    ghost: "hover:bg-ink/5 text-ink",
  };
  return (
    <a
      {...rest}
      className={`inline-flex items-center justify-center gap-2 font-bold rounded-xl px-5 py-3 text-sm transition-all duration-150 ${styles[variant]} ${className}`}
    >
      {children}
    </a>
  );
}

/* ============ Modale ============ */

export function Modal({
  open,
  onClose,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-[2px] animate-fade" onClick={onClose} />
      <div
        className={`relative animate-rise w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[92vh] overflow-y-auto no-scrollbar bg-card rounded-t-3xl md:rounded-3xl border border-ink/10 shadow-2xl`}
      >
        {children}
      </div>
    </div>
  );
}

/* ============ Décor wax (œil ankara) ============ */

export function WaxEye({
  className = "",
  color = "var(--color-gold)",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden>
      <circle cx="60" cy="60" r="56" stroke={color} strokeWidth="3" strokeDasharray="3 7" />
      <circle cx="60" cy="60" r="42" stroke={color} strokeWidth="6" opacity="0.7" />
      <circle cx="60" cy="60" r="26" stroke={color} strokeWidth="3" strokeDasharray="1 6" />
      <circle cx="60" cy="60" r="12" fill={color} opacity="0.85" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <circle
            key={i}
            cx={60 + 49 * Math.cos(a)}
            cy={60 + 49 * Math.sin(a)}
            r="2.6"
            fill={color}
            opacity="0.6"
          />
        );
      })}
    </svg>
  );
}

/* ============ Mètre ruban (séparateur) ============ */

export function TapeRule({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`tape h-6 rounded-sm ${className}`} />;
}

/* ============ Sur-titre mono ============ */

export function Kicker({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p
      className={`font-mono text-[11px] md:text-xs uppercase tracking-[0.28em] font-bold ${
        dark ? "text-goldbright" : "text-flame"
      }`}
    >
      {children}
    </p>
  );
}

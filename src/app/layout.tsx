import type { Metadata } from "next";
import "@/index.css";
import { ToastProvider } from "@/frontend/components/Toast";
import { ServiceWorkerRegister } from "@/frontend/components/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "Fil d'Or — L'atelier connecté des tailleurs & couturiers",
  description:
    "Fil d'Or — La plateforme SaaS des ateliers de confection : commandes, devis, factures, mesures, photos de tissus et alertes WhatsApp.",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23123A2E'/%3E%3Cpath d='M8 24 22 10' stroke='%23F2B33D' stroke-width='2.4' stroke-linecap='round'/%3E%3Ccircle cx='23' cy='9' r='3' fill='none' stroke='%23F2B33D' stroke-width='2'/%3E%3Cpath d='M23 12c2.5 2.5 3 6 .5 9' stroke='%23E4572E' stroke-width='2' stroke-linecap='round' fill='none'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#f6f1e4] text-[#10251d] min-h-dvh">
        <ServiceWorkerRegister />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

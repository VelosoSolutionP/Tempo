import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AegisCloud — Monitoramento e Recuperação de Bens",
  description: "Controle climático, monitoramento de desastres e recuperação de bens para bairros nobres.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

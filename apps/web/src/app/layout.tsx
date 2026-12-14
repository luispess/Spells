import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Spells — Blog Esotérico, Rede Social e Grimório Privado",
  description: "Plataforma esotérica: blog SEO otimizado, rede social sob pseudônimo, grimório digital privado e oráculos interativos (astrologia, tarô, numerologia, magia lunar).",
  metadataBase: new URL(process.env.PUBLIC_URL || "http://localhost:3000"),
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Spells",
    title: "Spells — Espaço Esotérico",
    description: "Blog editorial, rede social temática sob pseudônimo e oráculos interativos.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["italic", "normal"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: "Spells — Grimório Digital, Astrologia, Tarô e Magia Lunar",
  description:
    "Spells: grimório digital com astrologia, tarô, numerologia e magia lunar. Privado por padrão.",
  metadataBase: new URL(process.env.PUBLIC_URL || "http://localhost:3000"),
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Spells",
    title: "Spells — Grimório Digital, Astrologia, Tarô e Magia Lunar",
    description:
      "Astrologia, tarô, numerologia e magia lunar num só lugar. Um blog editorial, uma comunidade sob pseudônimo e um diário privado que só você lê.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${cormorant.variable}`}>
      <body>{children}</body>
    </html>
  );
}

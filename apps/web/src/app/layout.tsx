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
      <body>
        <header className="nav" id="nav">
          <a href="#" className="logo">✦ Spells</a>
          <nav className="links" id="links" aria-label="Principal">
            <a href="#oraculos">Oráculos</a>
            <a href="#consulta">Consulta</a>
            <a href="#mapa">Mapa astral</a>
            <a href="#blog">Blog</a>
            <a href="#grimorio">Grimório</a>
          </nav>
          <a href="#grimorio" className="btn btn-p btn-s">Entrar</a>
          <button
            className="burger"
            id="burger"
            aria-label="Abrir menu"
            aria-expanded="false"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
            >
              <path d="M2 5h14M2 13h14" />
            </svg>
          </button>
        </header>
        <main>{children}</main>
        <footer>
          <div className="foot">
            <div>
              <a href="#" className="logo" style={{ fontSize: "1.6rem", color: "var(--gold)" }}>
                ✦ Spells
              </a>
              <p>Um espaço para praticantes discretos.</p>
            </div>
            <div>
              <h4>Produto</h4>
              <a href="#oraculos">Oráculos</a>
              <a href="#blog">Blog</a>
              <a href="#grimorio">Grimório</a>
            </div>
            <div>
              <h4>Comunidade</h4>
              <a href="#">Círculos</a>
              <a href="#">Sinastria</a>
              <a href="#">Código de conduta</a>
            </div>
            <div>
              <h4>Legal</h4>
              <a href="#">Privacidade (LGPD)</a>
              <a href="#">Termos de uso</a>
              <a href="#">Conformidade ECA Digital</a>
            </div>
          </div>
          <div className="legal">
            <p>
              <strong>Aviso:</strong> o Spells tem finalidade cultural, simbólica e reflexiva. Não
              substitui acompanhamento médico, psicológico, jurídico ou financeiro. Nenhum conteúdo
              promete curas, diagnósticos ou resultados garantidos.
            </p>
            <small>© 2026 Spells. Feito sob as estrelas.</small>
          </div>
        </footer>
      </body>
    </html>
  );
}

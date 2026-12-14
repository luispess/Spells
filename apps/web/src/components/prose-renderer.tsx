"use client";

import { useEffect } from "react";

// Tipos do ProseMirror
export type PMNode = {
  type: string;
  attrs?: Record<string, unknown>;
  marks?: PMMark[];
  content?: PMNode[];
  text?: string;
};

export type PMMark = {
  type: string;
  attrs?: Record<string, unknown>;
};

export type PMBlockProps = {
  node: PMNode;
};

/** Renderiza um nó de texto simples */
function TextNode({ node }: { node: PMNode }) {
  return <span>{node.text}</span>;
}

/** Renderiza um parágrafo */
function ParagraphNode({ node }: { node: PMNode }) {
  return (
    <p className="mb-4 leading-relaxed text-sm text-gray-300">
      {node.content?.map((child, i) => (
        <span key={i} className="break-words">
          {child.type === "text" ? (
            <TextNode node={child} />
          ) : (
            <span>{child.text}</span>
          )}
        </span>
      ))}
    </p>
  );
}

/** TarotSpreadBlock — exibe tiragem de 1 a 3 cartas clicáveis */
function TarotSpreadBlock({ node }: PMBlockProps) {
  const cards = (node.attrs?.cards as any[]) || [];
  return (
    <div className="my-6 p-4 rounded-xl border border-indigo-700/30 bg-indigo-900/10">
      <h3 className="text-lg font-serif font-bold text-gold mb-3">Tiragem de Tarô</h3>
      <div className="flex flex-wrap gap-4 justify-center">
        {cards.map((card: any, i: number) => (
          <div
            key={i}
            className="flex flex-col items-center gap-2 cursor-pointer group"
            onClick={() => alert(`${card.name}\n${card.meaningUpright}`)}
          >
            <div className="w-24 h-36 rounded bg-indigo-800 border border-gold/50 flex items-center justify-center group-hover:scale-105 transition-transform">
              <span className="text-gold text-xl">{card.glyph || "✦"}</span>
            </div>
            <span className="text-xs font-serif text-gold">{card.name}</span>
          </div>
        ))}
      </div>
      {cards.length > 0 && (
        <p className="mt-3 text-xs text-muted italic">
          {cards.map((c: any) => c.meaningUpright).join(" ")}
        </p>
      )}
    </div>
  );
}

/** NatalChartSnapshotBlock — card visual SVG de posições planetárias */
function NatalChartSnapshotBlock({ node }: PMBlockProps) {
  const positions = (node.attrs?.positions as any[]) || [];
  const signs = [
    "♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓",
  ];
  return (
    <div className="my-6 p-4 rounded-xl border border-indigo-700/30 bg-indigo-900/10">
      <h3 className="text-lg font-serif font-bold text-gold mb-3">Carta Astral — Snapshot</h3>
      <div className="flex flex-wrap justify-center gap-6 max-w-md mx-auto">
        {positions.map((p: any, i: number) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className="w-10 h-10 rounded-full bg-indigo-800 border border-gold/30 flex items-center justify-center">
              <span className="text-xl">{signs[p.signIndex ?? 0] || "♈"}</span>
            </div>
            <span className="text-[10px] text-muted">{p.planet || "Planeta"}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted italic">
        Posições calculadas no momento da publicação.
      </p>
    </div>
  );
}

/** RitualSpellCardBlock — intenções, fase lunar recomendada, correspondências */
function RitualSpellCardBlock({ node }: PMBlockProps) {
  const intention = node.attrs?.intention || "";
  const moonPhase = node.attrs?.moonPhase || "Lua Cheia";
  const herbs = (node.attrs?.herbs as string[]) || [];
  const crystals = (node.attrs?.crystals as string[]) || [];
  return (
    <div className="my-6 p-4 rounded-xl border border-gold/30 bg-gold/5">
      <h3 className="text-lg font-serif font-bold text-gold mb-3">Ficha Ritual</h3>
      <p className="mb-3 text-sm text-gray-300">{intention}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-2 rounded bg-indigo-900/30 border border-indigo-700/30">
          <span className="text-[10px] uppercase text-indigo-300">Fase lunar</span>
          <p className="text-sm font-serif text-gold">{moonPhase}</p>
        </div>
        <div className="p-2 rounded bg-indigo-900/30 border border-indigo-700/30">
          <span className="text-[10px] uppercase text-indigo-300">Ervas</span>
          <p className="text-sm text-gray-300">{herbs.join(", ") || "—"}</p>
        </div>
        <div className="col-span-2 p-2 rounded bg-indigo-900/30 border border-indigo-700/30">
          <span className="text-[10px] uppercase text-indigo-300">Cristais</span>
          <p className="text-sm text-gray-300">{crystals.join(", ") || "—"}</p>
        </div>
      </div>
    </div>
  );
}

/** Mapeamento de nós customizados */
const NODE_VIEW_MAP: Record<string, (props: PMBlockProps) => JSX.Element> = {
  tarotSpread: TarotSpreadBlock,
  natalChartSnapshot: NatalChartSnapshotBlock,
  ritualSpellCard: RitualSpellCardBlock,
};

/** Renderiza um nó genérico (texto, parágrafo, etc.) */
function renderNode({ node }: { node: PMNode }): JSX.Element {
  // Nó customizado (bloco interativo)
  const NodeView = NODE_VIEW_MAP[node.type];
  if (NodeView) {
    return <NodeView node={node} />;
  }

  switch (node.type) {
    case "doc":
      return (
        <div>
          {node.content?.map((child, i) => (
            <div key={i}>{renderNode({ node: child })}</div>
          ))}
        </div>
      );
    case "paragraph":
      return <ParagraphNode node={node} />;
    case "text":
      return <span>{node.text}</span>;
    case "heading":
      return (
        <h2 className="text-2xl font-serif font-bold text-gold mb-4">
          {node.content?.map((c) => (c.type === "text" ? c.text : "")).join("")}
        </h2>
      );
    case "bulletList":
      return (
        <ul className="list-disc pl-6 mb-4 text-sm text-gray-300">
          {node.content?.map((child, i) => (
            <li key={i}>
              {child.content?.map((t) => t.text).join("")}
            </li>
          ))}
        </ul>
      );
    case "orderedList":
      return (
        <ol className="list-decimal pl-6 mb-4 text-sm text-gray-300">
          {node.content?.map((child, i) => (
            <li key={i}>
              {child.content?.map((t) => t.text).join("")}
            </li>
          ))}
        </ol>
      );
    default:
      // Fallback: tenta renderizar texto
      return (
        <span>
          {node.content?.map((c) => (c.type === "text" ? c.text : "")).join("")}
        </span>
      );
  }
}

/** Componente principal: renderiza um documento ProseMirror */
export function ProseMirrorRenderer({ doc }: { doc: PMNode | null }) {
  useEffect(() => {
    // Aplica classes tipográficas do design (serif para títulos, sem-serif para corpo)
    // já definidas no globals.css via classes tailwind
  }, []);

  if (!doc) return <div className="text-muted">Conteúdo não disponível.</div>;

  return renderNode({ node: doc });
}

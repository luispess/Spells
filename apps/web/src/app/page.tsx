"use client";

import { useEffect, useRef } from "react";

export default function HomePage() {
  const moonNameRef = useRef<HTMLSpanElement>(null);
  const moonMetaRef = useRef<HTMLSpanElement>(null);
  const phasesRef = useRef<HTMLDivElement>(null);
  const moonPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const nav = document.getElementById("nav");
    const burger = document.getElementById("burger");
    const onScroll = () =>
      nav?.classList.toggle("solid", scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true });
    burger?.addEventListener("click", () => {
      const o = nav?.classList.toggle("open") ?? false;
      burger?.setAttribute("aria-expanded", String(o));
    });
    document.getElementById("links")?.addEventListener("click", () => {
      nav?.classList.remove("open");
      burger?.setAttribute("aria-expanded", "false");
    });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const CYC = 29.53058867;
    const SIGNS = [
      "Áries", "Touro", "Gêmeos", "Câncer", "Leão", "Virgem",
      "Libra", "Escorpião", "Sagitário", "Capricórnio", "Aquário", "Peixes",
    ];
    function moonLon(t: number) {
      const d = (+t - Date.UTC(2000, 0, 1, 12)) / 864e5,
        q = Math.PI / 180,
        L = 218.316 + 13.176396 * d,
        M = (134.963 + 13.064993 * d) * q,
        D = (297.85 + 12.190749 * d) * q,
        S = (357.529 + 0.98560028 * d) * q;
      return (((L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D) + 0.214 * Math.sin(2 * M) - 0.186 * Math.sin(S)) % 360) + 360) % 360;
    }
    function moonAt(date: Date) {
      const ph = ((((date.getTime() - new Date("2000-01-06T18:14:00Z").getTime()) / 864e5) % CYC) + CYC) % CYC;
      const lon = moonLon(date.getTime());
      const names: [number, string][] = [[1.85, "Lua Nova"], [5.54, "Lua Crescente Côncava"], [9.23, "Quarto Crescente"], [12.91, "Lua Crescente Gibosa"], [16.61, "Lua Cheia"], [20.3, "Lua Minguante Gibosa"], [23.99, "Quarto Minguante"], [27.68, "Lua Minguante Côncava"]];
      const name = (names.find((n) => ph < n[0]) || [0, "Lua Nova"])[1];
      return { ph, name, ill: Math.round((1 - Math.cos(ph / CYC * 2 * Math.PI)) / 2 * 100), sign: SIGNS[Math.floor(lon / 30)] };
    }
    function moonPath(ph: number) {
      const r = 80, c = 100, p = ph / CYC, k = Math.cos(p * 2 * Math.PI), rx = (r * Math.abs(k)).toFixed(2), wax = p < 0.5;
      const out = wax ? 1 : 0, inn = wax ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
      return `M${c} ${c - r}A${r} ${r} 0 0 ${out} ${c} ${c + r}A${rx} ${r} 0 0 ${inn} ${c} ${c - r}Z`;
    }
    const now = new Date();
    const m = moonAt(now);
    if (moonPathRef.current) moonPathRef.current.setAttribute("d", moonPath(m.ph));
    if (moonNameRef.current) moonNameRef.current.textContent = m.name;
    if (moonMetaRef.current) moonMetaRef.current.textContent = m.ill + "% iluminada · Lua em " + m.sign;
    const T: [number, string][] = [[0, "Lua Nova"], [CYC / 4, "Quarto Crescente"], [CYC / 2, "Lua Cheia"], [CYC * 0.75, "Quarto Minguante"]];
    if (phasesRef.current) {
      phasesRef.current.innerHTML = T.map(([t, n]) => ({ n, d: ((t - m.ph) % CYC + CYC) % CYC }))
        .sort((a: any, b: any) => a.d - b.d)
        .map((o: any) => `<div><b>${o.n}</b>${new Date(now.getTime() + o.d * 864e5).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} (aprox.)</div>`).join("");
    }
  }, []);

  return (
    <>
      <canvas id="sky" aria-hidden="true" />
      <section className="hero">
        <div className="rise">
          <span className="kicker">Para quem pratica em silêncio</span>
          <h1>Seu grimório digital,<span style={{ fontStyle: "italic", fontWeight: 500, background: "linear-gradient(100deg,#c4b5fd,#e8b95c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", paddingBottom: ".1em" }}>sob as estrelas.</span></h1>
          <p className="lead">Astrologia, tarô, numerologia e magia lunar num só lugar. Um blog editorial, uma comunidade sob pseudônimo e um diário privado que só você lê.</p>
          <div className="cta">
            <a href="#consulta" className="btn btn-p">Consultar os oráculos</a>
            <a href="#grimorio" className="btn btn-g">Conhecer o grimório</a>
          </div>
        </div>
        <div className="moon-panel" aria-live="polite">
          <svg className="moon-svg" viewBox="0 0 200 200" role="img" aria-label="Fase atual da Lua" id="moonSvg">
            <defs>
              <radialGradient id="mg" cx="40%" cy="35%">
                <stop offset="0" stopColor="#fff6dc" />
                <stop offset=".7" stopColor="#e8b95c" />
                <stop offset="1" stopColor="#b98a35" />
              </radialGradient>
              <clipPath id="mc"><circle cx="100" cy="100" r="80" /></clipPath>
            </defs>
            <circle cx="100" cy="100" r="80" fill="#171028" stroke="rgba(196,181,253,.25)" />
            <g id="moonLit" clipPath="url(#mc)">
              <path id="moonPath" ref={moonPathRef} fill="url(#mg)" />
              <circle cx="78" cy="78" r="9" fill="rgba(120,80,20,.18)" />
              <circle cx="122" cy="120" r="14" fill="rgba(120,80,20,.15)" />
              <circle cx="96" cy="140" r="6" fill="rgba(120,80,20,.18)" />
            </g>
          </svg>
          <div className="moon-name" id="moonName" ref={moonNameRef}>Lua Cheia</div>
          <div className="moon-meta" id="moonMeta" ref={moonMetaRef}>100% iluminada</div>
          <div className="phases" id="phases" ref={phasesRef}></div>
        </div>
      </section>

      <section id="oraculos">
        <div className="head">
          <span className="kicker">Oráculos</span>
          <h2>Ferramentas que leem o céu</h2>
          <p className="lead">Cálculos abertos e auditáveis, com precisão histórica e respeito à sua privacidade.</p>
        </div>
        <div className="bento">
          <article className="cell">
            <div className="glyph">☉</div>
            <h3>Mapa astral</h3>
            <p>Sol, Lua e Ascendente com resolução de fuso histórico via geo-tz. Precisão de 1900 até hoje.</p>
            <div className="wheel"></div>
          </article>
          <article className="cell">
            <div className="glyph">✦</div>
            <h3>Tarô interativo</h3>
            <p>Uma carta, três cartas ou Cruz Celta, na estrutura da edição de 1909.</p>
          </article>
          <article className="cell">
            <div className="glyph">Ⅰ</div>
            <h3>Numerologia</h3>
            <p>Caminho de vida, expressão e ano pessoal, com números mestres.</p>
          </article>
          <article className="cell">
            <div className="glyph">☾</div>
            <h3>Magia lunar</h3>
            <p>Fases, signos lunares e a correlação com as entradas do seu grimório ao longo do tempo.</p>
            <div className="wheel b"></div>
          </article>
        </div>
      </section>

      <section id="consulta">
        <div className="head">
          <span className="kicker">Em funcionamento</span>
          <h2>Consulte os oráculos agora</h2>
          <p className="lead">Uma prévia dos motores que alimentam o Spells. Toque na carta para virá-la.</p>
        </div>
        <div className="consult">
          <article className="panel">
            <h3>Tarô</h3>
            <p>Respire, pense numa pergunta e tire as cartas.</p>
            <div className="seg" role="group" aria-label="Tipo de tiragem">
              <button aria-pressed="true" data-n="1">Carta do dia</button>
              <button aria-pressed="false" data-n="3">Três cartas</button>
              <button aria-pressed="false" data-n="10">Cruz Celta</button>
            </div>
            <div className="spread" id="spread"></div>
            <ol className="reading" id="reading"></ol>
            <button className="btn btn-p" id="draw">Tirar cartas</button>
          </article>
          <article className="panel">
            <h3>Numerologia</h3>
            <p>Descubra seu caminho de vida pela data de nascimento.</p>
            <label htmlFor="bd" style={{ fontSize: ".85rem", color: "var(--muted)", marginBottom: ".4rem", display: "block" }}>Data de nascimento</label>
            <input type="date" id="bd" className="input" min="1900-01-01" />
            <div className="err" id="err" role="alert"></div>
            <button className="btn btn-p" id="calc">Calcular caminho de vida</button>
            <div className="res" id="res" hidden>
              <div className="ring">
                <svg viewBox="0 0 120 120">
                  <defs>
                    <linearGradient id="g">
                      <stop offset="0" stopColor="#c4b5fd" />
                      <stop offset="1" stopColor="#e8b95c" />
                    </linearGradient>
                  </defs>
                  <circle className="bg" cx="60" cy="60" r="54" />
                  <circle className="fg" id="fg" cx="60" cy="60" r="54" />
                </svg>
                <b id="num">7</b>
              </div>
              <p id="txt"></p>
            </div>
          </article>
        </div>
      </section>

      <section id="mapa">
        <div className="head">
          <span className="kicker">Mapa astral</span>
          <h2>O céu no instante em que você nasceu</h2>
          <p className="lead">Calculamos Sol, Lua e Ascendente a partir da data, da hora e do local. Tudo roda no seu aparelho: nada é enviado a servidores.</p>
        </div>
        <div className="mapa">
          <article className="panel">
            <h3>Dados de nascimento</h3>
            <p>O Ascendente muda de signo a cada duas horas, em média. Use a hora mais exata que tiver.</p>
            <div className="row2">
              <div>
                <label className="fl" htmlFor="mDate">Data</label>
                <input type="date" id="mDate" className="input" min="1900-01-01" />
              </div>
              <div>
                <label className="fl" htmlFor="mTime">Hora</label>
                <input type="time" id="mTime" className="input" />
              </div>
            </div>
            <label className="fl" htmlFor="mCity">Cidade</label>
            <select id="mCity" className="input"></select>
            <div className="row3" id="mCustom" hidden>
              <div>
                <label className="fl" htmlFor="mLat">Latitude</label>
                <input id="mLat" className="input" inputMode="decimal" placeholder="-23.55" />
              </div>
              <div>
                <label className="fl" htmlFor="mLon">Longitude</label>
                <input id="mLon" className="input" inputMode="decimal" placeholder="-46.63" />
              </div>
              <div>
                <label className="fl" htmlFor="mTz">Fuso (IANA)</label>
                <input id="mTz" className="input" value="America/Sao_Paulo" />
              </div>
            </div>
            <div className="err" id="mErr" role="alert"></div>
            <button className="btn btn-p" id="mGo">Calcular mapa</button>
          </article>
          <article className="panel">
            <svg className="wheel-svg" id="mWheel" viewBox="0 0 320 320" role="img" aria-label="Roda zodiacal"></svg>
            <ul className="big" id="mList" hidden aria-live="polite"></ul>
            <p className="note">Cálculo aproximado (cerca de 1° de precisão), com casas iguais a partir do Ascendente. Horário de verão e fusos históricos vêm do banco de dados do seu navegador.</p>
          </article>
        </div>
      </section>

      <section id="blog">
        <div className="head">
          <span className="kicker">Blog editorial</span>
          <h2>Leituras sob as estrelas</h2>
        </div>
        <div className="blog">
          <a className="post" href="#blog">
            <span className="tag">Astrologia</span>
            <h3>Como calcular o Ascendente sem errar o fuso</h3>
            <p>Por que o fuso histórico de cada cidade muda tudo no seu mapa, e como corrigir isso.</p>
            <span className="t">8 min de leitura</span>
          </a>
          <a className="post" href="#blog">
            <span className="tag">Tarô</span>
            <h3>A Cruz Celta, carta por carta</h3>
            <p>Como ler cada posição da tiragem mais icônica do tarô.</p>
            <span className="t">12 min de leitura</span>
          </a>
          <a className="post" href="#blog">
            <span className="tag">Magia lunar</span>
            <h3>Rituais por fase da lua</h3>
            <p>Do novilúnio à minguante: quando plantar, colher e guardar silêncio.</p>
            <span className="t">6 min de leitura</span>
          </a>
        </div>
      </section>

      <section id="grimorio" className="grim">
        <div>
          <span className="kicker">Grimório privado</span>
          <h2>Um diário que só você lê.</h2>
          <p className="lead">Registre sonhos, rituais, tiragens e insights. Cada entrada nasce privada, criptografada e ligada à fase lunar daquele dia.</p>
          <ul className="ticks">
            <li>Privado por padrão, sem exceções silenciosas</li>
            <li>Notas de áudio e imagens com URLs assinadas</li>
            <li>Sincronização offline e biometria no app</li>
            <li>Correlação com fases e signos lunares</li>
          </ul>
          <a href="#" className="btn btn-p">Criar minha conta</a>
        </div>
        <div className="phone" aria-hidden="true">
          <div className="pbar"><span id="pDate">Hoje</span>
            <svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          </div>
          <h4>Sonho com água escura</h4>
          <div className="d" id="pMoon">Lua Cheia</div>
          <div className="ln"></div>
          <div className="ln" style={{ width: "88%" }}></div>
          <div className="ln" style={{ width: "94%" }}></div>
          <div className="ln" style={{ width: "56%" }}></div>
          <div className="chips"><i>Privado</i><i>A Lua</i><i>Sonho</i></div>
        </div>
      </section>

      <section className="final">
        <h2>Abra seu grimório hoje.</h2>
        <a href="#" className="btn btn-p">Criar minha conta</a>
      </section>
    </>
  );
}

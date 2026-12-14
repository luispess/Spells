"use client";

import { useEffect, useRef, useState } from "react";

export default function HomePage() {
  const moonNameRef = useRef<HTMLSpanElement>(null);
  const moonMetaRef = useRef<HTMLSpanElement>(null);
  const phasesRef = useRef<HTMLDivElement>(null);
  const moonPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const CYC = 29.53058867;
    const SIGNS = [
      "Áries","Touro","Gêmeos","Câncer","Leão","Virgem",
      "Libra","Escorpião","Sagitário","Capricórnio","Aquário","Peixes",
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
      const ph = ((((date - new Date("2000-01-06T18:14:00Z")) / 864e5) % CYC) + CYC) % CYC;
      const lon = moonLon(date);
      const names = [[1.85, "Lua Nova"], [5.54, "Lua Crescente Côncava"], [9.23, "Quarto Crescente"], [12.91, "Lua Crescente Gibosa"], [16.61, "Lua Cheia"], [20.3, "Lua Minguante Gibosa"], [23.99, "Quarto Minguante"], [27.68, "Lua Minguante Côncava"]];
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
    const T = [[0, "Lua Nova"], [CYC / 4, "Quarto Crescente"], [CYC / 2, "Lua Cheia"], [CYC * 0.75, "Quarto Minguante"]];
    if (phasesRef.current) {
      phasesRef.current.innerHTML = T.map(([t, n]) => ({ n, d: ((t - m.ph) % CYC + CYC) % CYC }))
        .sort((a: any, b: any) => a.d - b.d)
        .map((o: any) => `<div><b>${o.n}</b>${new Date(now.getTime() + o.d * 864e5).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} (aprox.)</div>`).join("");
    }
  }, []);

  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <meta name="theme-color" content="#07050d" />
        <meta name="description" content="Spells: grimório digital com astrologia, tarô, numerologia e magia lunar. Privado por padrão." />
        <title>Spells — Grimório Digital, Astrologia, Tarô e Magia Lunar</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <canvas id="sky" aria-hidden="true" />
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
          <button className="burger" id="burger" aria-label="Abrir menu" aria-expanded="false">
            <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.6" fill="none">
              <path d="M2 5h14M2 13h14" />
            </svg>
          </button>
        </header>
        <main>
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
        </main>

        <footer>
          <div className="foot">
            <div>
              <a href="#" className="logo" style={{ fontSize: "1.6rem", color: "var(--gold)" }}>✦ Spells</a>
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
            <p><strong>Aviso:</strong> o Spells tem finalidade cultural, simbólica e reflexiva. Não substitui acompanhamento médico, psicológico, jurídico ou financeiro. Nenhum conteúdo promete curas, diagnósticos ou resultados garantidos.</p>
            <small>© 2026 Spells. Feito sob as estrelas.</small>
          </div>
        </footer>
        <script
          dangerouslySetInnerHTML={{
            __html: `
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=document.getElementById('nav'),burger=document.getElementById('burger');
addEventListener('scroll',()=>nav.classList.toggle('solid',scrollY>40),{passive:true});
burger.addEventListener('click',()=>{const o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
document.getElementById('links').addEventListener('click',()=>{nav.classList.remove('open');burger.setAttribute('aria-expanded',false)});
/* céu */
(function(){const c=document.getElementById('sky'),x=c.getContext('2d');let W,H,D,S=[],sh=null,t=0;function size(){D=Math.min(devicePixelRatio||1,2);W=c.width=innerWidth*D;H=c.height=innerHeight*D;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';S=Array.from({length:Math.round(innerWidth*innerHeight/5500)},()=>({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.1+.3)*D,p:Math.random()*6.28,s:Math.random()*.03+.008,z:Math.random()*.6+.2,g:Math.random()<.18}))}function draw(){x.clearRect(0,0,W,H);t++;for(const s of S){const y=((s.y-scrollY*s.z*.25*D)%H+H)%H,a=RM?.6:.25+.6*Math.abs(Math.sin(s.p+t*s.s));x.globalAlpha=a;x.fillStyle=s.g?'#e8b95c':'#efe9f8';x.beginPath();x.arc(s.x,y,s.r,0,6.283);x.fill()}if(!RM){if(!sh&&Math.random()<.003)sh={x:Math.random()*W*.8,y:Math.random()*H*.4,l:0};if(sh){sh.l++;const px=sh.x+sh.l*9*D,py=sh.y+sh.l*4*D;const g=x.createLinearGradient(px-90*D,py-40*D,px,py);g.addColorStop(0,'rgba(232,185,92,0)');g.addColorStop(1,'rgba(255,240,200,.9)');x.globalAlpha=Math.max(0,1-sh.l/45);x.strokeStyle=g;x.lineWidth=1.5*D;x.beginPath();x.moveTo(px-90*D,py-40*D);x.lineTo(px,py);x.stroke();if(sh.l>45)sh=null}requestAnimationFrame(draw)}}size();draw();addEventListener('resize',size)})();
/* lua */
const CYC=29.53058867,SIGNS=['Áries','Touro','Gêmeos','Câncer','Leão','Virgem','Libra','Escorpião','Sagitário','Capricórnio','Aquário','Peixes'];
function moonLon(t){const d=(+t-Date.UTC(2000,0,1,12))/864e5,q=Math.PI/180,L=218.316+13.176396*d,M=(134.963+13.064993*d)*q,D=(297.85+12.190749*d)*q,S=(357.529+.98560028*d)*q;return(((L+6.289*Math.sin(M)+1.274*Math.sin(2*D-M)+.658*Math.sin(2*D)+.214*Math.sin(2*M)-.186*Math.sin(S))%360)+360)%360}
function moonAt(date){const ph=((((date-new Date('2000-01-06T18:14:00Z'))/864e5)%CYC)+CYC)%CYC;const lon=moonLon(date);const names=[[1.85,'Lua Nova'],[5.54,'Lua Crescente Côncava'],[9.23,'Quarto Crescente'],[12.91,'Lua Crescente Gibosa'],[16.61,'Lua Cheia'],[20.3,'Lua Minguante Gibosa'],[23.99,'Quarto Minguante'],[27.68,'Lua Minguante Côncava']];const name=(names.find(n=>ph<n[0])||[0,'Lua Nova'])[1];return{ph,name,ill:Math.round((1-Math.cos(ph/CYC*2*Math.PI))/2*100),sign:SIGNS[Math.floor(lon/30)]}}
function moonPath(ph){const r=80,c=100,p=ph/CYC,k=Math.cos(p*2*Math.PI),rx=(r*Math.abs(k)).toFixed(2),wax=p<.5;const out=wax?1:0,inn=wax?(k>0?0:1):(k>0?1:0);return\`M\${c} \${c-r}A\${r} \${r} 0 0 \${out} \${c} \${c+r}A\${rx} \${r} 0 0 \${inn} \${c} \${c-r}Z\`}
(()=>{const now=new Date(),m=moonAt(now);document.getElementById('moonPath').setAttribute('d',moonPath(m.ph));document.getElementById('moonLit').setAttribute('transform','translate(200 0) scale(-1 1)');document.getElementById('moonName').textContent=m.name;document.getElementById('moonMeta').textContent=m.ill+'% iluminada · Lua em '+m.sign;document.getElementById('pMoon').textContent=m.name+' em '+m.sign;document.getElementById('pDate').textContent=now.toLocaleDateString('pt-BR',{day:'numeric',month:'long'});const T=[[0,'Lua Nova'],[CYC/4,'Quarto Crescente'],[CYC/2,'Lua Cheia'],[CYC*.75,'Quarto Minguante']];document.getElementById('phases').innerHTML=T.map(([t,n])=>({n,d:((t-m.ph)%CYC+CYC)%CYC})).sort((a,b)=>a.d-b.d).map(o=>\`<div><b>\${o.n}</b>\${new Date(now.getTime()+o.d*864e5).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})} (aprox.)</div>\`).join('')})();
/* tarô */
const DECK=[['0','O Louco','✧','Começos, espontaneidade e fé no desconhecido.'],['I','O Mago','☿','Vontade, manifestação e poder pessoal.'],['II','A Sacerdotisa','☽','Intuição, mistério e sabedoria silenciosa.'],['III','A Imperatriz','♀','Abundância, criação e cuidado.'],['IV','O Imperador','♈','Estrutura, autoridade e estabilidade.'],['V','O Hierofante','♉','Tradição, ensino e orientação.'],['VI','Os Amantes','♊','Escolha, união e valores alinhados.'],['VII','O Carro','♋','Direção, vitória e movimento decidido.'],['VIII','A Justiça','♎','Equilíbrio, verdade e consequência.'],['IX','O Eremita','♍','Introspecção, busca interior e solitude.'],['X','A Roda da Fortuna','♃','Ciclos, mudança e destino em movimento.'],['XI','A Força','♌','Coragem, domínio sereno e compaixão.'],['XII','O Enforcado','♆','Pausa, entrega e nova perspectiva.'],['XIII','A Morte','♏','Transformação, fim necessário e renascimento.'],['XIV','A Temperança','♐','Equilíbrio, moderação e cura.'],['XV','O Diabo','♑','Apego, sombra e consciência dos desejos.'],['XVI','A Torre','♂','Ruptura, revelação e reconstrução.'],['XVII','A Estrela','♒','Esperança, inspiração e renovação.'],['XVIII','A Lua','♓','Ilusão, instinto e mistério profundo.'],['XIX','O Sol','☉','Clareza, alegria e vitalidade.'],['XX','O Julgamento','♇','Despertar, chamado e renascimento.'],['XXI','O Mundo','♄','Realização, integração e plenitude.']];
let mode=1,busy=false,shown=[];
const V='\\uFE0E';
const POS=['Presente','Desafio','Base','Passado','Consciente','Futuro próximo','Você','Ambiente','Esperanças e medos','Resultado'];
const POSD=['O que ocupa você agora','O que cruza o seu caminho','A raiz da situação','O que ficou para trás','O que você almeja','O que se aproxima','Como você se vê','As influências ao redor','O que você espera e teme','Para onde tudo caminha'];
const slotHTML=(i,lab)=>\`<div class="slot p\${i+1}">\${lab?\`<em>\${lab}</em>\`:''}<button class="tc" data-i="\${i}" aria-label="Virar carta"><div class="ti"><div class="tf tb">✦</div><div class="tf tt"><span class="n"></span><span class="s"></span><span class="m"></span></div></div></button><small></small></div>\`;
function setup(){const L=mode===10?POS:mode===3?['Passado','Presente','Futuro']:[''];document.getElementById('spread').className='spread'+(mode===10?' celtic':'');document.getElementById('spread').innerHTML=L.map((l,i)=>slotHTML(i,l)).join('');document.getElementById('reading').innerHTML='';shown=[]}
function reveal(el,p,rev){const f=el.querySelector('.tt');f.querySelector('.n').textContent=p[0];f.querySelector('.s').textContent=p[2]+V;f.querySelector('.m').textContent=p[1];el.classList.toggle('rev',rev);el.parentElement.querySelector('small').textContent=(rev?'Invertida: ':'')+p[3];el.classList.add('on')}
function draw(){if(busy)return;busy=true;const cards=[...document.querySelectorAll('.tc')],was=cards.some(c=>c.classList.contains('on'));if(was)cards.forEach(c=>{c.classList.remove('on');c.parentElement.querySelector('small').textContent=''});document.getElementById('reading').innerHTML='';const deck=[...DECK];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}const picks=cards.map((_,i)=>[deck[i],Math.random()<.25]);shown=picks.map(p=>p[0][1]);const w=was?800:0,step=mode===10?260:450;cards.forEach((c,i)=>setTimeout(()=>reveal(c,picks[i][0],picks[i][1]),w+i*step));setTimeout(()=>{busy=false;if(mode===10)document.getElementById('reading').innerHTML=picks.map(([p,r],i)=>\`<li><b>\${i+1}. \${POS[i]} · \${p[1]}\${r?' (invertida)':''}</b>\${POSD[i]}: \${p[3]}</li>\`).join('')},w+cards.length*step+900)}
document.getElementById('draw').addEventListener('click',draw);
document.getElementById('spread').addEventListener('click',e=>{const c=e.target.closest('.tc');if(!c||busy||mode===10)return;if(c.classList.contains('on')){c.classList.remove('on');return}const left=DECK.filter(p=>!shown.includes(p[1])),p=left[Math.floor(Math.random()*left.length)];shown.push(p[1]);reveal(c,p,Math.random()<.25)});
document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{if(busy)return;document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));mode=+b.dataset.n;setup()}));
setup();
/* numerologia */
const NM={1:'Liderança, iniciativa e individualidade.',2:'Cooperação, sensibilidade e diplomacia.',3:'Expressão, criatividade e comunicação.',4:'Estrutura, trabalho e estabilidade.',5:'Liberdade, mudança e experiência.',6:'Cuidado, família e responsabilidade.',7:'Introspecção, análise e espiritualidade.',8:'Poder, realização material e autoridade.',9:'Conclusão, humanitarismo e compaixão.',11:'Intuição elevada e inspiração (número mestre).',22:'Construtor de grandes obras (número mestre).',33:'Mestre curador e servidor (número mestre).'};
const red=n=>{while(n>9&&n!==11&&n!==22&&n!==33)n=[...String(n)].reduce((a,d)=>a+ +d,0);return n};
document.getElementById('bd').max=new Date().toISOString().slice(0,10);
document.getElementById('calc').addEventListener('click',()=>{const v=document.getElementById('bd').value,err=document.getElementById('err'),res=document.getElementById('res');if(!v){err.textContent='Informe sua data de nascimento.';res.hidden=true;return}const[y,m,d]=v.split('-').map(Number);if(y<1900||new Date(v)>new Date()){err.textContent='Use uma data entre 1900 e hoje.';res.hidden=true;return}err.textContent='';const n=red(red(d)+red(m)+red(y));document.getElementById('num').textContent=n;document.getElementById('txt').textContent=NM[n];res.hidden=false;const fg=document.getElementById('fg');fg.style.transition='none';fg.style.strokeDashoffset=339.3;fg.getBoundingClientRect();fg.style.transition='';fg.style.strokeDashoffset=339.3*(1-n/33)});
/* mapa astral */
const rad=Math.PI/180,mod=a=>((a%360)+360)%360;const SG=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];const SK=['iniciativa e coragem','constância e prazer','curiosidade e troca','cuidado e memória','brilho e generosidade','método e cuidado','equilíbrio e relação','intensidade e profundidade','busca e expansão','ambição e disciplina','originalidade e visão','sensibilidade e imaginação'];
const CITIES=[['São Paulo, SP',-23.55,-46.63,'America/Sao_Paulo'],['Rio de Janeiro, RJ',-22.91,-43.17,'America/Sao_Paulo'],['Brasília, DF',-15.79,-47.88,'America/Sao_Paulo'],['Belo Horizonte, MG',-19.92,-43.94,'America/Sao_Paulo'],['Salvador, BA',-12.97,-38.51,'America/Bahia'],['Fortaleza, CE',-3.73,-38.52,'America/Fortaleza'],['Recife, PE',-8.05,-34.88,'America/Recife'],['Porto Alegre, RS',-30.03,-51.23,'America/Sao_Paulo'],['Curitiba, PR',-25.43,-49.27,'America/Sao_Paulo'],['Florianópolis, SC',-27.6,-48.55,'America/Sao_Paulo'],['Goiânia, GO',-16.68,-49.25,'America/Sao_Paulo'],['Manaus, AM',-3.12,-60.02,'America/Manaus'],['Belém, PA',-1.46,-48.5,'America/Belem'],['Lisboa, Portugal',38.72,-9.14,'Europe/Lisbon'],['Nova York, EUA',40.71,-74.01,'America/New_York'],['Londres, Reino Unido',51.51,-.13,'Europe/London']];
document.getElementById('mCity').innerHTML=CITIES.map((c,i)=>\`<option value="\${i}">\${c[0]}</option>\`).join('')+'<option value="x">Outra cidade…</option>';
document.getElementById('mCity').addEventListener('change',e=>{document.getElementById('mCustom').hidden=e.target.value!=='x'});
function tzOff(tz,ms){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(new Date(ms)).map(o=>[o.type,o.value]));return Date.UTC(+p.year,p.month-1,+p.day,+p.hour,+p.minute,+p.second)-Math.floor(ms/1000)*1000}
function localToUTC(y,m,d,h,mi,tz){const g=Date.UTC(y,m-1,d,h,mi);let u=g-tzOff(tz,g);u=g-tzOff(tz,u);return u}
function sunLon(ms){const d=(ms-Date.UTC(2000,0,1,12))/864e5,g=(357.528+.9856003*d)*rad;return mod(280.46+.9856474*d+1.915*Math.sin(g)+.02*Math.sin(2*g))}
function ascendant(ms,lat,lon){const d=(ms-Date.UTC(2000,0,1,12))/864e5,eps=(23.4393-4e-7*d)*rad,r=mod(280.46061837+360.98564736629*d+lon)*rad,f=lat*rad;return mod(Math.atan2(Math.cos(r),-(Math.sin(r)*Math.cos(eps)+Math.tan(f)*Math.sin(eps)))/rad)}
const fmt=l=>{const dg=l%30;return SG[Math.floor(l/30)]+' '+Math.floor(dg)+'°'+String(Math.floor((dg%1)*60)).padStart(2,'0')+'′'}
function wheel(asc,pl){const c=160,R=150,R2=118,R3=70,off=asc==null?0:asc,P=(l,r)=>{const a=(180-(l-off))*rad;return[(c+r*Math.cos(a)).toFixed(1),(c-r*Math.sin(a)).toFixed(1)]};let s=[R,R2,R3].map(r=>\`<circle class="wr" cx="\${c}" cy="\${c}" r="\${r}"/>\`).join('');for(let k=0;k<12;k++){const[a,b]=P(k*30,R),[e,f]=P(k*30,R2),[x,y]=P(k*30+15,(R+R2)/2);s+=\`<line class="wl" x1="\${a}" y1="\${b}" x2="\${e}" y2="\${f}"/><text class="wg" x="\${x}" y="\${y}">\${SG[k]}\\uFE0E</text>\`;if(asc!=null){const[g,h]=P(asc+k*30,R2),[i,j]=P(asc+k*30,R3);s+=\`<line class="wh" x1="\${g}" y1="\${h}" x2="\${i}" y2="\${j}"/>\`}}if(asc!=null){const[x,y]=P(asc,R3-14);s+=\`<text class="wg" x="\${x}" y="\${y}" style="fill:#e8b95c;font-size:12px">AC</text>\`}(pl||[]).forEach(([l,g,col])=>{const[x,y]=P(l,(R2+R3)/2);s+=\`<circle cx="\${x}" cy="\${y}" r="13" fill="#0c0718" stroke="\${col}"/><text class="wp" x="\${x}" y="\${y}" fill="\${col}">\${g}</text>\`});return s}
document.getElementById('mWheel').innerHTML=wheel(null);
document.getElementById('mDate').max=new Date().toISOString().slice(0,10);
document.getElementById('mGo').addEventListener('click',()=>{const e=document.getElementById('mErr'),v=document.getElementById('mDate').value,t=document.getElementById('mTime').value,ci=document.getElementById('mCity').value;let lat,lon,tz;if(ci==='x'){lat=parseFloat(document.getElementById('mLat').value.replace(',','.'));lon=parseFloat(document.getElementById('mLon').value.replace(',','.'));tz=document.getElementById('mTz').value.trim()}else{[,lat,lon,tz]=CITIES[+ci]}if(!v||!t){e.textContent='Informe a data e a hora de nascimento.';return}const[y,m,d]=v.split('-').map(Number),[h,mi]=t.split(':').map(Number);if(y<1900||new Date(v)>new Date()){e.textContent='Use uma data entre 1900 e hoje.';return}if(!(Math.abs(lat)<=66)||!(Math.abs(lon)<=180)){e.textContent='Informe latitude (até 66°) e longitude válidas.';return}let ms;try{ms=localToUTC(y,m,d,h,mi,tz)}catch(_){e.textContent='Fuso inválido. Use o formato America/Sao_Paulo.';return}e.textContent='';const sun=sunLon(ms),moon=moonLon(ms),asc=ascendant(ms,lat,lon);document.getElementById('mWheel').innerHTML=wheel(asc,[[sun,'☉','#e8b95c'],[moon,'☽','#c4b5fd']]);const R=[['☉ Sol','Sua essência',sun],['☽ Lua','Suas emoções',moon],['↑ Ascendente','Como você chega ao mundo',asc]];document.getElementById('mList').hidden=false;document.getElementById('mList').innerHTML=R.map(([n,r,l])=>\`<li><span>\${n}<small>\${r} · \${SK[Math.floor(l/30)]}</small></span><b>\${fmt(l)}</b></li>\`).join('')});
            `,
          }}
        />
      </body>
    </html>
  );
}

      </body>
    </html>
  );
}

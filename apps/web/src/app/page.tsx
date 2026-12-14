"use client";

import { useEffect, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";

export default function HomePage() {
  const moonNameRef = useRef<HTMLDivElement>(null);
  const moonMetaRef = useRef<HTMLDivElement>(null);
  const phasesRef = useRef<HTMLDivElement>(null);
  const moonPathRef = useRef<SVGPathElement>(null);
  const [mapaApi, setMapaApi] = useState<{ ok: boolean; error?: string } | null>(null);

  useEffect(() => {
    const nav = document.getElementById("nav");
    const burger = document.getElementById("burger");
    const onScroll = () => nav?.classList.toggle("solid", scrollY > 40);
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
    /* céu */
    (() => {
      const c = document.getElementById("sky"),
        x = c?.getContext("2d");
      if (!x) return;
      let W, H, D, S = [], sh = null, t = 0;
      function size() {
        D = Math.min(devicePixelRatio || 1, 2);
        W = c.width = innerWidth * D;
        H = c.height = innerHeight * D;
        c.style.width = innerWidth + "px";
        c.style.height = innerHeight + "px";
        S = Array.from({ length: Math.round(innerWidth * innerHeight / 5500) }, () => ({
          x: Math.random() * W, y: Math.random() * H,
          r: (Math.random() * 1.1 + .3) * D, p: Math.random() * 6.28,
          s: Math.random() * .03 + .008, z: Math.random() * .6 + .2,
          g: Math.random() < .18
        }));
      }
      function draw() {
        x.clearRect(0, 0, W, H);
        t++;
        for (const s of S) {
          const y = ((s.y - scrollY * s.z * .25 * D) % H + H) % H,
            a = matchMedia('(prefers-reduced-motion: reduce)').matches ? .6 : .25 + .6 * Math.abs(Math.sin(s.p + t * s.s));
          x.globalAlpha = a;
          x.fillStyle = s.g ? '#e8b95c' : '#efe9f8';
          x.beginPath(); x.arc(s.x, y, s.r, 0, 6.283); x.fill();
        }
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          if (!sh && Math.random() < .003) sh = { x: Math.random() * W * .8, y: Math.random() * H * .4, l: 0 };
          if (sh) {
            sh.l++;
            const px = sh.x + sh.l * 9 * D, py = sh.y + sh.l * 4 * D;
            const g = x.createLinearGradient(px - 90 * D, py - 40 * D, px, py);
            g.addColorStop(0, 'rgba(232,185,92,0)'); g.addColorStop(1, 'rgba(255,240,200,.9)');
            x.globalAlpha = Math.max(0, 1 - sh.l / 45); x.strokeStyle = g; x.lineWidth = 1.5 * D;
            x.beginPath(); x.moveTo(px - 90 * D, py - 40 * D); x.lineTo(px, py); x.stroke();
            if (sh.l > 45) sh = null;
          }
          requestAnimationFrame(draw);
        }
      }
      size(); draw(); addEventListener('resize', size);
    })();

    /* lua */
    const CYC = 29.53058867, SIGNS = ['Áries','Touro','Gêmeos','Câncer','Leão','Virgem','Libra','Escorpião','Sagitário','Capricórnio','Aquário','Peixes'];
    function moonLon(t) {
      const d = (+t - Date.UTC(2000, 0, 1, 12)) / 864e5, q = Math.PI / 180,
        L = 218.316 + 13.176396 * d, M = (134.963 + 13.064993 * d) * q,
        D = (297.85 + 12.190749 * d) * q, S = (357.529 + .98560028 * d) * q;
      return (((L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + .658 * Math.sin(2 * D) + .214 * Math.sin(2 * M) - .186 * Math.sin(S)) % 360) + 360) % 360;
    }
    function moonAt(date) {
      const ph = ((((date - new Date('2000-01-06T18:14:00Z')) / 864e5) % CYC) + CYC) % CYC;
      const lon = moonLon(date);
      const names = [[1.85,'Lua Nova'],[5.54,'Lua Crescente Côncava'],[9.23,'Quarto Crescente'],[12.91,'Lua Crescente Gibosa'],[16.61,'Lua Cheia'],[20.3,'Lua Minguante Gibosa'],[23.99,'Quarto Minguante'],[27.68,'Lua Minguante Côncava']];
      const name = (names.find(n => ph < n[0]) || [0,'Lua Nova'])[1];
      return { ph, name, ill: Math.round((1 - Math.cos(ph / CYC * 2 * Math.PI)) / 2 * 100), sign: SIGNS[Math.floor(lon / 30)] };
    }
    function moonPath(ph) {
      const r = 80, c = 100, p = ph / CYC, k = Math.cos(p * 2 * Math.PI), rx = (r * Math.abs(k)).toFixed(2), wax = p < .5;
      const out = wax ? 1 : 0, inn = wax ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
      return `M${c} ${c - r}A${r} ${r} 0 0 ${out} ${c} ${c + r}A${rx} ${r} 0 0 ${inn} ${c} ${c - r}Z`;
    }
    (() => {
      const now = new Date(), m = moonAt(now);
      document.getElementById('moonPath')?.setAttribute('d', moonPath(m.ph));
      document.getElementById('moonLit')?.setAttribute('transform', 'translate(200 0) scale(-1 1)');
      document.getElementById('moonName')?.textContent = m.name;
      document.getElementById('moonMeta')?.textContent = m.ill + '% iluminada · Lua em ' + m.sign;
      document.getElementById('pMoon')?.textContent = m.name + ' em ' + m.sign;
      document.getElementById('pDate')?.textContent = now.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
      const T = [[0,'Lua Nova'],[CYC/4,'Quarto Crescente'],[CYC/2,'Lua Cheia'],[CYC*.75,'Quarto Minguante']];
      document.getElementById('phases')?.innerHTML = T.map(([t, n]) => ({ n, d: ((t - m.ph) % CYC + CYC) % CYC }))
        .sort((a, b) => a.d - b.d).map(o => `<div><b>${o.n}</b>${new Date(now.getTime() + o.d * 864e5).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} (aprox.)</div>`).join('');
    })();

    /* tarô */
    const DECK = [['0','O Louco','✧','Começos, espontaneidade e fé no desconhecido.'],['I','O Mago','☿','Vontade, manifestação e poder pessoal.'],['II','A Sacerdotisa','☽','Intuição, mistério e sabedoria silenciosa.'],['III','A Imperatriz','♀','Abundância, criação e cuidado.'],['IV','O Imperador','♈','Estrutura, autoridade e estabilidade.'],['V','O Hierofante','♉','Tradição, ensino e orientação.'],['VI','Os Amantes','♊','Escolha, união e valores alinhados.'],['VII','O Carro','♋','Direção, vitória e movimento decidido.'],['VIII','A Justiça','♎','Equilíbrio, verdade e consequência.'],['IX','O Eremita','♍','Introspecção, busca interior e solitude.'],['X','A Roda da Fortuna','♃','Ciclos, mudança e destino em movimento.'],['XI','A Força','♌','Coragem, domínio sereno e compaixão.'],['XII','O Enforcado','♆','Pausa, entrega e nova perspectiva.'],['XIII','A Morte','♏','Transformação, fim necessário e renascimento.'],['XIV','A Temperança','♐','Equilíbrio, moderação e cura.'],['XV','O Diabo','♑','Apego, sombra e consciência dos desejos.'],['XVI','A Torre','♂','Ruptura, revelação e reconstrução.'],['XVII','A Estrela','♒','Esperança, inspiração e renovação.'],['XVIII','A Lua','♓','Ilusão, instinto e mistério profundo.'],['XIX','O Sol','☉','Clareza, alegria e vitalidade.'],['XX','O Julgamento','♇','Despertar, chamado e renascimento.'],['XXI','O Mundo','♄','Realização, integração e plenitude.']];
    let mode = 1, busy = false, shown = [];
    const V = '\uFE0E', POS = ['Presente','Desafio','Base','Passado','Consciente','Futuro próximo','Você','Ambiente','Esperanças e medos','Resultado'];
    const POSD = ['O que ocupa você agora','O que cruza o seu caminho','A raiz da situação','O que ficou para trás','O que você almeja','O que se aproxima','Como você se vê','As influências ao redor','O que você espera e teme','Para onde tudo caminha'];
    const slotHTML = (i, lab) => `<div class="slot p${i + 1}">${lab ? `<em>${lab}</em>` : ''}<button class="tc" data-i="${i}" aria-label="Virar carta"><div class="ti"><div class="tf tb">✦</div><div class="tf tt"><span class="n"></span><span class="s"></span><span class="m"></span></div></div></button><small></small></div>`;
    function setup() {
      const L = mode === 10 ? POS : mode === 3 ? ['Passado', 'Presente', 'Futuro'] : [];
      document.getElementById('spread')?.className = 'spread' + (mode === 10 ? ' celtic' : '');
      document.getElementById('spread')?.innerHTML = L.map((l, i) => slotHTML(i, l)).join('');
      document.getElementById('reading')?.innerHTML = '';
      shown = [];
    }
    function reveal(el, p, rev) {
      const f = el.querySelector('.tt');
      f.querySelector('.n').textContent = p[0];
      f.querySelector('.s').textContent = p[2] + V;
      f.querySelector('.m').textContent = p[1];
      el.classList.toggle('rev', rev);
      el.parentElement.querySelector('small')?.textContent = (rev ? 'Invertida: ' : '') + p[3];
      el.classList.add('on');
    }
    async function draw() {
      if (busy) return;
      busy = true;
      const cards = [...document.querySelectorAll('.tc')], was = cards.some(c => c.classList.contains('on'));
      if (was) cards.forEach(c => { c.classList.remove('on'); c.parentElement.querySelector('small')?.textContent = ''; });
      document.getElementById('reading')?.innerHTML = '';

      try {
        let result;
        if (mode === 10) result = await trpc.oracle.tarotCelticCross.query({});
        else if (mode === 3) result = await trpc.oracle.tarotPastPresentFuture.query({});
        else result = await trpc.oracle.tarotCardOfTheDay.query({});

        const L = mode === 10 ? POS : mode === 3 ? ['Passado', 'Presente', 'Futuro'] : [];
        document.getElementById('spread')?.className = 'spread' + (mode === 10 ? ' celtic' : '');
        document.getElementById('spread')?.innerHTML = L.map((l, i) => slotHTML(i, l)).join('');
        shown = result.cards.map(c => c.card.id);
        result.cards.forEach((item, i) => {
          const el = document.querySelector('.tc[data-i="' + i + '"]');
          if (el) reveal(el, [item.card.id, item.card.name, item.card.meaningUpright, item.card.meaningReversed], item.reversed);
        });
        if (mode === 10) document.getElementById('reading')?.innerHTML = result.cards.map((item, i) => `<li><b>${i + 1}. ${POS[i]} · ${item.card.name}${item.reversed ? ' (invertida)' : ''}</b>${POSD[i]}: ${item.card.meaningUpright}</li>`).join('');
        busy = false;
        return;
      } catch (err) {
        // fallback para cálculo local
      }

      const deck = [...DECK];
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      const picks = cards.map((_, i) => [deck[i], Math.random() < .25]);
      shown = picks.map(p => p[0][1]);
      const w = was ? 800 : 0, step = mode === 10 ? 260 : 450;
      cards.forEach((c, i) => setTimeout(() => reveal(c, picks[i][0], picks[i][1]), w + i * step));
      setTimeout(() => { busy = false; if (mode === 10) document.getElementById('reading')?.innerHTML = picks.map(([p, r], i) => `<li><b>${i + 1}. ${POS[i]} · ${p[1]}${r ? ' (invertida)' : ''}</b>${POSD[i]}: ${p[3]}</li>`).join(''); }, w + cards.length * step + 900);
    }
    document.getElementById('draw')?.addEventListener('click', () => { void draw(); });
    document.getElementById('spread')?.addEventListener('click', e => {
      const c = e.target.closest('.tc');
      if (!c || busy || mode === 10) return;
      if (c.classList.contains('on')) { c.classList.remove('on'); return; }
      const left = DECK.filter(p => !shown.includes(p[1])), p = left[Math.floor(Math.random() * left.length)];
      shown.push(p[1]); reveal(c, p, Math.random() < .25);
    });
    document.querySelectorAll('.seg button')?.forEach(b => b.addEventListener('click', () => {
      if (busy) return;
      document.querySelectorAll('.seg button')?.forEach(x => x.setAttribute('aria-pressed', x === b));
      mode = +b.dataset.n; setup();
    }));
    setup();

    /* numerologia */
    const NM = { 1: 'Liderança, iniciativa e individualidade.', 2: 'Cooperação, sensibilidade e diplomacia.', 3: 'Expressão, criatividade e comunicação.', 4: 'Estrutura, trabalho e estabilidade.', 5: 'Liberdade, mudança e experiência.', 6: 'Cuidado, família e responsabilidade.', 7: 'Introspecção, análise e espiritualidade.', 8: 'Poder, realização material e autoridade.', 9: 'Conclusão, humanitarismo e compaixão.', 11: 'Intuição elevada e inspiração (número mestre).', 22: 'Construtor de grandes obras (número mestre).', 33: 'Mestre curador e servidor (número mestre).' };
    const red = n => { while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = [...String(n)].reduce((a, d) => a + +d, 0); return n; };
    document.getElementById('bd')?.max = new Date().toISOString().slice(0, 10);
    document.getElementById('calc')?.addEventListener('click', async () => {
      const v = document.getElementById('bd')?.value, err = document.getElementById('err'), res = document.getElementById('res');
      if (!v) { err.textContent = 'Informe sua data de nascimento.'; res.hidden = true; return; }
      const [y, m, d] = v.split('-').map(Number);
      if (y < 1900 || new Date(v) > new Date()) { err.textContent = 'Use uma data entre 1900 e hoje.'; res.hidden = true; return; }
      err.textContent = '';

      // Tenta a API tRPC primeiro
      try {
        const result = await trpc.oracle.numerology.query({ fullName: "Usuário", birthDate: v + "T00:00:00Z" });
        document.getElementById('num')?.textContent = result.lifePath;
        document.getElementById('txt')?.textContent = NM[result.lifePath] || "Caminho de vida calculado pelo servidor.";
        res.hidden = false;
        const fg = document.getElementById('fg');
        fg.style.transition = 'none'; fg.style.strokeDashoffset = 339.3; fg.getBoundingClientRect(); fg.style.transition = ''; fg.style.strokeDashoffset = 339.3 * (1 - result.lifePath / 33);
        return;
      } catch (err) {
        // Fallback para cálculo local
      }

      // Cálculo local (fallback)
      const n = red(red(d) + red(m) + red(y));
      document.getElementById('num')?.textContent = n;
      document.getElementById('txt')?.textContent = NM[n];
      res.hidden = false;
      const fg = document.getElementById('fg');
      fg.style.transition = 'none'; fg.style.strokeDashoffset = 339.3; fg.getBoundingClientRect(); fg.style.transition = ''; fg.style.strokeDashoffset = 339.3 * (1 - n / 33);
    });

    /* mapa astral */
    const rad = Math.PI / 180, mod = a => ((a % 360) + 360) % 360;
    const SG = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
    const SK = ['iniciativa e coragem','constância e prazer','curiosidade e troca','cuidado e memória','brilho e generosidade','atenção aos detalhes','equilíbrio e relação','intensidade e profundidade','busca e expansão','ambição e disciplina','originalidade e visão','sensibilidade e imaginação'];
    const CITIES = [['São Paulo, SP',-23.55,-46.63,'America/Sao_Paulo'],['Rio de Janeiro, RJ',-22.91,-43.17,'America/Sao_Paulo'],['Brasília, DF',-15.79,-47.88,'America/Sao_Paulo'],['Belo Horizonte, MG',-19.92,-43.94,'America/Sao_Paulo'],['Salvador, BA',-12.97,-38.51,'America/Bahia'],['Fortaleza, CE',-3.73,-38.52,'America/Fortaleza'],['Recife, PE',-8.05,-34.88,'America/Recife'],['Porto Alegre, RS',-30.03,-51.23,'America/Sao_Paulo'],['Curitiba, PR',-25.43,-49.27,'America/Sao_Paulo'],['Florianópolis, SC',-27.6,-48.55,'America/Sao_Paulo'],['Goiânia, GO',-16.68,-49.25,'America/Sao_Paulo'],['Manaus, AM',-3.12,-60.02,'America/Manaus'],['Belém, PA',-1.46,-48.5,'America/Belem'],['Lisboa, Portugal',38.72,-9.14,'Europe/Lisbon'],['Nova York, EUA',40.71,-74.01,'America/New_York'],['Londres, Reino Unido',51.51,-.13,'Europe/London']];
    document.getElementById('mCity')?.innerHTML = CITIES.map((c, i) => `<option value="${i}">${c[0]}</option>`).join('') + '<option value="x">Outra cidade…</option>';
    document.getElementById('mCity')?.addEventListener('change', e => { document.getElementById('mCustom')?.hidden = e.target.value !== 'x'; });
    function tzOff(tz, ms) {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms)).map(o => [o.type, o.value]));
      return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
    }
    function localToUTC(y, m, d, h, mi, tz) {
      const g = Date.UTC(y, m - 1, d, h, mi); let u = g - tzOff(tz, g); u = g - tzOff(tz, u); return u;
    }
    function sunLon(ms) {
      const d = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, g = (357.528 + .9856003 * d) * rad; return mod(280.46 + .9856474 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g));
    }
    function ascendant(ms, lat, lon) {
      const d = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, eps = (23.4393 - 4e-7 * d) * rad, r = mod(280.46061837 + 360.98564736629 * d + lon) * rad, f = lat * rad; return mod(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(eps) + Math.tan(f) * Math.sin(eps))) / rad);
    }
    function mcLon(ms, lon) {
      const d = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, e = (23.4393 - 4e-7 * d) * rad, r = mod(280.46061837 + 360.98564736629 * d + lon) * rad; return mod(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) / rad);
    }
    function placidus(ms, lat, lon, asc, mc) {
      const d = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, e = (23.4393 - 4e-7 * d) * rad, r = mod(280.46061837 + 360.98564736629 * d + lon), f = lat * rad;
      const el = a => mod(Math.atan2(Math.sin(a * rad), Math.cos(a * rad) * Math.cos(e)) / rad);
      const cusp = (k, base, up) => { let a = base; for (let n = 0; n < 30; n++) { const dl = Math.atan(Math.tan(e) * Math.sin(a * rad)), H = Math.acos(Math.max(-1, Math.min(1, -Math.tan(f) * Math.tan(dl))) / rad); a = up ? r + k * H : r + 180 - k * (180 - H); } return el(a); };
      const c11 = cusp(1 / 3, r + 30, 1), c12 = cusp(2 / 3, r + 60, 1), c2 = cusp(2 / 3, r + 120, 0), c3 = cusp(1 / 3, r + 150, 0);
      return [asc, c2, c3, mod(mc + 180), mod(c11 + 180), mod(c12 + 180), mod(asc + 180), mod(c2 + 180), mod(c3 + 180), mc, c11, c12];
    }
    const fmt = l => { const dg = l % 30; return SIGNS[Math.floor(l / 30)] + ' ' + Math.floor(dg) + '°' + String(Math.floor((dg % 1) * 60)).padStart(2, '0') + '′'; };
    const PL = [['☿','Mercúrio','Como você pensa e se comunica',[.38709927,.00000037,.20563593,.00001906,7.00497902,-.00594749,252.2503235,149472.67411175,77.45779628,.16047689,48.33076593,-.12534081]],['♀','Vênus','Como você ama e valoriza',[.72333566,.0000039,.00677672,-.00004107,3.39467605,-.0007889,181.9790995,58517.81538729,131.60246718,.00268329,76.67984255,-.27769418]],['♂','Marte','Como você age e deseja',[1.52371034,.00001847,.0933941,.00007882,1.84969142,-.00813131,-4.55343205,19140.30268499,-23.94362959,.44441088,49.55953891,-.29257343]],['♃','Júpiter','Onde você se expande',[5.202887,-.00011607,.04838624,-.00013253,1.30439695,-.00183714,34.39644051,3034.74612775,14.72847983,.21252668,100.47390909,.20469106]],['♄','Saturno','Onde você amadurece',[9.53667594,-.0012506,.05386179,-.00050991,2.48599187,.00193609,49.95424423,1222.49362201,92.59887831,-.41897216,113.66242448,-.28867794]],['♅','Urano','Onde você inova',[19.18916464,-.00196176,.04725744,-.00004397,.77263783,-.00242939,313.23810451,428.48202785,170.9542763,.40805281,74.01692503,.04240589]],['♆','Netuno','Onde você sonha',[30.06992276,.00026291,.00859048,.00005105,1.77004347,.00035372,-55.12002969,218.45945325,44.96476227,-.32241464,131.78422574,-.00508664]],['♇','Plutão','Onde você se transforma',[39.48211675,-.00031596,.2488273,.0000517,17.14001206,.00004818,238.92903833,145.20780515,224.06891629,-.04062942,110.30393684,-.01183482]]];
    const EARTH = [1.00000261,.00000562,.01671123,-.00004392,-.00001531,-.01294668,100.46457166,35999.37244981,102.93768193,.32327364,0,0];
    function helio(E, T) {
      const [a0, a1, e0, e1, i0, i1, l0, l1, w0, w1, o0, o1] = E, a = a0 + a1 * T, e = e0 + e1 * T, I = (i0 + i1 * T) * rad, wb = w0 + w1 * T, O = (o0 + o1 * T) * rad, w = wb - (o0 + o1 * T);
      let M = mod(l0 + l1 * T - wb); M = (M > 180 ? M - 360 : M) * rad; let u = M + e * Math.sin(M);
      for (let k = 0; k < 8; k++) u -= (u - e * Math.sin(u) - M) / (1 - e * Math.cos(u));
      const xp = a * (Math.cos(u) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(u), cw = Math.cos(w), sw = Math.sin(w), co = Math.cos(O), so = Math.sin(O), ci = Math.cos(I);
      return [(cw * co - sw * so * ci) * xp + (-sw * co - cw * so * ci) * yp, (cw * so + sw * co * ci) * xp + (-sw * so + cw * co * ci) * yp];
    }
    function planetLon(E, ms) {
      const T = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5 / 36525, [x, y] = helio(E, T), [ex, ey] = helio(EARTH, T); return mod(Math.atan2(y - ey, x - ex) / rad + 1.3969713 * T);
    }
    const retro = (E, ms) => (((planetLon(E, ms + 864e5) - planetLon(E, ms)) + 540) % 360) - 180 < 0;
    const ASP = [['Conjunção', 0, 8, '#e8b95c', '☌'], ['Sextil', 60, 5, '#8b5cf6', '⚹'], ['Quadratura', 90, 7, '#fb7185', '□'], ['Trígono', 120, 7, '#8b5cf6', '△'], ['Oposição', 180, 8, '#fb7185', '☍']];
    const HT = ['Identidade e aparência','Recursos e valores','Comunicação e irmãos','Lar e raízes','Criatividade e prazer','Rotina e saúde','Parcerias','Transformação e intimidade','Visão e viagens','Carreira e vocação','Amigos e projetos','Inconsciente e recolhimento'];
    function aspects(B) {
      const out = []; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { if (i === 2 || j === 2) continue; let d = Math.abs(B[i][3] - B[j][3]); if (d > 180) d = 360 - d; for (const [n, a, o, c, sy] of ASP) { const e = Math.abs(d - a); if (e <= o - (i < 2 ? 0 : 2)) { out.push({ a: B[i], b: B[j], n, e, c, ang: a, s: sy }); break; } } } return out.sort((x, y) => x.e - y.e);
    }
    function wheel(asc, pl, asp, cu, mc) {
      const c = 160, R = 150, R2 = 118, R3 = 70, off = asc == null ? 0 : asc, P = (l, r) => { const a = (180 + (l - off)) * rad; return [(c + r * Math.cos(a)).toFixed(1), (c - r * Math.sin(a)).toFixed(1)]; };
      let s = [R, R2, R3].map(r => `<circle class="wr" cx="${c}" cy="${c}" r="${r}"/>`).join('');
      for (let k = 0; k < 12; k++) { const [a, b] = P(k * 30, R), [e, f] = P(k * 30, R2), [x, y] = P(k * 30 + 15, (R + R2) / 2); s += `<line class="wl" x1="${a}" y1="${b}" x2="${e}" y2="${f}"/><text class="wg" x="${x}" y="${y}">${SG[k]}\uFE0E</text>`; if (cu) { const [g, h] = P(cu[k], R2), [i, j] = P(cu[k], R3); s += `<line class="wh" x1="${g}" y1="${h}" x2="${i}" y2="${j}"/>`; } }
      (asp || []).forEach(([l1, l2, col]) => { const [a, b] = P(l1, R3), [e, f] = P(l2, R3); s += `<line x1="${a}" y1="${b}" x2="${e}" y2="${f}" stroke="${col}" stroke-width="1" opacity=".6"/>`; });
      if (cu) { for (let k = 0; k < 12; k++) { const [x, y] = P(cu[k] + mod(cu[(k + 1) % 12] - cu[k]) / 2, R3 - 30); s += `<text class="wn" x="${x}" y="${y}">${k + 1}</text>`; } }
      if (asc != null) { const [x, y] = P(asc, R3 - 14); s += `<text class="wg" x="${x}" y="${y}" style="fill:#e8b95c;font-size:12px">AC</text>`; }
      if (mc != null) { const [x, y] = P(mc, R3 - 14); s += `<text class="wg" x="${x}" y="${y}" style="fill:#e8b95c;font-size:12px">MC</text>`; }
      const sp = (pl || []).map(([l, g, col]) => ({ g, col, r: mod(l - off) })).sort((a, b) => a.r - b.r);
      sp.forEach(o => o.d = o.r); for (let it = 0; it < 40; it++) for (let i = 1; i < sp.length; i++) { const df = sp[i].d - sp[i - 1].d; if (df < 15) { const m = (15 - df) / 2; sp[i].d += m; sp[i - 1].d -= m; } }
      sp.forEach(o => { const [tx, ty] = P(off + o.r, R2), [ux, uy] = P(off + o.r, R2 - 8), [x, y] = P(off + o.d, (R2 + R3) / 2); s += `<line x1="${tx}" y1="${ty}" x2="${ux}" y2="${uy}" stroke="${o.col}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="12" fill="#0c0718" stroke="${o.col}"/><text class="wp" x="${x}" y="${y}" fill="${o.col}">${o.g}</text>`; });
      return s;
    }
    document.getElementById('mWheel')?.innerHTML = wheel(null);
    document.getElementById('mDate')?.max = new Date().toISOString().slice(0, 10);
    document.getElementById('mGo')?.addEventListener('click', () => {
      const e = document.getElementById('mErr'), v = document.getElementById('mDate')?.value, t = document.getElementById('mTime')?.value, ci = document.getElementById('mCity')?.value;
      let lat, lon, tz;
      if (ci === 'x') { lat = parseFloat(document.getElementById('mLat')?.value.replace(',', '.')); lon = parseFloat(document.getElementById('mLon')?.value.replace(',', '.')); tz = document.getElementById('mTz')?.value.trim(); } else { [, lat, lon, tz] = CITIES[+ci]; }
      if (!v || !t) { e.textContent = 'Informe a data e a hora de nascimento.'; return; }
      const [y, m, d] = v.split('-').map(Number), [h, mi] = t.split(':').map(Number);
      if (y < 1900 || new Date(v) > new Date()) { e.textContent = 'Use uma data entre 1900 e hoje.'; return; }
      if (!(Math.abs(lat) <= 66) || !(Math.abs(lon) <= 180)) { e.textContent = 'Informe latitude (até 66°) e longitude válidas.'; return; }
      let ms; try { ms = localToUTC(y, m, d, h, mi, tz); } catch (_) { e.textContent = 'Fuso inválido. Use o formato America/Sao_Paulo.'; return; }
      e.textContent = '';

      setMapaApi({ ok: false });
      try {
        const result = await trpc.oracle.natalChart.query({
          fullName: "Usuário",
          dateOfBirth: v + "T00:00:00Z",
          timeOfBirth: t,
          city: lat.toString() + "," + lon.toString(),
          country: "Brasil",
        });
        setMapaApi({ ok: true });
        if (result && result.chart && result.chart.planetPositions) {
          renderMapaFromApi(result.chart, result.geocoding, result.timezone);
          return;
        }
      } catch (err) {
        setMapaApi({ ok: false, error: String(err) });
      }

      const sun = sunLon(ms), moon = moonLon(ms), asc = ascendant(ms, lat, lon);
      const B = [['☉','Sol','Sua essência',sun,0,'#e8b95c'],['☽','Lua','Suas emoções',moon,0,'#c4b5fd'],['↑','Ascendente','Como você chega ao mundo',asc,0,'#e8b95c']];
      PL.forEach(q => B.push([q[0] + V, q[1], q[2], planetLon(q[3], ms), retro(q[3], ms), '#e9ddff']));
      const mc = mcLon(ms, lon), CU = $('mHs')?.value === 'e' ? Array.from({ length: 12 }, (_, k) => mod(asc + k * 30)) : placidus(ms, lat, lon, asc, mc), AS = aspects(B);
      const hs = l => { for (let k = 0; k < 12; k++) if (mod(l - CU[k]) < mod(CU[(k + 1) % 12] - CU[k])) return k + 1; return 1; };
      document.getElementById('mWheel')?.innerHTML = wheel(asc, B.filter(b => b[1] !== 'Ascendente').map(b => [b[3], b[0], b[5]]), AS.filter(x => x.ang).map(x => [x.a[3], x.b[3], x.c]), CU, mc);
      document.getElementById('mList')?.hidden = false;
      document.getElementById('mList')?.innerHTML = B.map(([g, n, r, l, rt], i) => `<li><span>${g} ${n}<small>${r}${i < 3 ? ' · ' + SK[Math.floor(l / 30)] : ''}${i === 2 ? '' : ' · Casa ' + hs(l)}</small></span><b>${fmt(l)}${rt ? ' ℞' : ''}</b></li>`).join('') + `<li><span>⌃ Meio do Céu<small>Sua vocação e imagem pública</small></span><b>${fmt(mc)}</b></li>`;
      document.getElementById('mAspL')?.innerHTML = AS.length ? AS.map(x => `<li><span>${x.a[0]} ${x.a[1]} ${x.s} ${x.b[0]} ${x.b[1]}<small>${x.n}</small></span><b>${x.e.toFixed(1)}°</b></li>`).join('') : '<li><span>Nenhum aspecto maior dentro da órbita.</span></li>';
      document.getElementById('mAsp')?.querySelector('summary')?.textContent = 'Aspectos (' + AS.length + ')';
      document.getElementById('mAsp')?.hidden = false;
      document.getElementById('mHouseL')?.innerHTML = HT.map((t, k) => { const inn = B.filter((b, i) => i !== 2 && hs(b[3]) === k + 1).map(b => b[0]).join(' '); return `<li><span>Casa ${k + 1}<small>${t}${inn ? ' · ' + inn : ''}</small></span><b>${fmt(CU[k])}</b></li>`; }).join('');
      document.getElementById('mHouses')?.hidden = false;

      function renderMapaFromApi(chart: any, geo: any, tz: any) {
        const B = [['☉','Sol','Sua essência',chart.sunSign,0,'#e8b95c'],['☽','Lua','Suas emoções',chart.moonSign,0,'#c4b5fd'],['↑','Ascendente','Como você chega ao mundo',chart.ascendantSign,0,'#e8b95c']];
        (chart.planetPositions || []).forEach((p: any) => {
          const g = p.planet === 'Sun' ? '☉' : p.planet === 'Moon' ? '☽' : p.planet === 'Mercury' ? '☿' : p.planet === 'Venus' ? '♀' : p.planet === 'Mars' ? '♂' : p.planet === 'Jupiter' ? '♃' : p.planet === 'Saturn' ? '♄' : p.planet === 'Uranus' ? '♅' : p.planet === 'Neptune' ? '♆' : p.planet === 'Pluto' ? '♇' : '✦';
          B.push([g, p.sign, '', p.longitude, p.retrograde, '#e9ddff']);
        });
        document.getElementById('mWheel')?.innerHTML = wheel(chart.ascendantSign ? 0 : undefined, B.filter(b => b[1] !== 'Ascendente').map(b => [b[3], b[0], b[5]]), [], [], undefined);
        document.getElementById('mList')?.hidden = false;
        document.getElementById('mList')?.innerHTML = B.map(([g, n, r, l]) => `<li><span>${g} ${n}<small>${r}</small></span><b>${fmt(l)}</b></li>`).join('');
        document.getElementById('mAspL')?.innerHTML = '<li><span>Aspectos via servidor.</span></li>';
        document.getElementById('mAsp')?.hidden = false;
        document.getElementById('mHouseL')?.innerHTML = '<li><span>Casas via servidor.</span></li>';
        document.getElementById('mHouses')?.hidden = false;
        document.getElementById('mErr')?.textContent = 'Mapa calculado via servidor (tRPC). ' + (geo ? geo.city + ', ' + geo.country : '') + ' · Fuso: ' + (tz?.timezone || 'desconhecido');
      }

      /* sinastria */
      function bodiesAt(ms, lat, lon) {
        return [['☉','Sol',sunLon(ms)],['☽','Lua',moonLon(ms)],['↑','Ascendente',ascendant(ms,lat,lon)],['⌃','Meio do Céu',mcLon(ms,lon)],...PL.map(q => [q[0] + V, q[1], planetLon(q[3], ms)])];
      }
      function synAspects(A, B) {
        const out = []; A.forEach((p, i) => B.forEach((q, j) => { let d = Math.abs(p[2] - q[2]); if (d > 180) d = 360 - d; const lum = i < 4 || j < 4; for (const [n, a, o, c, sy] of ASP) { const e = Math.abs(d - a); if (e <= o - (lum ? 0 : 2)) { out.push({ p, q, n, e, c, ang: a, s: sy }); break; } } })); return out.sort((x, y) => x.e - y.e);
      }
      function spreadD(a, gap) {
        a.sort((x, y) => x.r - y.r); a.forEach(o => o.d = o.r); for (let it = 0; it < 40; it++) for (let i = 1; i < a.length; i++) { const df = a[i].d - a[i - 1].d; if (df < gap) { const m = (gap - df) / 2; a[i].d += m; a[i - 1].d -= m; } } return a;
      }
      function synWheel(A, B, asp) {
        const c = 160, P = (l, r) => { const t = (180 + l) * rad; return [(c + r * Math.cos(t)).toFixed(1), (c - r * Math.sin(t)).toFixed(1)]; };
        let s = [150, 122, 58].map(r => `<circle class="wr" cx="${c}" cy="${c}" r="${r}"/>`).join('');
        for (let k = 0; k < 12; k++) { const [a, b] = P(k * 30, 150), [e, f] = P(k * 30, 122), [x, y] = P(k * 30 + 15, 136); s += `<line class="wl" x1="${a}" y1="${b}" x2="${e}" y2="${f}"/><text class="wg" x="${x}" y="${y}">${SG[k]}\uFE0E</text>`; }
        asp.forEach(([l1, l2, col]) => { const [a, b] = P(l1, 58), [e, f] = P(l2, 58); s += `<line x1="${a}" y1="${b}" x2="${e}" y2="${f}" stroke="${col}" stroke-width="1" opacity=".5"/>`; });
        [[A, 84, '#e8b95c'], [B, 107, '#c4b5fd']].forEach(([L, r, col]) => spreadD(L.filter(q => q[1] !== 'Ascendente' && q[1] !== 'Meio do Céu').map(q => ({ g: q[0], r: q[2] })), 2 * Math.asin(11 / r) / rad).forEach(o => { const [x, y] = P(o.d, r); s += `<circle cx="${x}" cy="${y}" r="10" fill="#0c0718" stroke="${col}"/><text class="wp" x="${x}" y="${y}" fill="${col}">${o.g}</text>`; }));
        return s;
      }
      const SYN = [['Sol','Lua','identidade e acolhimento emocional'],['Lua','Lua','ritmo e necessidades emocionais'],['Vênus','Marte','atração e química'],['Sol','Sol','propósito e identidade'],['Mercúrio','Mercúrio','comunicação e modo de pensar'],['Vênus','Vênus','valores e afeto'],['Saturno','Sol','compromisso e estrutura'],['Saturno','Lua','compromisso e estrutura'],['Saturno','Vênus','compromisso e estrutura'],['Ascendente','Sol','primeira impressão e reconhecimento'],['Ascendente','Lua','primeira impressão e reconhecimento']];
      const REL = ['mesmo signo, com reconhecimento fácil e espelhamento dos excessos','signos vizinhos, sem aspecto direto, que aprendem um com o outro','sextil, colaboração leve e curiosa','quadratura, fricção que move e pede acordos','trígono entre signos do mesmo elemento, com uma linguagem de base em comum','sem aspecto direto, o encontro se constrói por outros pontos do mapa','oposição, atração entre polos que pedem equilíbrio','sem aspecto direto, o encontro se constrói por outros pontos do mapa','trígono entre signos do mesmo elemento, com uma linguagem de base em comum','quadratura, fricção que move e pede acordos','sextil, colaboração leve e curiosa','signos vizinhos, sem aspecto direto, que aprendem um com o outro'];
      const esc = t => t.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
      const TODAY = new Date().toISOString().slice(0, 10), COPT = CITIES.map((c, i) => `<option value="${i}">${c[0]}</option>`).join('') + '<option value="x">Outra cidade…</option>';
      const bform = (p, l) => `<article class="panel"><h3>${l}</h3><label class="fl" for="${p}N">Nome (opcional)</label><input id="${p}N" class="input" maxlength="30" autocomplete="off"><div class="row2"><div><label class="fl" for="${p}D">Data</label><input type="date" id="${p}D" class="input" min="1900-01-01" max="${TODAY}"></div><div><label class="fl" for="${p}T">Hora</label><input type="time" id="${p}T" class="input"></div></div><label class="fl" for="${p}C">Cidade</label><select id="${p}C" class="input">${COPT}</select><div class="row3" id="${p}X" hidden><div><label class="fl" for="${p}La">Latitude</label><input id="${p}La" class="input" inputmode="decimal" placeholder="-23.55"></div><div><label class="fl" for="${p}Lo">Longitude</label><input id="${p}Lo" class="input" inputmode="decimal" placeholder="-46.63"></div><div><label class="fl" for="${p}Tz">Fuso</label><input id="${p}Tz" class="input" value="America/Sao_Paulo"></div></div></article>`;
      document.getElementById('sForms')?.innerHTML = bform('a', 'Pessoa 1') + bform('b', 'Pessoa 2');
      document.getElementById('sForms')?.addEventListener('change', e => { if (e.target.tagName === 'SELECT') document.getElementById(e.target.id.slice(0, -1) + 'X')?.hidden = e.target.value !== 'x'; });
      function readBirth(p) {
        const v = document.getElementById(p + 'D')?.value, t = document.getElementById(p + 'T')?.value, ci = document.getElementById(p + 'C')?.value; let lat, lon, tz;
        if (ci === 'x') { lat = parseFloat(document.getElementById(p + 'La')?.value.replace(',', '.')); lon = parseFloat(document.getElementById(p + 'Lo')?.value.replace(',', '.')); tz = document.getElementById(p + 'Tz')?.value.trim(); } else { [, lat, lon, tz] = CITIES[+ci]; }
        if (!v || !t) return { e: 'informe data e hora.' }; const [y, m, d] = v.split('-').map(Number), [h, mi] = t.split(':').map(Number);
        if (y < 1900 || new Date(v) > new Date()) return { e: 'use uma data entre 1900 e hoje.' }; if (!(Math.abs(lat) <= 66) || !(Math.abs(lon) <= 180)) return { e: 'informe latitude (até 66°) e longitude válidas.' }; try { return { ms: localToUTC(y, m, d, h, mi, tz), lat, lon }; } catch (_) { return { e: 'fuso inválido (ex.: America/Sao_Paulo).' }; }
      }
      document.getElementById('sGo')?.addEventListener('click', () => {
        const er = document.getElementById('sErr'), a = readBirth('a'), b = readBirth('b');
        if (a.e || b.e) { er.textContent = a.e ? 'Pessoa 1: ' + a.e : 'Pessoa 2: ' + b.e; return; }
        er.textContent = '';
        const nA = document.getElementById('aN')?.value.trim() || 'Pessoa 1', nB = document.getElementById('bN')?.value.trim() || 'Pessoa 2', eA = esc(nA), eB = esc(nB), A = bodiesAt(a.ms, a.lat, a.lon), B = bodiesAt(b.ms, b.lat, b.lon), AS = synAspects(A, B), sg = l => Math.floor(l / 30), fx = n => n.toFixed(1).replace('.', ','), rel = i => REL[(sg(B[i][2]) - sg(A[i][2]) + 12) % 12];
        const h = AS.filter(x => x.ang === 60 || x.ang === 120).length, t = AS.filter(x => x.ang === 90 || x.ang === 180).length, cj = AS.filter(x => !x.ang).length;
        const bal = h > t * 1.3 ? 'predomina a fluidez: as energias tendem a se encontrar com facilidade' : t > h * 1.3 ? 'predomina a tensão criativa, que pede conversa e acordos' : 'há equilíbrio entre fluidez e desafio';
        const sum = `<p>O Sol de ${eA} está em ${SIGNS[sg(A[0][2])]} e o de ${eB} em ${SIGNS[sg(B[0][2])]}: ${rel(0)}. As Luas estão em ${SIGNS[sg(A[1][2])]} e ${SIGNS[sg(B[1][2])]}: ${rel(1)}.</p><p>Entre os dois mapas há ${AS.length} aspectos: ${h} harmônicos, ${t} tensos e ${cj} conjunções. No conjunto, ${bal}.</p>`;
        let hl = ''; SYN.forEach(([n1, n2, th]) => { const x = AS.find(x => (x.p[1] === n1 && x.q[1] === n2) || (x.p[1] === n2 && x.q[1] === n1)); if (x) hl += `<p><b>${th.charAt(0).toUpperCase() + th.slice(1)}.</b> ${x.p[0]} ${x.p[1]} de ${eA} ${x.s} ${x.q[0]} ${x.q[1]} de ${eB} (${fx(x.e)}°) ${AT[x.n]}.</p>`; }); if (!hl) hl = '<p>Nenhum dos pontos clássicos (Sol, Lua, Vênus, Marte, Mercúrio e Saturno) forma aspecto próximo. A conexão aparece nos demais pontos da lista.</p>';
        const li = AS.slice(0, 24).map(x => `<li><span>${x.p[0]} ${x.p[1]} (${eA}) ${x.s} ${x.q[0]} ${x.q[1]} (${eB})<small>${x.n}</small></span><b>${x.e.toFixed(1)}°</b></li>`).join('') + (AS.length > 24 ? `<li><span>E mais ${AS.length - 24} aspectos mais frouxos.</span></li>` : '');
        const bar = (n, c) => n ? `<i style="flex:${n};background:${c}"></i>` : '';
        document.getElementById('sOut')?.innerHTML = `<div class="mapa"><article class="panel"><svg class="wheel-svg" viewBox="0 0 320 320" role="img" aria-label="Roda de sinastria">${synWheel(A, B, AS.filter(x => x.ang).map(x => [x.p[2], x.q[2], x.c]))}</svg><div class="leg"><span style="color:#e8b95c">● ${eA} (anel interno)</span><span style="color:#c4b5fd">● ${eB} (anel externo)</span></div><div class="bal">${bar(h, '#8b5cf6')}${bar(cj, '#e8b95c')}${bar(t, '#fb7185')}</div><div class="leg"><span style="color:#8b5cf6">● Fluidez ${h}</span><span style="color:#e8b95c">● Conjunções ${cj}</span><span style="color:#fb7185">● Tensão ${t}</span></div></article><article class="panel"><div class="read">${sum}</div><details class="asp" open><summary>Pontos de destaque</summary><div class="read">${hl}</div></details><details class="asp"><summary>Aspectos entre os mapas (${AS.length})</summary><ul class="big">${li}</ul></details><p class="note">Leitura simbólica, para reflexão. Não prevê o destino de uma relação nem substitui conversa, escuta e cuidado entre as pessoas.</p></article></div>`;
        document.getElementById('sOut')?.hidden = false;
        document.getElementById('sOut')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      });
    }, []);

  return (
    <>
      <canvas id="sky" aria-hidden="true" />
      <header className="nav" id="nav">
        <a href="#" className="logo">✦ Spells</a>
        <nav className="links" id="links" aria-label="Principal">
          <a href="#oraculos">Oráculos</a>
          <a href="#consulta">Consulta</a>
          <a href="#mapa">Mapa astral</a>
          <a href="#sinastria">Sinastria</a>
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
      <main>
        <section className="hero">
          <div className="rise">
            <span className="kicker">Para quem pratica em silêncio</span>
            <h1>
              Seu grimório digital,<span style={{ fontStyle: "italic", fontWeight: 500, background: "linear-gradient(100deg,#c4b5fd,#e8b95c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", paddingBottom: ".1em" }}>sob as estrelas.</span>
            </h1>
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
              <p>Sol, Lua, planetas e Ascendente com resolução de fuso histórico via geo-tz. Precisão de 1900 até hoje.</p>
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
            <p className="lead">Calculamos Sol, Lua, Ascendente, Meio do Céu, planetas, casas e aspectos a partir da data, da hora e do local. Tudo roda no seu aparelho: nada é enviado a servidores.</p>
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
              <label className="fl" htmlFor="mHs">Sistema de casas</label>
              <select id="mHs" className="input">
                <option value="p">Placidus</option>
                <option value="e">Casas iguais</option>
              </select>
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
              <details className="asp" id="mRead" hidden open>
                <summary>Leitura do mapa</summary>
                <div className="read" id="mReadT"></div>
              </details>
              <details className="asp" id="mAsp" hidden open>
                <summary>Aspectos</summary>
                <ul className="big" id="mAspL"></ul>
              </details>
              <details className="asp" id="mHouses" hidden>
                <summary>Casas astrológicas</summary>
                <ul className="big" id="mHouseL"></ul>
              </details>
              <p className="note">Cálculo aproximado (cerca de 1° de precisão), com casas Placidus (ou iguais, se preferir). O símbolo ℞ indica movimento retrógrado. Linhas na roda: lilás para aspectos harmônicos (trígono e sextil) e rosa para tensos (quadratura e oposição). Orbes de 5° a 8°, menores entre planetas. Horário de verão e fusos históricos vêm do banco de dados do seu navegador.</p>
            </article>
          </div>
        </section>

        <section id="sinastria">
          <div className="head">
            <span className="kicker">Sinastria</span>
            <h2>Dois mapas, uma conversa</h2>
            <p className="lead">Compare duas pessoas e veja como os astros de uma tocam os da outra. Os dados ficam no seu aparelho.</p>
          </div>
          <div className="syn" id="sForms"></div>
          <div className="err" id="sErr" role="alert" style={{ marginTop: "1rem" }}></div>
          <button className="btn btn-p" id="sGo">Comparar mapas</button>
          <div id="sOut" hidden style={{ marginTop: "2.5rem" }} aria-live="polite"></div>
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
            <a href="#sinastria">Sinastria</a>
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
    </>
  );
}

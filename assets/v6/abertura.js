// Abertura: os quadros do vídeo avançam com a rolagem. Também cuida dos efeitos ligados à rolagem da página.
{
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), A = $('ab'), cv = $('filme'), cx = cv.getContext('2d', { alpha: false }), cenas = [...A.querySelectorAll('.cena')];
document.documentElement.classList.add('js');
// o título entra linha por linha
const h1 = A.querySelector('h1');
const linhas = () => { const t = h1.textContent; h1.innerHTML = t.split(' ').map(p => `<span>${p}</span>`).join(' '); const g = []; let y = null; [...h1.children].forEach(s => { if (y === null || Math.abs(s.offsetTop - y) > 5) { g.push([]); y = s.offsetTop; } g.at(-1).push(s.textContent); }); h1.innerHTML = g.map((l, i) => `<span class="l" style="--i:${i}"><span>${l.join(' ')}</span></span>`).join(' '); };
if (!calmo) { linhas(); let lg = innerWidth; addEventListener('resize', () => { if (innerWidth !== lg) { lg = innerWidth; h1.textContent = h1.textContent.replace(/\s+/g, ' '); linhas(); h1.querySelectorAll('.l>span').forEach(s => s.style.animation = 'none'); } }); }
// quadros: cada imagem é aberta antes de aparecer, e só as próximas da posição atual ficam na memória
const cel = matchMedia('(max-width:820px)'); let N = 0, pre = '', lote = 0, suja = true, alvo = 0, abertas = new Map(), baixadas = [], pedindo = new Set(), falhas = new Set(), mostrado = -1;
const fecha = m => m.close?.();
const baixa = i => baixadas[i] ??= fetch(`assets/abertura/${pre}-${String(i).padStart(3, '0')}.webp`).then(r => r.ok ? r.blob() : Promise.reject()).catch(() => null);
const abre = async i => {
  const eu = lote; pedindo.add(i);
  try {
    const b = await baixa(i); let m;
    if (b && window.createImageBitmap) m = await createImageBitmap(b); else { m = new Image(); m.src = `assets/abertura/${pre}-${String(i).padStart(3, '0')}.webp`; await m.decode(); if (window.createImageBitmap) m = await createImageBitmap(m); }
    if (eu !== lote) return fecha(m); abertas.set(i, m); if (Math.abs(i - alvo) < 12) suja = true;
  } catch { if (eu === lote) falhas.add(i); } finally { if (eu === lote) { pedindo.delete(i); cuida(); } }
};
// fixas: uma a cada 10, para nunca faltar imagem em uma rolagem rápida
const fixa = i => i % 10 === 0 || i === N - 1;
const cuida = () => {
  const c = Math.round(alvo), R = cel.matches ? 9 : 12;
  for (const [i, m] of abertas) if (!fixa(i) && Math.abs(i - c) > R + 4 && i !== mostrado) { abertas.delete(i); fecha(m); }
  const f = []; for (let d = 0; d <= R; d++) { f.push(c + d); d && f.push(c - d); } for (let i = 0; i < N; i += 10) f.splice(i ? 6 : 0, 0, i); f.push(N - 1);
  for (const i of f) { if (pedindo.size >= 4) break; if (i >= 0 && i < N && !abertas.has(i) && !pedindo.has(i) && !falhas.has(i)) abre(i); }
};
const carrega = async () => {
  const eu = ++lote; abertas.forEach(fecha); abertas = new Map(); baixadas = []; pedindo = new Set(); falhas = new Set(); mostrado = -1;
  pre = cel.matches ? 'c' : 'p'; N = cel.matches ? 79 : 111; cv.width = cel.matches ? 640 : 1440; cv.height = cel.matches ? 1386 : 810; cv.classList.remove('v'); cuida();
  // baixa o restante em segundo plano, do mais espaçado ao mais próximo
  for (const p of [10, 5, 2, 1]) for (let i = 0; i < N; i += p * 3) { if (eu !== lote) return; await Promise.all([0, 1, 2].map(k => i + k * p < N && baixa(i + k * p))); }
};
const pinta = f => {
  const c = Math.round(f); let a = -1; for (let d = 0; d < N && a < 0; d++) { if (abertas.has(c - d)) a = c - d; else if (abertas.has(c + d)) a = c + d; }
  if (a < 0) return false; if (a !== mostrado) { cx.drawImage(abertas.get(a), 0, 0, cv.width, cv.height); mostrado = a; } return true;
};
let s = null, ult = -1, hora = 0, topo = 0, curso = 1;
const mede = () => { const r = A.getBoundingClientRect(); topo = r.top + scrollY; curso = Math.max(1, r.height - innerHeight); ult = -1; };
const passo = t => {
  requestAnimationFrame(passo); const dt = Math.min(64, t - hora); hora = t; const bruto = (scrollY - topo) / curso; if (bruto > 1.4) return;
  const al = lim(bruto); s = s === null ? al : s + (al - s) * (1 - Math.exp(-dt / (cel.matches ? 70 : 105))); if (Math.abs(al - s) < .0003) s = al;
  if (s === ult && !suja) return; ult = s; alvo = lim((s - .03) / .82) * (N - 1); suja = false; cuida();
  if (pinta(alvo)) cv.classList.add('v');
  // [começa a entrar, entrou, começa a sair, saiu]
  [[-2, -1, .1, .2], [.3, .4, .56, .64], [.68, .78, 2, 3]].forEach(([a, b, c, d], i) => { const e = cenas[i], t = lim((s - a) / (b - a)), u = lim((s - c) / (d - c)), o = t * (1 - u), y = (1 - t) * 50 - u * 50; if (e.o === o) return; e.o = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.opacity = o; e.style.transform = `translate3d(0,${cel.matches ? '' : 'calc(-46% + '}${y.toFixed(1)}px${cel.matches ? '' : ')'},0)`; e.inert = o < .5; });
};
const foto = A.querySelector('img'), ajeita = () => { const H = Math.max(foto.clientHeight, foto.clientWidth * 1386 / 640); foto.style.objectPosition = cv.style.objectPosition = cel.matches ? `50% ${-Math.min(H - foto.clientHeight, H * .085)}px` : '82% 40%'; };
if (!calmo) { A.classList.add('viva'); mede(); carrega(); cel.addEventListener('change', () => { cenas.forEach(e => e.o = null); carrega(); }); new ResizeObserver(mede).observe(A); requestAnimationFrame(passo); }
ajeita(); addEventListener('resize', () => { ajeita(); mede(); });
// frase que acende, nome do rodapé e cabeçalho
const P = document.querySelector('#acende p'); if (!calmo) { P.setAttribute('aria-label', P.textContent); P.setAttribute('role', 'text'); P.innerHTML = P.textContent.split(' ').map(p => `<i aria-hidden="true">${p}</i>`).join(' '); }
const pal = [...P.querySelectorAll('i')], rol = () => {
  $('cab').classList.toggle('fx', scrollY > innerHeight * .5 && (calmo || A.getBoundingClientRect().bottom < 90)); if (calmo) return;
  const r = P.getBoundingClientRect(), t = lim((innerHeight * .86 - r.top) / (r.height + innerHeight * .34)); pal.forEach((e, i) => e.style.setProperty('--o', lim(t * (pal.length + 5) - i, 0, 5) / 5));
  const n = $('nome').parentNode.getBoundingClientRect(); $('nome').style.setProperty('--o', lim((innerHeight - n.top) / n.height));
}; addEventListener('scroll', rol, { passive: true }); addEventListener('resize', rol); rol();
if (!calmo) {
  document.querySelectorAll('h2').forEach(h => { const c = document.createElement('div'); h.before(c); c.append(h); h.classList.add('sb'); const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { h.classList.add('ja'); o.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' }); o.observe(c); });
  if (matchMedia('(hover:hover)').matches) document.querySelectorAll('.ob').forEach(e => { e.addEventListener('pointermove', v => { const r = e.getBoundingClientRect(), k = e.classList.contains('gr') ? 2.4 : 5; e.style.setProperty('--rx', ((v.clientX - r.left) / r.width - .5) * k); e.style.setProperty('--ry', (.5 - (v.clientY - r.top) / r.height) * k); }); e.addEventListener('pointerleave', () => { e.style.setProperty('--rx', 0); e.style.setProperty('--ry', 0); }); });
}
}

// Carrossel dos exemplos em profundidade: arrasta, clica, usa as setas ou os nomes.
{
const C = $('roda3'), it = [...C.querySelectorAll('.pag')], nm = [...$('nomes').children], n = it.length, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let pos = 0, alvo = 0, vel = 0, id = 0, ativo = -1, x0 = null, p0 = 0, andou = 0, t0 = 0;
const volta = d => ((d % n) + n + n / 2) % n - n / 2, qual = () => ((Math.round(alvo) % n) + n) % n;
const poe = () => it.forEach((e, i) => { const d = volta(i - pos), a = Math.abs(d), g = C.clientWidth, w = e.offsetWidth, k = Math.sign(d) * Math.min(a, 1) * w * .66 + Math.sign(d) * Math.max(0, a - 1) * w * .3; e.style.transform = `translate(-50%,0) translateX(${k}px) translateZ(${-Math.min(a, 2.4) * 250}px) rotateY(${-Math.sign(d) * Math.min(a, 1) * 38}deg)`; e.style.zIndex = 20 - Math.round(a * 4); e.style.opacity = a > 2.3 ? 0 : 1; e.style.pointerEvents = a > 2.3 ? 'none' : ''; e.style.setProperty('--s', Math.min(.55, a * .4)); });
const marca = () => { const q = qual(); if (q === ativo) return; ativo = q; it.forEach((e, i) => { e.classList.toggle('on', i === q); e.tabIndex = i === q ? 0 : -1; e.setAttribute('aria-hidden', i !== q); }); nm.forEach((b, i) => b.setAttribute('aria-pressed', i === q)); $('dt').textContent = it[q].dataset.t; $('dd').textContent = it[q].dataset.d; $('da').href = it[q].href; nm[q].parentNode.scrollTo({ left: nm[q].offsetLeft - nm[q].parentNode.clientWidth / 2 + nm[q].offsetWidth / 2, behavior: calmo ? 'auto' : 'smooth' }); };
const anda = () => { id = 0; const d = alvo - pos; pos += calmo ? d : d * .12; poe(); if (Math.abs(alvo - pos) > .0008 || x0 !== null) id = requestAnimationFrame(anda); else { pos = alvo; poe(); } };
const vai = a => { alvo = a; marca(); if (!id) id = requestAnimationFrame(anda); };
const ate = i => vai(alvo + volta(i - alvo));
$('ante').onclick = () => vai(Math.round(alvo) - 1); $('prox').onclick = () => vai(Math.round(alvo) + 1); nm.forEach((b, i) => b.onclick = () => ate(i));
C.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); vai(Math.round(alvo) + (e.key === 'ArrowLeft' ? -1 : 1)); it[ativo].focus({ preventScroll: true }); } });
it.forEach((e, i) => { e.addEventListener('click', v => { if (andou > 8 || i !== ativo) v.preventDefault(); if (andou <= 8 && i !== ativo) ate(i); }); e.addEventListener('dragstart', v => v.preventDefault()); });
C.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; p0 = alvo; andou = 0; });
addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; andou = Math.max(andou, Math.abs(d)); if (andou > 8) { vel = d; vai(p0 - d / (it[0].offsetWidth * .7)); } }, { passive: true });
const solta = () => { if (x0 === null) return; x0 = null; if (andou > 8) { const d = alvo - p0; vai(Math.round(Math.abs(d) > .16 && Math.abs(d) < .5 ? p0 + Math.sign(d) : alvo)); } }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
addEventListener('resize', poe); new IntersectionObserver(([e]) => C.classList.toggle('vis', e.isIntersecting), { threshold: .35 }).observe(C); marca(); poe();
}

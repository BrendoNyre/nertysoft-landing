// Rodapé: a mesma luz azul da abertura acompanha o mouse e ilumina o nome. Sem mouse, ela passeia devagar.
{
const R = $('rod'), luz = $('luz'), nome = $('nome'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let w = 1, h = 1, px = 0, py = 0, x = 0, y = 0, on = false, id = 0, tocou = -9999;
const mede = () => { w = R.clientWidth; h = R.clientHeight; if (!x) { x = px = w / 2; y = py = h * .55; } };
const poe = () => { luz.style.transform = `translate3d(${x}px,${y}px,0)`; nome.style.setProperty('--mx', x - nome.offsetLeft + 'px'); nome.style.setProperty('--my', y - nome.offsetTop + 'px'); };
const anda = t => { id = on ? requestAnimationFrame(anda) : 0; if (t - tocou > 2500) { px = w * (.5 + .34 * Math.sin(t * .0004)); py = h * (.55 + .08 * Math.sin(t * .0007)); } x += (px - x) * .09; y += (py - y) * .09; poe(); };
mede(); poe(); new ResizeObserver(() => { mede(); poe(); }).observe(R);
if (!calmo) {
  R.addEventListener('pointermove', e => { const r = R.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; tocou = performance.now(); });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !id) id = requestAnimationFrame(anda); }).observe(R);
}
}

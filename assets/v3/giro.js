// Arrastar para girar a cena, com retorno suave.
import { lim, segue, mouse } from './cena.js';
export function giro(cv, max = .7) {
  const g = { x: 0, y: 0, ax: 0, ay: 0, on: false }; let px, py;
  cv.addEventListener('pointerdown', e => { g.on = true; px = e.clientX; py = e.clientY; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', e => { if (!g.on) return; g.ax = lim(g.ax + (e.clientX - px) * .006, -max, max); g.ay = lim(g.ay + (e.clientY - py) * .003, -.18, .25); px = e.clientX; py = e.clientY; });
  const fim = () => { g.on = false; cv.style.cursor = ''; }; cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
  g.passo = d => { g.x = segue(g.x, g.ax + (g.on ? 0 : mouse.x * .1), d, 7); g.y = segue(g.y, g.ay + (g.on ? 0 : mouse.y * .04), d, 7); };
  return g;
}

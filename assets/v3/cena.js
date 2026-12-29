// Motor compartilhado das cenas 3D: luz, sombra, tamanho, pausa fora da tela.
import * as T from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';
export { T };
export const fraco = matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
export const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const suave = t => (t = lim(t), t * t * (3 - 2 * t));
export const cor = c => new T.Color(c);
export const mouse = { x: 0, y: 0 };
if (!calmo) addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

export function palco(cv, { fov = 32, env = .55, expo = 1 } = {}) {
  let r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
  catch { document.documentElement.classList.add('sem3d'); return null; }
  let escala = Math.min(devicePixelRatio, fraco ? 1.4 : 1.6); r.setPixelRatio(escala);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = expo;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, .1, 100), pm = new T.PMREMGenerator(r);
  cena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; cena.environmentIntensity = env;
  const p = { r, cena, cam, w: 1, h: 1, quadro: () => {}, medir: () => {} };
  const tam = () => { const b = cv.parentElement.getBoundingClientRect(); p.w = b.width; p.h = b.height; if (!p.w || !p.h) return; r.setSize(p.w, p.h, false); cam.aspect = p.w / p.h; cam.updateProjectionMatrix(); p.medir(); };
  p.tam = tam;
  let ver = true, ant = 0, t = 0, med = 16, n0 = 0, aj = 0;
  // Compila materiais e envia tudo para a placa antes de mostrar: evita a travada quando uma camada aparece.
  const aquecer = async () => {
    const v = []; cena.traverse(o => { v.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    const volta = () => v.forEach(([o, a, b]) => { o.visible = a; o.frustumCulled = b; });
    cena.traverse(o => o.material?.map && r.initTexture(o.material.map));
    const fim = r.compileAsync(cena, cam); r.render(cena, cam); volta(); await fim.catch(() => {});
  };
  // Se o aparelho não acompanha, baixa a nitidez aos poucos; por último, congela a sombra em quadros alternados.
  const medir = ms => { if (ms > 250 || ++n0 < 40) return; med += (ms - med) * .05; if (++aj > 45 && med > 23) { aj = 0; if (escala > .85) { escala = Math.max(.85, escala * .82); r.setPixelRatio(escala); tam(); } else p.sombraAlt = true; } };
  p.ligar = async () => {
    tam(); p.quadro(0, 0); await aquecer(); new ResizeObserver(tam).observe(cv.parentElement);
    new IntersectionObserver(([e]) => ver = e.isIntersecting).observe(cv);
    cv.addEventListener('webglcontextlost', () => document.documentElement.classList.add('sem3d'));
    r.setAnimationLoop(n => { if (!ver) { ant = n; p.voltou = true; return; } medir(n - ant); if (p.sombraAlt) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = !(p.f = !p.f); } const d = Math.min((n - ant) / 1000, .05); ant = n; if (!calmo) t += d; p.quadro(t, calmo ? 1 : d); r.render(cena, cam); cv.classList.add('pronto'); });
  };
  return p;
}
export function sol(cena, cor = '#fff', forca = 2.4, pos = [4, 6, 7], area = 5) {
  const l = new T.DirectionalLight(cor, forca); l.position.set(...pos); l.castShadow = true;
  l.shadow.mapSize.setScalar(fraco ? 1024 : 2048); l.shadow.radius = 6; l.shadow.bias = -.0004; l.shadow.normalBias = .02;
  Object.assign(l.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: .5, far: 30 });
  cena.add(l, l.target); return l;
}
// No celular, material mais leve (sem verniz, brilho de tecido nem vidro), com o mesmo reflexo do ambiente.
export const mat = (c, o = {}) => { if (!fraco || o.transmission) return new T.MeshPhysicalMaterial({ color: c, roughness: .38, ...o }); const { clearcoat, clearcoatRoughness, sheen, ...s } = o; return new T.MeshStandardMaterial({ color: c, roughness: .38, ...s, ...(clearcoat ? { roughness: Math.min(s.roughness ?? .38, .26) } : {}) }); };
export function malha(g, m, x = 0, y = 0, z = 0, pai) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai?.add(o); return o; }
// segue o alvo com amortecimento, igual em qualquer taxa de quadros
export const segue = (v, alvo, d, k = 6) => calmo ? alvo : v + (alvo - v) * (1 - Math.exp(-k * d));

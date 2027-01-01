import { T, palco, sol, mat, malha, mix, lim, suave, segue, cor } from '../v3/cena.js';
import { RoundedBoxGeometry as Caixa } from '../v3/RoundedBoxGeometry.js';
import { giro } from '../v3/giro.js';
const cv = document.getElementById('cena'), p = palco(cv, { fov: 26, env: .5 });
export const ACAB = [['Freijó', '#c08a4e', '#8f5d2b'], ['Nogueira', '#7a4728', '#472411'], ['Carvalho claro', '#dcbf92', '#b4925f'], ['Verde sálvia', '#7f9c8a', null]];
const est = window.projeto = { larg: 300, ac: 0, aberta: false, muda: () => {} };
if (p) {
  const { cena, cam } = p, G = new T.Group(); cena.add(G); const g = giro(cv, .7);
  const madeira = (a, b) => { const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 512, 1024); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 150; i++) { const X = r() * 512, f = r() * 6, A = 4 + r() * 14; x.strokeStyle = b; x.globalAlpha = .05 + r() * .2; x.lineWidth = .6 + r() * 3; x.beginPath(); for (let y = 0; y <= 1024; y += 32) x.lineTo(X + Math.sin(y / 190 + f) * A, y); x.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const mats = ACAB.map(([, a, b]) => b ? new T.MeshPhysicalMaterial({ map: madeira(a, b), roughness: .5, clearcoat: .15 }) : mat(a, { roughness: .45, clearcoat: .2 })), dentro = mat('#f3ede2', { roughness: .8 }), pedra = mat('#f7f6f3', { roughness: .18, clearcoat: .8 }), preto = mat('#16211d', { roughness: .25, clearcoat: .8 }), metal = mat('#d8b46a', { metalness: 1, roughness: .28 }), azulejo = mat('#fbfdfc', { roughness: .15, clearcoat: 1 });
  const par = malha(new T.BoxGeometry(60, 30, .2), mat('#ece6dc', { roughness: 1 }), 0, 2.6, -.42, G), chao = malha(new T.BoxGeometry(60, .2, 30), mat('#b49b7c', { roughness: .85 }), 0, -.1, 14.4, G); par.castShadow = chao.castShadow = false;
  let M = null, portas = [], luzes = [], ab = 0;
  const cx = (w, h, d, m, x, y, z, pai = M, r = .012) => malha(new Caixa(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)), m, x, y, z, pai);
  function porta(w, h, x, y, z, m, esq, alca) { const o = new T.Group(); o.position.set(x + (esq ? -w / 2 : w / 2), y, z); M.add(o); const s = esq ? 1 : -1; cx(w - .012, h - .012, .04, m, s * w / 2, 0, .02, o); cx(.022, Math.min(.34, h * .5), .03, metal, s * (w - .07), alca * (h / 2 - Math.min(.34, h * .5) / 2 - .07), .06, o); portas.push([o, esq ? -1 : 1]); }
  function monta() {
    if (M) { M.traverse(o => o.geometry?.dispose()); G.remove(M); } M = new T.Group(); G.add(M); portas = []; luzes = [];
    const L = est.larg / 100, m = mats[est.ac], tw = .66, res = L - tw, n = Math.max(2, Math.round(res / .56)), w = res / n, x0 = -L / 2 + tw, P = .6;
    // torre
    const tx = -L / 2 + tw / 2; cx(tw, 2.4, P, dentro, tx, 1.27, P / 2 - .32); cx(tw - .1, .56, .05, preto, tx, 1.32, P - .3); cx(tw - .22, .025, .05, metal, tx, 1.54, P - .25); cx(tw - .1, .4, .05, preto, tx, 1.84, P - .3); porta(tw, .9, tx, .55, P - .32, m, true, 1); porta(tw, .4, tx, 2.26, P - .32, m, true, -1);
    [[-L / 2 - .012], [L / 2 + .012]].forEach(([x], i) => i ? cx(.024, .82, P + .02, m, x, .49, P / 2 - .32) : cx(.024, 2.42, P + .02, m, x, 1.27, P / 2 - .32));
    cx(L, .08, P - .08, preto, 0, .04, P / 2 - .36);
    for (let i = 0; i < n; i++) { const x = x0 + w * (i + .5); cx(w, .78, P, dentro, x, .47, P / 2 - .32); if (i == n - 1 && n > 2) [0, 1, 2].forEach(j => { cx(w - .012, .25, .04, m, x, .22 + j * .262, P - .3); cx(w * .4, .022, .03, metal, x, .3 + j * .262, P - .26); }); else porta(w, .78, x, .48, P - .32, m, i % 2 == 0, 1); cx(w, .72, .34, dentro, x, 2.11, -.15); porta(w, .72, x, 2.11, .02, m, i % 2 == 0, -1); }
    cx(res + .03, .05, P + .05, pedra, x0 + res / 2 + .01, .89, P / 2 - .3, M, .015);
    const nx = Math.floor(res / .2), aw = res / nx; for (let i = 0; i < nx; i++) for (let j = 0; j < 4; j++) cx(aw - .008, .2, .02, azulejo, x0 + aw * (i + .5), 1.03 + j * .208, -.31, M, .008);
    // fita de luz, cuba, torneira, cooktop
    const lf = malha(new T.BoxGeometry(res - .1, .015, .03), new T.MeshBasicMaterial({ color: '#fff1cf', toneMapped: false }), x0 + res / 2, 1.742, -.05, M); lf.castShadow = false; const pl = new T.PointLight('#ffe2a6', 1.1, 2.6); pl.position.set(x0 + res / 2, 1.6, .1); M.add(pl);
    const cu = x0 + w * (n > 3 ? 1.5 : .6), ck = x0 + res - w * .8; cx(.46, .012, .34, mat('#9aa5a1', { metalness: 1, roughness: .3 }), cu, .917, 0); const tq = new T.CatmullRomCurve3([[0, .92, -.2], [0, 1.24, -.2], [0, 1.34, -.12], [0, 1.3, 0], [0, 1.22, .01]].map(a => new T.Vector3(cu + a[0], a[1], a[2]))); malha(new T.TubeGeometry(tq, 40, .017, 12), metal, 0, 0, 0, M);
    cx(.5, .012, .4, preto, ck, .919, 0); [[-.12, -.08], [.12, -.08], [-.12, .1], [.12, .1]].forEach(([a, b]) => { const o = malha(new T.TorusGeometry(.065, .005, 8, 40), mat('#7d8a85'), ck + a, .928, b, M); o.rotation.x = Math.PI / 2; }); const pan = new T.Group(); pan.position.set(ck - .12, .92, -.06); M.add(pan); malha(new T.CylinderGeometry(.1, .095, .11, 36), mat('#2b2b2b', { clearcoat: 1, roughness: .2 }), 0, .06, 0, pan); malha(new T.SphereGeometry(.02, 12, 10), metal, 0, .14, 0, pan); malha(new T.CylinderGeometry(.103, .103, .014, 36), mat('#a83722', { clearcoat: 1 }), 0, .12, 0, pan);
    const va = new T.Group(); va.position.set(x0 + .18, .915, .02); M.add(va); malha(new T.CylinderGeometry(.055, .07, .15, 28), mat('#e8e4da', { clearcoat: 1, roughness: .2 }), 0, .075, 0, va); for (let i = 0; i < 7; i++) { const gm = new T.SphereGeometry(.09, 12, 8); gm.scale(.3, 1, .1); gm.translate(0, .11, 0); const o = malha(gm, mat('#3f7d5c'), 0, .14, 0, va); o.rotation.set(.45, i * .9, 0, 'YXZ'); }
    // cota
    const az = new T.MeshBasicMaterial({ color: '#3a2c20', toneMapped: false }), ct = [[L, .014, .014, 0, 2.66], [.014, .13, .014, -L / 2, 2.66], [.014, .13, .014, L / 2, 2.66]]; ct.forEach(([a, b, c, x, y]) => malha(new T.BoxGeometry(a, b, c), az, x, y, .1, M).castShadow = false);
    est.topo = new T.Vector3(0, 2.66, .1);
  }
  est.muda = monta; monta();
  sol(cena, '#fff6e6', 2.9, [-3.2, 5.4, 5.6], 4.4); cena.add(new T.HemisphereLight('#fff', '#b9a78e', .85));
  const rot = document.getElementById('cota'), v = new T.Vector3(); let zoom = 10, largo = true; p.medir = () => { largo = false; if (largo) cam.setViewOffset(p.w, p.h, 0, p.h * .07, p.w, p.h); else cam.clearViewOffset(); };
  p.quadro = (t, d) => {
    g.passo(d); ab = segue(ab, est.aberta ? 1 : 0, d, 4); portas.forEach(([o, s], i) => o.rotation.y = s * suave(lim(ab * 1.6 - i * .08)) * 1.75);
    const L = est.larg / 100, asp = p.w / p.h, al = largo ? Math.max(9.4, L * 1.6 + 4.9, (L + .5) / (asp * .5) * 2.35) : Math.max(8, (L + .7) / asp * 2.3); zoom = segue(zoom, al, d, 5);
    G.rotation.set(.1 + g.y * .6, -.34 + g.x, 0); G.position.set(largo ? zoom * .125 * Math.min(1.5, asp / 1.5) : 0, largo ? -1.12 : -1.3, 0); cam.position.set(0, .35, zoom);
    G.updateMatrixWorld(); v.copy(est.topo).applyMatrix4(G.matrixWorld).project(cam); const c = cv.getBoundingClientRect(), pr = rot.offsetParent.getBoundingClientRect(); rot.style.transform = `translate(${c.left - pr.left + (v.x + 1) / 2 * c.width}px,${c.top - pr.top + (1 - v.y) / 2 * c.height}px) translate(-50%,-140%)`; rot.style.opacity = 1;
  };
  p.ligar();
}

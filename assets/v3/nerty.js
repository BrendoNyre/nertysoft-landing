// A logo vira uma janela 3D. A rolagem abre camada por camada.
import { T, palco, sol, mat, malha, mix, lim, suave, segue, mouse, calmo, cor } from './cena.js';
import { RoundedBoxGeometry as Caixa } from './RoundedBoxGeometry.js';
const $ = s => document.querySelector(s), jornada = $('.jornada'), passos = [...document.querySelectorAll('.passo')];
const p = palco($('#janela3d'), { fov: 30, env: .62 });
const FUNDO = ['#cfe3f8', '#fbab18', '#1f6fc4', '#0e2a4e', '#cfe3f8'].map(cor);
const fixa = $('.fixa'), botoes = [...document.querySelectorAll('.trilho button')];
// A rolagem só escolhe a etapa. A passagem entre etapas tem ritmo próprio: nunca para no meio nem pula depressa.
let q = 0, alvo = 0, vel = 0, sobra = 0, marca = 0, sentido = 0;
const curso = () => jornada.offsetHeight - fixa.offsetHeight;
const ler = () => { const v = lim(-(jornada.getBoundingClientRect().top - 72) / curso()) * 4; if (Math.abs(scrollY - marca) > 24) { sentido = Math.sign(scrollY - marca); marca = scrollY; } if (sentido > 0) alvo = Math.max(alvo, Math.floor(v + .65)); if (sentido < 0) alvo = Math.min(alvo, Math.ceil(v - .65)); if (Math.abs(v - alvo) > .9) alvo = Math.round(v); sobra = lim(v - alvo, -.5, .5); };
const VMAX = 1.55, MOLA = .26; // etapas por segundo e suavidade
function andar(d) { // mola com velocidade máxima
  if (calmo) { q = alvo; return; }
  const w = 2 / MOLA, x = w * d, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), dif = lim(q - alvo, -VMAX * MOLA, VMAX * MOLA), al = q - dif, tmp = (vel + w * dif) * d;
  vel = (vel - w * tmp) * e; q = al + (dif + tmp) * e; if (Math.abs(q - alvo) < .0008) { q = alvo; vel = 0; }
}
botoes.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: jornada.offsetTop - 72 + curso() * i / 4 + (i == 4 ? 0 : 2), behavior: calmo ? 'auto' : 'smooth' })));
let fAnt = '', eAnt = -1;
const cfundo = cor('#fff');
function texto() {
  const i = Math.min(3, Math.floor(q)); cfundo.lerpColors(FUNDO[i], FUNDO[i + 1], q - i);
  const f = '#' + cfundo.getHexString(); if (f != fAnt) fixa.style.background = fAnt = f;
  passos.forEach((e, j) => { const d = q - j, o = lim(1 - Math.abs(d) * 2.6); e.style.opacity = o; e.style.transform = `translateY(${d * -90}px)`; e.style.visibility = o ? 'visible' : 'hidden'; });
  $('#trilho').style.transform = `translateY(${q * 40}px)`; $('.trilho').style.color = q > 1.5 && q < 3.6 ? '#fff' : '#0e2a4e';
  if (eAnt != alvo) { eAnt = alvo; botoes.forEach((b, k) => k == alvo ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
}
function forma(w, h, a, b) { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + a, y); s.lineTo(x - a, y); a && s.absarc(x - a, y - a, a, Math.PI / 2, 0, true); s.lineTo(x, -y + b); b && s.absarc(x - b, -y + b, b, 0, -Math.PI / 2, true); s.lineTo(-x + b, -y); b && s.absarc(-x + b, -y + b, b, -Math.PI / 2, -Math.PI, true); s.lineTo(-x, y - a); a && s.absarc(-x + a, y - a, a, Math.PI, Math.PI / 2, true); return s; }
const chapa = (w, h, a, b, e) => new T.ExtrudeGeometry(forma(w - .04, h - .04, a, b), { depth: e, bevelSize: .02, bevelThickness: .02, bevelSegments: 4, curveSegments: 28 });
function capsula(a, b, r, m, pai) { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = malha(new T.CapsuleGeometry(r, A.distanceTo(B), 14, 28), m, 0, 0, 0, pai); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return o; }

if (p) {
  const { cena, cam } = p, G = new T.Group(); cena.add(G); cam.position.z = 12.5;
  sol(cena, '#fff', 2.6, [-3.5, 6, 8], 9); cena.add(new T.HemisphereLight('#fff', '#7fb0e6', .9));
  const parede = new T.Mesh(new T.PlaneGeometry(40, 30), new T.ShadowMaterial({ opacity: .2 })); parede.position.z = -2.2; parede.receiveShadow = true; cena.add(parede);
  const verniz = { clearcoat: 1, clearcoatRoughness: .18, roughness: .3 };
  const azul = mat('#2b7bd8', verniz), marinho = mat('#123a6b', verniz), branco = mat('#fff', { ...verniz, roughness: .22 }), ambar = mat('#fbab18', { ...verniz, roughness: .18 });
  malha(chapa(3.2, 3.2, .74, .74, .42), azul, 0, 0, -.44, G);
  malha(chapa(3.2, .9, .74, 0, .24), marinho, 0, 1.15, 0, G);
  const bola = malha(new T.SphereGeometry(.23, 40, 30), ambar, -.93, 1.1, .34, G);
  const pil = malha(new T.CapsuleGeometry(.145, 1.28, 12, 24), mat('#7fa6d4', verniz), .24, 1.1, .26, G); pil.rotation.z = Math.PI / 2; pil.scale.z = .5;
  // camadas de dentro
  const cam3 = [0, 1, 2, 3].map(i => { const g = new T.Group(); g.position.set(0, -.45, .02); G.add(g); return g; });
  malha(chapa(3.2, 2.3, 0, .74, .16), mat('#2a78d2', verniz), 0, 0, 0, cam3[0]);
  const nz = .3; [[[-.54, -.51], [-.54, .67]], [[-.54, .67], [.54, -.51]], [[.54, -.51], [.54, .67]]].forEach(([a, b]) => capsula([...a, nz], [...b, nz], .21, branco, cam3[0]));
  malha(chapa(3.2, 2.3, 0, .74, .12), branco, 0, 0, 0, cam3[1]);
  const fg = new T.ShapeGeometry(forma(3.1, 2.2, 0, .68), 24), ps = fg.attributes.position, uv = fg.attributes.uv;
  for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i) / 3.1 + .5, ps.getY(i) / 2.2 + .5);
  const tx = new T.TextureLoader().load('assets/telas/agenda.webp'); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const cob = (3.1 / 2.2) / (1211 / 754); tx.repeat.set(cob, 1); tx.offset.set((1 - cob) * .1, 0);
  const tela = new T.Mesh(fg, new T.MeshBasicMaterial({ map: tx, toneMapped: false })); tela.position.z = .16; cam3[1].add(tela);
  // cartões que saltam da tela
  const saltos = [['#fff', -.1, .28, .74, .3], ['#fbab18', .98, .28, .62, .3], ['#fff', .72, -.42, 1.3, .42]].map(([c, x, y, w, h]) => { const g = new T.Group(); g.position.set(x, y, .3); malha(new Caixa(w, h, .07, 4, .035), mat(c, verniz), 0, 0, 0, g); malha(new Caixa(w * .5, .05, .03, 2, .012), mat(c == '#fff' ? '#1f6fc4' : '#0e2a4e'), -w * .16, h * .16, .045, g); malha(new Caixa(w * .72, .04, .03, 2, .012), mat(c == '#fff' ? '#b9cfe6' : '#b97600'), -w * .05, -h * .14, .045, g); cam3[1].add(g); return g; });
  // regras: caminho com decisão
  malha(chapa(3.2, 2.3, 0, .74, .12), mat('#eaf3fd', verniz), 0, 0, 0, cam3[2]);
  const no = (x, y, c, gira) => { const o = malha(new Caixa(gira ? .46 : .66, gira ? .46 : .38, .3, 5, .09), mat(c, verniz), x, y, .32, cam3[2]); if (gira) o.rotation.z = Math.PI / 4; return o; };
  const nos = [no(-1.1, .1, '#1f6fc4'), no(-.12, .1, '#fbab18', 1), no(.98, .68, '#0f8a78'), no(.98, -.48, '#123a6b')];
  const curvas = [[[-1.1, .1], [-.6, .1], [-.12, .1]], [[-.12, .1], [.3, .62], [.98, .68]], [[-.12, .1], [.3, -.42], [.98, -.48]]].map(a => new T.CatmullRomCurve3(a.map(v => new T.Vector3(v[0], v[1], .24))));
  curvas.forEach(c => malha(new T.TubeGeometry(c, 30, .04, 10), mat('#8fb4dc'), 0, 0, 0, cam3[2]));
  const pulsos = [0, 1, 2].map(() => malha(new T.SphereGeometry(.1, 20, 16), ambar, 0, 0, 0, cam3[2]));
  // dados: cidade de barras
  malha(chapa(3.2, 2.3, 0, .74, .12), mat('#1b4f8f', verniz), 0, 0, 0, cam3[3]);
  const N = 9, M = 6, ib = new T.InstancedMesh(new Caixa(.24, .24, 1, 3, .04), mat('#fff', verniz), N * M), ob = new T.Object3D(); ib.castShadow = ib.receiveShadow = true;
  const pal = ['#7dbaf5', '#3f8fe3', '#d3e5f8', '#fbab18'].map(cor); for (let i = 0; i < N * M; i++) ib.setColorAt(i, pal[(i * 7) % 11 == 0 ? 3 : (i * 5) % 3]); cam3[3].add(ib);
  // cursor
  const sc = new T.Shape([[0, 0], [0, -1], [.24, -.78], [.42, -1.16], [.6, -1.08], [.43, -.71], [.74, -.71]].map(v => new T.Vector2(...v)));
  const cur = malha(new T.ExtrudeGeometry(sc, { depth: .16, bevelSize: .05, bevelThickness: .05, bevelSegments: 4 }), branco, 1.2, -1.1, 1.3, G); cur.scale.setScalar(.72);

  let larga = true, esc = 1, ent = calmo ? 1 : 0, rx = 0, ry = 0, cx = 1.15, cy = -1.05;
  p.medir = () => { larga = p.w > 900; parede.material.opacity = larga ? .2 : .07; esc = larga ? Math.min(1.36, p.w / 1060) : Math.min(.98, p.w / 400 * .84); };
  p.quadro = (t, d) => {
    ler(); if (p.voltou) { p.voltou = false; q = alvo; vel = 0; } andar(d); texto();
    ent = lim(ent + d / 1.5); const E = 1 - Math.pow(1 - ent, 4);
    const abre = lim(q) * lim((4 - q));
    rx = segue(rx, mouse.y * .16 - sobra * .1, d, 4); ry = segue(ry, mouse.x * .26 + sobra * .42, d, 4);
    const giro = [-.42, -.34, .4, -.38, -.42], i = Math.min(3, Math.floor(q));
    G.rotation.set(.1 + abre * .1 + rx - (larga ? 0 : .02), mix(giro[i], giro[i + 1], q - i) + ry + (1 - E) * -3.6, .02);
    G.position.set(larga ? Math.min(2.55, p.w / p.h * 1.5) : 0, (larga ? -.1 : 1.32) + Math.sin(t * .9) * .07, 0); G.scale.setScalar(esc * mix(.4, 1, E));
    cam3.forEach((g, j) => {
      const sai = j == 3 ? 0 : q <= 3 ? lim(q - j) : lim((4 - q) * 1.9 - (2 - j) * .35), s = suave(sai);
      const antes = j == 0 ? 1 : q <= 3 ? lim(q - j + 1) : lim((4 - q) * 1.9 - (3 - j) * .35);
      g.visible = antes > .02 && s < .995;
      g.position.set(s * 1.2, -.45 + s * 5.6, .02 + j * -.002 + s * 3); g.rotation.set(-s * 1.2, s * .5, -s * .5); g.scale.z = j ? mix(.05, 1, suave((antes - .25) / .75)) : 1;
    });
    const v1 = suave(lim(q) * 1.4 - .4); saltos.forEach((g, k) => g.position.z = .22 + v1 * (.34 + k * .14) + Math.sin(t * 1.4 + k * 2) * .03);
    nos.forEach((n, k) => n.position.z = .28 + Math.sin(t * 1.6 - k) * .05);
    pulsos.forEach((s, k) => { const f = (t * .42 + k / 3) % 1, c = f < .45 ? curvas[0] : curvas[1 + (Math.floor(t * .42 + k / 3) + k) % 2]; c.getPoint(f < .45 ? f / .45 : (f - .45) / .55, s.position); s.position.z = .46; });
    for (let a = 0; a < N; a++) for (let b = 0; b < M; b++) { const h = .16 + .34 * (1 + Math.sin(a * .8 + t * 1.3) * Math.cos(b * .9 - t * .8)); ob.position.set((a - 4) * .32, (b - 2.5) * .33, .12 + h / 2); ob.scale.set(b == 0 && (a == 0 || a == 8) ? .001 : 1, b == 0 && (a == 0 || a == 8) ? .001 : 1, h); ob.updateMatrix(); ib.setMatrixAt(a * M + b, ob.matrix); } ib.instanceMatrix.needsUpdate = true;
    bola.position.y = 1.1 + Math.abs(Math.sin(t * 2.2)) * .1 * E * (1 - lim(q));
    cx = segue(cx, 1.15 + mouse.x * .7, d, 5); cy = segue(cy, -.95 - mouse.y * .6, d, 5); cur.position.set(cx + Math.sin(t * .7) * .06, cy + Math.cos(t * .8) * .06, 1.15 + (1 - E) * 5); cur.rotation.set(-.2, .35, .12); cur.visible = larga && (q < 1.4 || q > 3.5);
  };
  p.ligar(); window.__p = p;
} else { addEventListener('scroll', () => { ler(); q = alvo; texto(); }, { passive: true }); ler(); q = alvo; texto(); }

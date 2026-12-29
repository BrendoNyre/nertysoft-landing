import { T, palco, sol, mat, malha, mix, lim, suave, segue, cor } from './cena.js';
import { giro } from './giro.js';
const cv = document.getElementById('cena'), p = palco(cv, { fov: 26, env: .7 });
let alvo = 0; window.camada = i => alvo = i;
if (p) {
  const { cena, cam } = p, G = new T.Group(); cena.add(G); const g = giro(cv, .8);
  const W = 3.6, D = 2.6, onda = (x, z, a, f) => Math.sin(x * f) * a + Math.cos(z * f * 1.2 + x) * a * .6;
  function bloco(h, at, ab, m) { // placa com topo e base ondulados
    const gm = new T.BoxGeometry(W, h, D, 70, 6, 44), q = gm.attributes.position;
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), u = y / h + .5; const rx = Math.max(0, Math.abs(x) - W / 2 + .3), rz = Math.max(0, Math.abs(z) - D / 2 + .3), r = Math.hypot(rx, rz); if (rx && rz && r > .3) { q.setX(i, Math.sign(x) * (W / 2 - .3 + rx / r * .3)); q.setZ(i, Math.sign(z) * (D / 2 - .3 + rz / r * .3)); } q.setY(i, y + mix(onda(x, z, ...ab), onda(x, z, ...at), u)); }
    gm.computeVertexNormals(); return malha(gm, m);
  }
  const cera = { clearcoat: .7, clearcoatRoughness: .25, roughness: .42, sheen: .4 };
  const O0 = [.035, 3.4], O1 = [.09, 3.1], O2 = [.07, 2.2];
  const def = [
    [bloco(.1, O0, O0, mat('#f9c9d3', { ...cera, clearcoat: 1, clearcoatRoughness: .08 })), 1.33],
    [bloco(.42, O0, O1, mat('#ef9fb7', cera)), 1.05],
    [bloco(1.15, O1, O2, mat('#d4648f', cera)), .24],
    [bloco(.72, O2, [0, 1], mat('#f3c877', { ...cera, clearcoat: 1 })), -.72]
  ];
  const lay = def.map(([m, y]) => { const q = new T.Group(); q.userData.y = y; q.position.y = y; q.add(m); G.add(q); return q; });
  // colágeno na derme
  const fib = mat('#ffd3e0', { ...cera, clearcoat: 1 }); for (let i = 0; i < 15; i++) { const y = -.4 + (i % 5) * .19, x = -1.45 + Math.floor(i / 5) * 1.05, c = new T.CatmullRomCurve3([0, 1, 2, 3, 4].map(j => new T.Vector3(x + j * .22, y + Math.sin(j * 1.7 + i) * .06, D / 2 + .005))); malha(new T.TubeGeometry(c, 24, .024, 8), fib, 0, 0, 0, lay[2]); }
  for (let i = 0; i < 10; i++) { const y = -.4 + (i % 5) * .19, z = -1 + Math.floor(i / 5) * 1.1, c = new T.CatmullRomCurve3([0, 1, 2, 3, 4].map(j => new T.Vector3(W / 2 + .005, y + Math.sin(j * 1.7 + i) * .06, z + j * .2))); malha(new T.TubeGeometry(c, 24, .024, 8), fib, 0, 0, 0, lay[2]); }
  // células de gordura
  const gor = mat('#ffdf9e', { ...cera, clearcoat: 1, clearcoatRoughness: .1 }), ge = new T.SphereGeometry(1, 24, 18), esf = (x, y, z, r) => malha(ge, gor, x, y, z, lay[3]).scale.setScalar(r);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) esf(-1.45 + i * .36 + (j ? .15 : 0), -.17 + j * .3, D / 2 - .06, .15 + ((i * 7 + j) % 4) * .012); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) esf(W / 2 - .06, -.17 + j * .3, -.98 + i * .36 + (j ? .12 : 0), .15 + ((i * 5 + j) % 4) * .012);
  // células da epiderme e pelos
  const cel = mat('#fbd0da', cera); for (let i = 0; i < 26; i++) { const o = malha(ge, cel, -1.5 + (i % 13) * .25 + (i > 12 ? .12 : 0), .03 + (i > 12 ? -.13 : 0), D / 2 - .015, lay[1]); o.scale.set(.085, .045, .05); }
  const pel = mat('#6b2b4f', { roughness: .4 }); [[-1.1, .3], [-.2, -.5], [.75, .45], [1.25, -.6], [-.7, -.95]].forEach(([x, z], i) => { const c = new T.CatmullRomCurve3([[x, -.05, z], [x + .03, .35, z], [x + .2, .72, z + .05], [x + .46, .92, z + .1]].map(a => new T.Vector3(...a))); malha(new T.TubeGeometry(c, 30, .022, 8), pel, 0, 0, 0, lay[0]); });
  // sonda de luz e partículas
  const S = new T.Group(); G.add(S); const luz = new T.MeshBasicMaterial({ color: '#fff', toneMapped: false }), ver = mat('#4f8a3f', { clearcoat: 1, roughness: .2 });
  const haste = malha(new T.CylinderGeometry(.035, .035, 3, 20), mat('#fff', { clearcoat: 1, roughness: .15 }), 0, 1.5, 0, S), ponta = malha(new T.SphereGeometry(.13, 32, 24), ver, 0, 0, 0, S), anel = malha(new T.TorusGeometry(.3, .022, 12, 60), luz, 0, 0, 0, S), anel2 = malha(new T.TorusGeometry(.3, .014, 12, 60), luz, 0, 0, 0, S); [anel, anel2].forEach(a => { a.rotation.x = Math.PI / 2; a.castShadow = false; });
  const pl = new T.PointLight('#d8ffc4', 3, 3); S.add(pl);
  const NP = 60, pa = new T.InstancedMesh(new T.SphereGeometry(.03, 10, 8), mat('#5f9a4c', { clearcoat: 1 }), NP), ob = new T.Object3D(); G.add(pa); pa.frustumCulled = false;
  sol(cena, '#fff4ee', 2.7, [-4, 7, 6], 5); cena.add(new T.HemisphereLight('#fff', '#f1a6c0', .9)); const chao = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .14, color: '#6b2b4f' })); chao.rotation.x = -Math.PI / 2; chao.position.y = -1.7; chao.receiveShadow = true; cena.add(chao);
  const Y = [1.42, 1.08, .5, -.12], idx = [0, 1, 2, 2]; let y = 2.4, foco = lay.map(() => 0), largo = true;
  p.medir = () => { largo = innerWidth > 900; cam.position.set(0, 0, largo ? Math.max(14, 18.5 / Math.max(1, p.w / p.h)) : Math.max(11.5, 10.2 / (p.w / p.h))); if (largo) cam.setViewOffset(p.w, p.h, 0, p.h * .075, p.w, p.h); else cam.clearViewOffset(); };
  p.quadro = (t, d) => {
    g.passo(d); G.rotation.set(.36 + g.y, -.5 + g.x + Math.sin(t * .3) * .12, 0); G.position.set(largo ? 2.25 : 0, (largo ? .1 : -.1) + Math.sin(t * .8) * .04, 0);
    const n = idx[alvo]; lay.forEach((l, i) => { foco[i] = segue(foco[i], i == n ? 1 : 0, d, 5); const ab = i < n ? .5 : i > n ? -.12 : .0; l.userData.s = segue(l.userData.s || 0, ab, d, 5); l.position.y = l.userData.y + l.userData.s; l.position.z = foco[i] * .42; });
    y = segue(y, Y[alvo], d, 4); S.position.set(1.05 + Math.sin(t * .7) * .16, y, D / 2 + .62); const pu = (t * .8) % 1; anel.scale.setScalar(.6 + pu * 1.3); anel2.scale.setScalar(.6 + ((pu + .5) % 1) * 1.3); ponta.scale.setScalar(1 + Math.sin(t * 5) * .06);
    for (let i = 0; i < NP; i++) { const f = (t * .22 + i * .137) % 1, a = i * 2.4, r = .15 + f * (1.1 + (i % 5) * .22); ob.position.set(S.position.x - Math.abs(Math.cos(a)) * r * 1.5, y + Math.sin(a) * r * .28, D / 2 + .5 + Math.sin(i) * .06); ob.scale.setScalar(Math.sin(f * Math.PI) * (.6 + (i % 3) * .4)); ob.updateMatrix(); pa.setMatrixAt(i, ob.matrix); } pa.instanceMatrix.needsUpdate = true;
  };
  p.ligar();
}

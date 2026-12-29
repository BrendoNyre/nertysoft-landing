import { T, palco, sol, mat, malha, mix, lim, segue, cor, calmo } from './cena.js';
import { RoundedBoxGeometry as Caixa } from './RoundedBoxGeometry.js';
import { giro } from './giro.js';
const cv = document.getElementById('cena'), p = palco(cv, { fov: 26, env: .5 });
let k = 0; const temp = document.getElementById('temp');
if (p) {
  const { cena, cam } = p, G = new T.Group(); cena.add(G); const g = giro(cv, .5);
  const quente = cor('#ffd9a3'), frio = cor('#cfe8f7'), c = cor('#fff');
  const parede = mat('#ffd9a3', { roughness: .9 }), piso = mat('#d99a5b', { roughness: .6 }), marinho = mat('#17486b', { roughness: .75 }), claro = mat('#2a668f', { roughness: .8 }), branco = mat('#fff', { roughness: .3, clearcoat: .6 }), folha = mat('#2f8a5c', { roughness: .55 });
  const caixa = (w, h, d, m, x, y, z, r = .06, pai = G) => malha(new Caixa(w, h, d, 4, Math.min(r, h / 2 - .001, d / 2 - .001, w / 2 - .001)), m, x, y, z, pai);
  caixa(5.6, .25, 4.6, piso, 0, -.125, 0, .05); for (let i = 1; i < 9; i++) { const l = malha(new T.BoxGeometry(5.5, .004, .012), mat('#b87a40'), 0, .004, -2.3 + i * .51, G); l.castShadow = false; }
  caixa(5.6, 3.5, .2, parede, 0, 1.75, -2.4, .03);
  // parede com janela
  caixa(.2, 1.1, 4.8, parede, -2.7, .55, -.1, .03); caixa(.2, .5, 4.8, parede, -2.7, 3.25, -.1, .03); caixa(.2, 1.95, 1.1, parede, -2.7, 2.05, -1.95, .03); caixa(.2, 1.95, 1.7, parede, -2.7, 2.05, 1.45, .03);
  [[-1.36], [-.4], [.56]].forEach(([z]) => caixa(.12, 1.95, .07, branco, -2.7, 2.05, z, .02)); [1.1, 3].forEach(y => caixa(.16, .08, 2, branco, -2.7, y, -.4, .02));
  const astro = malha(new T.SphereGeometry(.55, 32, 24), new T.MeshBasicMaterial({ color: '#ff8a3c' }), -5.6, 2.9, -1.5, G); astro.castShadow = false;
  // cortina
  const cort = [-1.62, .82].map(z => { const gm = new T.PlaneGeometry(.62, 2.3, 24, 10), o = malha(gm, new T.MeshPhysicalMaterial({ color: '#fff3dc', side: T.DoubleSide, roughness: .9 }), -2.5, 2, z, G); o.rotation.y = Math.PI / 2; o.userData.b = gm.attributes.position.array.slice(); return o; });
  // sofá
  const S = new T.Group(); S.position.set(.75, 0, -1.25); G.add(S);
  caixa(2.9, .42, 1.15, marinho, 0, .42, 0, .14, S); caixa(2.9, .85, .34, marinho, 0, .95, -.5, .15, S); [-1.4, 1.4].forEach(x => caixa(.36, .72, 1.2, marinho, x, .6, .02, .16, S)); [-.63, .63].forEach(x => caixa(1.22, .24, .86, claro, x, .7, .1, .1, S)); [-1.2, 1.2].forEach(x => [-.4, .45].forEach(z => caixa(.09, .24, .09, piso, x, .12, z, .03, S)));
  const alm = caixa(.6, .6, .22, mat('#ffb347', { roughness: .85 }), .92, 1.05, -.12, .1, S); alm.rotation.set(-.3, -.15, .2);
  // gato
  const gt = new T.Group(); gt.position.set(-.55, .82, .12); S.add(gt); const pelo = mat('#f7ead2', { roughness: .95 }), esf = (r, x, y, z, sx, sy, sz, m = pelo) => { const o = malha(new T.SphereGeometry(r, 28, 20), m, x, y, z, gt); o.scale.set(sx, sy, sz); return o; };
  const corpo = esf(.3, 0, .16, 0, 1.35, .72, .85); const cab = new T.Group(); cab.position.set(-.42, .25, .12); gt.add(cab);
  const cb = malha(new T.SphereGeometry(.18, 28, 20), pelo, 0, 0, 0, cab); [-.1, .1].forEach(x => { const o = malha(new T.ConeGeometry(.07, .15, 4), pelo, x, .17, 0, cab); o.rotation.y = .8; }); [-.065, .065].forEach(x => malha(new T.SphereGeometry(.02, 10, 8), mat('#0b2f4a'), x, .02, .168, cab)); malha(new T.SphereGeometry(.018, 8, 8), mat('#e88b7a'), 0, -.03, .18, cab);
  const rabo = malha(new T.TubeGeometry(new T.CatmullRomCurve3([[.36, .1, 0], [.6, .06, .1], [.66, .06, .32], [.46, .08, .42]].map(a => new T.Vector3(...a))), 24, .055, 10), pelo, 0, 0, 0, gt);
  // tapete, mesa, planta, luminária
  const tap = malha(new T.CylinderGeometry(1.35, 1.35, .04, 60), mat('#fff3dc', { roughness: 1 }), .6, .02, .85, G); malha(new T.CylinderGeometry(1.05, 1.05, .045, 60), mat('#ffb347', { roughness: 1 }), .6, .022, .85, G);
  malha(new T.CylinderGeometry(.52, .52, .07, 48), branco, .7, .5, .8, G); malha(new T.CylinderGeometry(.05, .2, .47, 24), branco, .7, .24, .8, G); malha(new T.CylinderGeometry(.075, .06, .2, 24), mat('#8fd0f0', { transmission: .6, roughness: .1, thickness: .2 }), .84, .64, .74, G);
  const V = new T.Group(); V.position.set(-1.95, 0, -1.65); G.add(V); malha(new T.CylinderGeometry(.3, .22, .5, 36), mat('#e2683a', { roughness: .7 }), 0, .25, 0, V);
  const fol = []; for (let i = 0; i < 13; i++) { const h = new T.Group(); h.position.y = .5; h.rotation.y = i * 2.4; const gm = new T.SphereGeometry(.5, 16, 12); gm.scale(.26, 1, .06); gm.translate(0, .62, 0); malha(gm, folha, 0, 0, 0, h); V.add(h); fol.push([h, .18 + (i % 5) * .15]); }
  // ar-condicionado
  const A = new T.Group(); A.position.set(.75, 2.75, -2.08); G.add(A); caixa(1.95, .6, .46, branco, 0, 0, 0, .15, A); const aba = caixa(1.65, .035, .2, mat('#dfeaf1'), 0, -.29, .2, .015, A);
  const tc = document.createElement('canvas'); tc.width = 256; tc.height = 96; const x = tc.getContext('2d'), tt = new T.CanvasTexture(tc); tt.colorSpace = T.SRGBColorSpace; const vis = new T.Mesh(new T.PlaneGeometry(.5, .19), new T.MeshBasicMaterial({ map: tt, transparent: true, toneMapped: false })); vis.position.set(.62, .05, .236); A.add(vis); let tv = 0;
  // vento e calor
  const NV = 110, ve = new T.InstancedMesh(new T.CapsuleGeometry(.014, .3, 4, 8), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .85 }), NV), ob = new T.Object3D(), up = new T.Vector3(0, 1, 0), a = new T.Vector3(), b = new T.Vector3(); G.add(ve); ve.frustumCulled = false;
  const pv = (i, f, o) => { const u = (i * .618) % 1 - .5, s = (i * .377) % 1; return o.set(.75 + u * (1.5 + f * 2.2), 2.42 - Math.sin(f * 1.7) * (1.5 + s * .7) + Math.sin(f * 7 + i) * .05, -1.85 + f * (2.4 + s * 1.6)); };
  const NC = 46, ca = new T.InstancedMesh(new T.SphereGeometry(.035, 10, 8), new T.MeshBasicMaterial({ color: '#ff7a2e', transparent: true, opacity: .7 }), NC); G.add(ca); ca.frustumCulled = false;
  const L = sol(cena, '#ffbd78', 3, [-6, 6.4, 1.6], 5), H = new T.HemisphereLight('#fff1dc', '#d99a5b', 1.1); cena.add(H);
  let largo = true; p.medir = () => { largo = innerWidth > 900; const z = largo ? Math.max(15.5, 21 / Math.max(1, p.w / p.h) ) : Math.max(15, 14 / (p.w / p.h)); cam.position.set(0, 0, z); if (largo) cam.setViewOffset(p.w, p.h, 0, p.h * .03, p.w, p.h); else cam.clearViewOffset(); };
  p.quadro = (t, d) => {
    k = segue(k, temp.value / 12, d, 5); g.passo(d); const gr = Math.round(34 - k * 12);
    G.rotation.set(.42 + g.y, -.5 + g.x, 0); G.position.set(largo ? 2.5 : 0, largo ? -1.1 : -1.2, 0); G.scale.setScalar(largo ? .92 : 1);
    c.lerpColors(quente, frio, k); parede.color.copy(c); L.color.lerpColors(cor('#ffab5c'), cor('#fff3df'), k); L.intensity = mix(3.3, 2.5, k); H.intensity = mix(.8, 1.35, k); astro.material.color.lerpColors(cor('#ff6a1f'), cor('#ffd27a'), k); astro.scale.setScalar(mix(1.25, .85, k));
    if (gr != tv) { tv = gr; x.clearRect(0, 0, 256, 96); x.fillStyle = '#17486b'; x.font = '700 84px "Familjen Grotesk",sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(gr + '°', 250, 52); tt.needsUpdate = true; }
    aba.rotation.x = k * .9; aba.position.y = -.29 - k * .05;
    fol.forEach(([h, e], i) => h.children[0].rotation.x = mix(e + 1.05, e + .1, k) + Math.sin(t * 1.5 + i) * .03 * (1 + k));
    cort.forEach((o, q) => { const ar = o.geometry.attributes.position; for (let i = 0; i < ar.count; i++) { const bx = o.userData.b[i * 3], by = o.userData.b[i * 3 + 1]; ar.setZ(i, Math.sin(bx * 26) * .05 + Math.sin(t * 2.2 + by * 2 + q) * .09 * k * (1.15 - by) / 2); } ar.needsUpdate = true; o.geometry.computeVertexNormals(); });
    corpo.scale.y = .72 + Math.sin(t * mix(5, 1.8, k)) * mix(.045, .025, k); cab.rotation.z = mix(-.25, .12, k); cab.position.y = mix(.17, .29, k); rabo.rotation.y = Math.sin(t * 1.3) * .12;
    ve.visible = k > .05; ve.material.opacity = k * .9; for (let i = 0; i < NV; i++) { const f = (t * (.2 + (i % 7) * .016) + i * .137) % 1; pv(i, f, a); pv(i, f + .02, b); ob.position.copy(a); ob.quaternion.setFromUnitVectors(up, b.sub(a).normalize()); const e = Math.sin(f * Math.PI) * k; ob.scale.set(e, e, e); ob.updateMatrix(); ve.setMatrixAt(i, ob.matrix); } ve.instanceMatrix.needsUpdate = true;
    ca.visible = k < .6; ob.quaternion.identity(); for (let i = 0; i < NC; i++) { const f = (t * .12 + i * .217) % 1, u = (i * .618) % 1, s = (i * .371) % 1; ob.position.set(-2.3 + u * 4.8 + Math.sin(t + i) * .1, .1 + f * 3.1, -2 + s * 4); ob.scale.setScalar(Math.sin(f * Math.PI) * lim(1 - k * 1.8)); ob.updateMatrix(); ca.setMatrixAt(i, ob.matrix); } ca.instanceMatrix.needsUpdate = true;
  };
  p.ligar(); document.fonts?.ready.then(() => tv = 0);
}

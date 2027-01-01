// Dá profundidade a uma foto comum: cada ponto anda conforme a distância dele até a câmera.
// Uso simples: <img src="foto.webp" data-prof="foto-prof.webp">. A foto original fica por baixo, caso o WebGL falhe.
{
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const F = `precision highp float;varying vec2 v;uniform sampler2D A,PA,B,PB;uniform vec4 CA,CB;uniform vec2 M;uniform float ZA,ZB,T,E;
vec4 foto(sampler2D f,sampler2D p,vec4 c,float z){
  vec2 q=vec2(v.x,1.-v.y),k=vec2(.5,.52);vec2 u=c.xy+q*c.zw;float d=texture2D(p,u).r;
  for(int i=0;i<4;i++){vec2 w=k+(q-k)/(1.04+z*(.10+.34*d));w+=M*(d-.45)*.05;u=c.xy+w*c.zw;d=texture2D(p,u).r;}
  return vec4(texture2D(f,u).rgb,d);}
void main(){vec4 a=foto(A,PA,CA,ZA);vec3 o=a.rgb;
  if(T>.001){vec4 b=foto(B,PB,CB,ZB);float m=smoothstep(0.,1.,clamp(T*2.1-a.a*1.1,0.,1.));o=mix(o,b.rgb,m);}
  gl_FragColor=vec4(o*E,1.);}`;
window.foto3d = (cv, fotos) => {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, V)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = {}; ['A', 'PA', 'B', 'PB', 'CA', 'CB', 'M', 'ZA', 'ZB', 'T', 'E'].forEach(n => u[n] = gl.getUniformLocation(pr, n)); ['A', 'PA', 'B', 'PB'].forEach((n, i) => gl.uniform1i(u[n], i));
  const abre = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); ok({ t, r: i.width / i.height }); }; i.onerror = no; i.src = s; });
  const tx = []; const pronto = Promise.all(fotos.map(async (f, i) => { const [a, b] = await Promise.all([abre(f.src), abre(f.prof)]); tx[i] = { f: a.t, p: b.t, r: a.r }; }));
  const corte = i => { const r = cv.width / cv.height, t = tx[i], [px, py] = fotos[i].foco(); const w = Math.min(1, r / t.r), h = Math.min(1, t.r / r); return [(1 - w) * px, (1 - h) * py, w, h]; };
  const liga = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); };
  return { pronto, tam() { const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w && (w !== cv.width || h !== cv.height)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } },
    desenha({ a = 0, b = a, za = 0, zb = 0, t = 0, mx = 0, my = 0, luz = 1 }) { if (!tx[a] || !tx[b]) return false; liga(0, tx[a].f); liga(1, tx[a].p); liga(2, tx[b].f); liga(3, tx[b].p); gl.uniform4fv(u.CA, corte(a)); gl.uniform4fv(u.CB, corte(b)); gl.uniform2f(u.M, mx, my); gl.uniform1f(u.ZA, za); gl.uniform1f(u.ZB, zb); gl.uniform1f(u.T, t); gl.uniform1f(u.E, luz); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; } };
};
// ponteiro suave, com um balanço leve quando ninguém mexe
const alvo = { x: 0, y: 0 }; window.ponteiro = { x: 0, y: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { alvo.x = e.clientX / innerWidth * 2 - 1; alvo.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
window.segueP = n => { const t = n / 1000; ponteiro.x += (alvo.x * .8 + Math.sin(t * .45) * .38 - ponteiro.x) * .05; ponteiro.y += (alvo.y * .6 + Math.cos(t * .36) * .3 - ponteiro.y) * .05; };
if (!calmo) document.querySelectorAll('img[data-prof]').forEach(im => {
  const cv = document.createElement('canvas'), lg = getComputedStyle(im); cv.setAttribute('aria-hidden', 'true');
  const caixa = document.createElement('span'); caixa.className = 'f3'; im.replaceWith(caixa); caixa.append(im, cv);
  const foco = () => lg.objectPosition.split(' ').map(x => parseFloat(x) / 100);
  const f = foto3d(cv, [{ src: im.currentSrc || im.src, prof: im.dataset.prof, foco }]); if (!f) { cv.remove(); return; }
  let on = false, id = 0; const anda = n => { id = 0; if (!on) return; id = requestAnimationFrame(anda); segueP(n); const r = cv.getBoundingClientRect(); f.tam(); if (f.desenha({ za: Math.min(1, Math.max(0, -r.top / r.height)) * .9, mx: ponteiro.x, my: ponteiro.y })) cv.classList.add('v'); };
  f.pronto.then(() => new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !id) id = requestAnimationFrame(anda); }).observe(cv)).catch(() => cv.remove());
});
}

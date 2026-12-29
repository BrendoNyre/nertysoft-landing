// Fundo vivo das áreas claras: malha de janelinhas que ondula e reage ao ponteiro. Um só retângulo na placa de vídeo.
{
const cv = document.getElementById('fundo'), gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, toque = matchMedia('(pointer:coarse)').matches;
if (gl) {
  const FS = `precision highp float;uniform vec2 R;uniform float T,S,D;uniform vec3 M;
float h(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 w=p+vec2(0.,S*.55);float C=38.;vec2 id=floor(w/C),c=(id+.5)*C,f=w-c;
vec2 u=c*.0042;float n=sin(u.x*1.3+T*.42+sin(u.y*1.1-T*.27)*1.7)+sin(u.y*1.6-T*.36+sin(u.x*.9+T*.2)*1.5);
float a=smoothstep(.15,1.9,n),m=M.z*exp(-dot(c-w+p-M.xy,c-w+p-M.xy)/16000.);
float r=1.3+a*5.+m*6.;float q=min(r*.42,5.);vec2 d=abs(f)-r+q;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-q;
float k=1.-smoothstep(-.7,.7,s);float z=h(id);
vec3 azul=mix(vec3(.84,.91,.975),vec3(.70,.83,.965),a*.5+m*.6),amb=vec3(1.,.85,.56);
vec3 cor=mix(azul,amb,step(.93,z)*smoothstep(.12,.5,a+m));
vec3 b=mix(vec3(1.),vec3(.925,.96,.995),smoothstep(-.6,2.,n));gl_FragColor=vec4(mix(b,cor,k),1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(pr, n), R = u('R'), T = u('T'), S = u('S'), D = u('D'), M = u('M'); let dp = 1, mx = -999, my = -999, x = -999, y = -999, f = 0, fa = 0, ult = 0;
    const tam = () => { dp = Math.min(devicePixelRatio, toque ? 1.25 : 1.5); const w = Math.round(cv.clientWidth * dp), h = Math.round(cv.clientHeight * dp); if (w != cv.width || h != cv.height) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
    tam(); addEventListener('resize', tam);
    if (!calmo && !toque) { addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY - 73; fa = 1; }, { passive: true }); document.addEventListener('pointerleave', () => fa = 0); }
    // só desenha quando alguma área clara está na tela
    const vis = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); acorda(); }); document.querySelectorAll('.sv,.pj,.md,.dv').forEach(e => io.observe(e));
    let id = 0, sy = -1;
    const pinta = n => { id = 0; if (!vis.size) return; id = requestAnimationFrame(pinta); const rolou = scrollY != sy; if (calmo && !rolou && ult) return; if (!rolou && n - ult < (toque ? 32 : 15)) return; ult = n; sy = scrollY; if (x < -900) { x = mx; y = my; } x += (mx - x) * .14; y += (my - y) * .14; f += (fa - f) * .08; gl.uniform2f(R, cv.width, cv.height); gl.uniform1f(D, dp); gl.uniform1f(T, calmo ? 4 : n / 1000 % 6000); gl.uniform1f(S, scrollY); gl.uniform3f(M, x, y, f); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const acorda = () => { if (!id && vis.size) id = requestAnimationFrame(pinta); };
  } else cv.remove();
} else cv.remove();
}

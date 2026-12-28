import{no as e,oa as t}from"./three.core-BkSFlTer.js";var n=`
in vec3 info; // matière, pièce, force
in vec2 lum;
in vec3 couleur;
uniform float uCabine;
uniform vec4 uEcart[2]; // pièce, milieu, distance, profondeur : les gens s'écartent quand on entre
#ifdef MOBILE
uniform float uRoule; // une affiche qui se colle : le bas du papier suit après
#endif
out vec3 vN; out vec3 vP; out vec2 vUv; out vec2 vLum; out vec3 vC; flat out vec3 vInfo;
void main() {
  vec3 q = position;
#ifdef MOBILE
  float bas = 1.0 - uv.y; q.z += uRoule * (bas * bas * 1.3 + 0.04 * sin(uv.y * 9.0)); q.y += uRoule * bas * bas * 0.35;
#endif
  if (info.z > 50.0) for (int i = 0; i < 2; i++) if (info.y == uEcart[i].x && q.z > uEcart[i].w) q.x += sign(info.z - 100.0 - uEcart[i].y) * uEcart[i].z;
  vec4 p = modelMatrix * vec4(q, 1.0);
  if (info.y == 14.0) p.y = min(p.y + uCabine, 11.95);
  vP = p.xyz; vN = mat3(modelMatrix) * normal; vUv = uv; vLum = lum; vC = couleur * couleur; vInfo = info;
  gl_Position = projectionMatrix * viewMatrix * p;
}`,r=`
precision highp float;
uniform sampler2D uStudio, uPieces, uPhotos, uGrain;
uniform float uPuissance[16];
uniform vec3 uJour, uFond;
uniform float uFuite, uEnseigne;
#ifdef MOBILE
uniform vec4 uPropre, uRecadre; uniform float uForce; // lumière à soi, recadrage de l'image, éclat
#endif
in vec3 vN; in vec3 vP; in vec2 vUv; in vec2 vLum; in vec3 vC; flat in vec3 vInfo;
layout(location = 0) out vec4 sortie;

vec3 decoder(vec3 c) { vec3 v = c * c; return v / (1.004 - v); }
// Le studio vu dans un reflet : une grande boîte à lumière à gauche, un réflecteur à droite.
float studio(vec3 r) {
  float boite = smoothstep(0.62, 0.8, dot(r, normalize(vec3(-0.55, 0.7, 0.6))));
  float bande = smoothstep(0.1, 0.02, abs(r.x - 0.72)) * smoothstep(-0.2, 0.2, r.y);
  return 0.28 + 0.35 * smoothstep(-0.6, 0.9, r.y) + 2.6 * boite + 0.8 * bande;
}
void main() {
  int m = int(vInfo.x + 0.5), piece = int(vInfo.y + 0.5);
  float p = uPuissance[piece];
  vec3 n = normalize(vN), vue = normalize(cameraPosition - vP);
  if (m == 4 && piece == 15) p = vUv.x < uEnseigne ? 1.0 + 0.6 * smoothstep(0.05, 0.0, uEnseigne - vUv.x) * step(uEnseigne, 0.999) : 0.05; // l'enseigne, ampoule par ampoule
#ifdef MOBILE
  p *= uForce * (0.3 + 1.0 * exp(-3.4 * dot((vUv - vec2(0.5, 0.52)) * vec2(1.0, 0.9), (vUv - vec2(0.5, 0.52)) * vec2(1.0, 0.9)))); // plus vive au milieu
#endif
  if (m == 4) { sortie = vec4(min(vC * vInfo.z * p, vec3(2.6)), 1.0); return; }
  vec3 E = decoder(texture(uStudio, vLum).rgb) * uJour, I = decoder(texture(uPieces, vLum).rgb) * p;
#ifdef MOBILE
  E = mix(E, vec3(0.0), uPropre.a); I = mix(I, uPropre.rgb * (0.8 + 0.2 * abs(n.z) + 0.35 * n.y), uPropre.a);
#endif
  vec3 c = vC;
  vec4 g = texture(uGrain, vUv * 0.75), gl = texture(uGrain, vUv * 0.11 + 0.37);
  float px = max(length(dFdx(vUv)), length(dFdy(vUv)));
  vec3 lueur = vec3(0.0);
  if (m == 9) { // la feuille de fond du studio : même teinte que la page, assombrie par l'ombre
    vec3 plein = vec3(1.27, 1.19, 1.12) * 0.94;
    float loin = smoothstep(16.0, 44.0, length((vP.xz - vec2(-2.0, -3.0)) * vec2(0.8, 1.0)));
    vec3 ombre = mix(vec3(dot(decoder(texture(uStudio, vLum).rgb) / plein, vec3(0.333))), vec3(1.0), loin);
    sortie = vec4(uFond * min(ombre, 1.12) + uFond * dot(I, vec3(0.3, 0.5, 0.2)) * vec3(1.2, 0.95, 0.8) * uFuite * (1.0 - loin), 1.0); return;
  }
#ifdef MOBILE
  if (m == 3) c = pow(texture(uPhotos, uRecadre.xy + vUv * uRecadre.zw).rgb, vec3(2.2)) * 0.94;
#else
  if (m == 3) c = pow(texture(uPhotos, vUv).rgb, vec3(2.2)) * 0.94;
#endif
  else if (m == 1 || m == 11) { // bois : fil, puis lames de parquet
    vec4 b = texture(uGrain, vec2(vUv.x * 0.09, vUv.y * 0.9));
    float lame = 0.0;
    if (m == 11) {
      vec2 q = vec2(vUv.x, vUv.y / 0.17); float r = floor(q.y); q.x += fract(sin(r * 91.7) * 437.5) * 1.3;
      float id = fract(sin(r * 17.3 + floor(q.x / 1.3) * 71.1) * 9173.7);
      vec2 bord = vec2(abs(fract(q.x / 1.3) - 0.5) * 1.3, abs(fract(q.y) - 0.5) * 0.17);
      vec2 w = vec2(px) + 0.004;
      lame = max(smoothstep(0.65 - w.x * 2.0, 0.65, bord.x), smoothstep(0.085 - w.y * 1.5, 0.085, bord.y)) * min(1.0, 0.012 / px);
      c *= 0.82 + 0.36 * id;
      b = texture(uGrain, vec2(q.x * 0.1 + id, vUv.y * 0.8 + id * 3.0));
    }
    c *= mix(vec3(0.72, 0.62, 0.5), vec3(1.16, 1.14, 1.1), b.g); c *= 1.0 - 0.55 * lame;
  } else if (m == 10) { // damier
    vec2 q = vUv / 0.55; vec2 f = fract(q); float w = px / 0.55;
    float s = mod(floor(q.x) + floor(q.y), 2.0);
    vec2 t = smoothstep(vec2(0.0), vec2(w * 1.5 + 0.01), f) * smoothstep(vec2(0.0), vec2(w * 1.5 + 0.01), 1.0 - f);
    c = mix(c, vec3(0.07, 0.04, 0.032), s) * (0.9 + 0.2 * gl.r) * mix(0.6, 1.0, t.x * t.y);
  } else if (m == 6) { // carton ondulé vu par la tranche
    float h = 0.321, y = fract(vUv.y / h) - 0.5, a = vUv.x * 13.0, o = sin(a) * 0.36;
    float dy = abs(y - o) / sqrt(1.0 + pow(cos(a) * 1.5, 2.0)), trait = smoothstep(0.075, 0.045, dy), peau = smoothstep(0.42, 0.45, abs(y));
    float net = clamp(0.06 / px - 0.6, 0.0, 1.0) * step(0.5, abs(n.z) + abs(n.x));
    c *= mix(0.9, mix(0.42 + 0.25 * smoothstep(0.3, -0.4, y), 1.14, max(trait, peau)), net) * (0.86 + 0.28 * g.r);
  } else if (m == 5) c *= 0.86 + 0.28 * texture(uGrain, vUv * vec2(3.0, 0.4)).r;
  else if (m == 0) { // papier et plâtre : fibres, petites salissures de colle
    c *= 0.9 + 0.13 * g.r + 0.09 * gl.r;
  }
  vec3 total = c * (E + I);
  // Le relief du papier accroche la lumière rasante.
  if (m == 0 || m == 6) total *= 1.0 + (g.b - 0.5) * 0.34 * clamp(0.02 / px, 0.0, 1.0);
  if (m == 2) {
    vec3 r = reflect(-vue, n); float f = pow(1.0 - max(dot(n, vue), 0.0), 5.0);
    vec3 laiton = mix(vC * 1.25, vec3(1.0), f);
    total = laiton * (studio(r) * E * 0.85 + I * (0.45 + 1.1 * smoothstep(-0.3, 1.0, r.y)));
  } else if (m == 8) {
    vec3 r = reflect(-vue, n); float f = 0.045 + 0.5 * pow(1.0 - max(dot(n, vue), 0.0), 5.0);
    total += f * (studio(r) * E * 0.8 + I * 0.7);
  } else if (m == 10 || m == 11) {
    float f = 0.03 + 0.5 * pow(1.0 - max(dot(n, vue), 0.0), 5.0); total += f * (E * 0.6 + I * 0.8);
  }
  sortie = vec4(total, 1.0);
}`,i=`
precision highp float;
uniform vec3 uJour;
in vec3 vN; in vec3 vP; in vec2 vUv; in vec2 vLum; in vec3 vC; flat in vec3 vInfo;
layout(location = 0) out vec4 sortie;
void main() {
  vec3 n = normalize(vN), vue = normalize(cameraPosition - vP); if (dot(n, vue) < 0.0) n = -n;
  vec3 r = reflect(-vue, n); float f = 0.05 + 0.9 * pow(1.0 - max(dot(n, vue), 0.0), 4.0);
  float boite = smoothstep(0.55, 0.85, dot(r, normalize(vec3(-0.45, 0.62, 0.64))));
  float bande = smoothstep(0.25, 0.0, abs(r.x + r.y * 0.4 - 0.3));
  vec3 c = uJour * (0.5 + 2.2 * boite + 0.4 * bande);
  float a = clamp(f * (0.6 + 1.6 * boite + 0.5 * bande) + 0.035, 0.0, 0.85);
  sortie = vec4(mix(vC, c, 0.75) * a, a);
}`,a=`
precision highp float;
uniform vec4 uTon; uniform vec4 uBords; // couleur et densité, fondu des bords gauche, bas, droit, haut
in vec2 vUv; layout(location = 0) out vec4 sortie;
void main() {
  vec2 a = smoothstep(vec2(0.0), uBords.xy, vUv) * smoothstep(vec2(0.0), uBords.zw, 1.0 - vUv);
  float k = a.x * a.y * uTon.a; sortie = vec4(uTon.rgb * k, max(uTon.r, max(uTon.g, uTon.b)) > 0.0 ? 0.0 : k);
}`,o=`
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,s=`
uniform highp sampler2D uProf; uniform vec2 uPlans; uniform vec4 uNet; // distance nette, marge nette, force, maximum
float distance_(vec2 u) { float z = texture(uProf, u).r * 2.0 - 1.0; if (z > 0.9999) return uNet.x; return 2.0 * uPlans.x * uPlans.y / (uPlans.y + uPlans.x - z * (uPlans.y - uPlans.x)); }
float rond(float d) { float e = d - uNet.x; return clamp(sign(e) * max(abs(e) - uNet.y, 0.0) * uNet.z / d, -uNet.w, uNet.w); }`,c=`
precision highp float;
uniform sampler2D uImage; in vec2 vUv; layout(location = 0) out vec4 sortie;
${s}
// Au bord d'un objet, on garde la profondeur la plus proche : une ampoule nette ne bave pas dans le flou du mur.
void main() {
  vec2 px = 1.5 / vec2(textureSize(uProf, 0)); float d = distance_(vUv);
  for (int i = 0; i < 4; i++) d = min(d, distance_(vUv + px * vec2(i % 2 * 2 - 1, i / 2 * 2 - 1)));
  sortie = vec4(min(texture(uImage, vUv).rgb, vec3(12.0)), rond(d));
}`,l=`
precision highp float;
uniform sampler2D uImage; uniform vec2 uPixel; uniform float uMax; in vec2 vUv; layout(location = 0) out vec4 sortie;
void main() {
  vec4 c = texture(uImage, vUv); vec3 s = c.rgb; float t = 1.0, rc = abs(c.a), plus = rc;
  for (int i = 1; i < 34; i++) {
    float r = sqrt(float(i) / 33.0) * uMax, a = float(i) * 2.39996;
    vec4 e = texture(uImage, vUv + vec2(cos(a), sin(a)) * r * uPixel);
    float re = abs(e.a); if (e.a > c.a + 0.5) re = min(re, rc * 1.5 + 0.3);
    float w = smoothstep(r - 1.0, r + 1.0, re);
    s += mix(s / t, e.rgb, w); t += 1.0; plus = max(plus, re * w);
  }
  sortie = vec4(s / t, plus);
}`,u=`
precision highp float;
uniform sampler2D uImage, uFlou; uniform float uTemps, uExpo, uGrainF, uHalo, uAvecFlou; uniform vec2 uTaille; uniform vec3 uTeinte; in vec2 vUv; layout(location = 0) out vec4 sortie;
${s}
float bruit(vec2 p) { vec3 q = fract(p.xyx * vec3(0.1031, 0.103, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Courbe de tirage : blancs doux, couleurs gardées (d'après la courbe neutre de Khronos).
vec3 tirage(vec3 c) {
  float x = min(c.r, min(c.g, c.b)), o = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= o * 0.6;
  float p = max(c.r, max(c.g, c.b)); const float d0 = 0.66; if (p < d0) return c;
  float d = 1.0 - d0, q = 1.0 - d * d / (p + d - d0); c *= q / p;
  return mix(c, vec3(q), 1.0 - 1.0 / (0.16 * (p - q) + 1.0));
}
void main() {
  vec3 c = texture(uImage, vUv).rgb;
  if (uAvecFlou > 0.5) { vec4 f = texture(uFlou, vUv); c = mix(c, f.rgb, smoothstep(0.35, 1.4, max(f.a, abs(rond(distance_(vUv)))))); }
  vec3 h = textureLod(uFlou, vUv, 3.0).rgb * 0.45 + textureLod(uFlou, vUv, 4.0).rgb * 0.3 + textureLod(uFlou, vUv, 5.5).rgb * 0.25;
  c = mix(c, h, uHalo);
  vec2 q = vUv - 0.5; c *= uExpo * uTeinte * (1.0 - dot(q, q) * 0.42);
  c = tirage(c);
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  vec2 g = floor(vUv * uTaille); float t = mod(uTemps, 24.0) * 37.0, b = bruit(g + t) + bruit(g + t + 511.0) - 1.0;
  sortie = vec4(c + b * uGrainF, 1.0);
}`,d={papier:0,bois:1,laiton:2,photo:3,lampe:4,tissu:5,ondule:6,plexi:7,noir:8,sol:9,damier:10,parquet:11},f=e=>[1,3,5].map(t=>(e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4)(parseInt(e.slice(t,t+2),16)/255));function p(e){let t=e|0;return(e=0,n=1)=>{t=t+0x6d2b79f5|0;let r=Math.imul(t^t>>>15,1|t);return r=r+Math.imul(r^r>>>7,61|r)^r,e+(n-e)*(((r^r>>>14)>>>0)/4294967296)}}var m=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],h=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],g=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function _(n=60){let r=[],i=[],a=[],o=[],s=[],c=[],l=[],u=[],p=[],_=new Map,v=[1,0,0,0,0,1,0,0,0,0,1,0],y=0,b=1,x=([e,t,n])=>[v[0]*e+v[1]*t+v[2]*n+v[3],v[4]*e+v[5]*t+v[6]*n+v[7],v[8]*e+v[9]*t+v[10]*n+v[11]],S=([e,t,n])=>g([v[0]*e+v[1]*t+v[2]*n,v[4]*e+v[5]*t+v[6]*n,v[8]*e+v[9]*t+v[10]*n]),C=()=>Math.hypot(v[0],v[4],v[8]);function w(e,t,n,l,u,d,f,p){return r.push(e[0],e[1],e[2]),i.push(t[0],t[1],t[2]),a.push(n[0],n[1],n[2]),o.push(l.mat??0,l.piece??y,l.force??1),s.push(u,d),c.push(f,p),r.length/3-1}let T=e=>typeof e.c==`string`?f(e.c):e.c??[.8,.77,.72];function E(e,t,r,i,a){if(i.mat===d.plexi||i.mat===d.lampe)return;let o=n*b*(i.d??1)*C(),s=e=>Math.min(2e3,Math.max(2,Math.round(e*o)+1));u.push({type:e,w:s(t),h:s(r),nom:i.nom,...a})}function D(e,t,n,i={},a){let o=T(i),s=e.length,c=t.length,u=r.length/3,d=e[s-1]||.001,f=t[c-1]||.001,p=[];for(let e=0;e<c;e++)for(let t=0;t<s;t++)p.push(x(n(t,e)));let g=Math.floor((c-1)/2)*s+Math.floor((s-1)/2),_=m(h(p[g+1],p[g]),h(p[g+s],p[g])),v=a(Math.floor((s-1)/2),Math.floor((c-1)/2)),y=S(v),b=_[0]*y[0]+_[1]*y[1]+_[2]*y[2]>=0;for(let n=0;n<c;n++)for(let r=0;r<s;r++){let c=e[r]/d,l=t[n]/f,u=i.uv?[i.uv[0]+(i.uv[2]-i.uv[0])*c,i.uv[1]+(i.uv[3]-i.uv[1])*l]:i.fil?[t[n]+(i.du??0),e[r]]:[e[r]+(i.du??0),t[n]];w(p[n*s+r],S(a(r,n)),o,i,u[0],u[1],c,l)}let C=l.length/3;for(let e=0;e<c-1;e++)for(let t=0;t<s-1;t++){let n=u+e*s+t,r=n+1,i=n+s,a=i+1;b?l.push(n,r,i,r,a,i):l.push(n,i,r,r,i,a)}E(0,d,f,i,{v0:u,n:s*c,nu:s,nv:c,t0:C,nt:l.length/3-C})}function O(e,t,n,r){let i=Math.hypot(...t),a=Math.hypot(...n),o=g(m(t,n));D([0,i],[0,a],(r,i)=>[e[0]+t[0]*r+n[0]*i,e[1]+t[1]*r+n[1]*i,e[2]+t[2]*r+n[2]*i],r,()=>o),r.nom&&(u[u.length-1].cadre=[...x(e).slice(0,2),i,a])}function k(e,t,n={}){let r=[],i=Math.max(...e.map(e=>e[0])),a=n.arc??Math.PI*2;for(let e=0;e<=t;e++)r.push(e/t*a*i);let o=[],s=0;for(let t=1;t<e.length;t++){let r=t===e.length-1,i=r;if(!r&&!n.lisse){let n=g([e[t][0]-e[t-1][0],e[t][1]-e[t-1][1],0]),r=g([e[t+1][0]-e[t][0],e[t+1][1]-e[t][1],0]);i=n[0]*r[0]+n[1]*r[1]<.8}i&&(o.push(e.slice(s,t+1)),s=t)}let c=n.dedans?-1:1;for(let e of o){let i=[0];for(let t=1;t<e.length;t++)i.push(i[t-1]+Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]));let o=e.map((t,n)=>{let r=e[Math.max(n-1,0)],i=e[Math.min(n+1,e.length-1)],[a,o]=[i[0]-r[0],i[1]-r[1]];return[o*c,-a*c]});D(r,i,(n,r)=>{let i=n/t*a;return[Math.cos(i)*e[r][0],e[r][1],-Math.sin(i)*e[r][0]]},n,(e,n)=>{let r=e/t*a;return[Math.cos(r)*o[n][0],o[n][1],-Math.sin(r)*o[n][0]]})}}function A(e,t,n=6,r={}){let i=e.length,a=[],o=[0,0,1],s=[];for(let e=0;e<=n;e++)s.push(e/n*Math.PI*2*t);let c=[0];for(let t=0;t<i;t++){let n=g(h(e[Math.min(t+1,i-1)],e[Math.max(t-1,0)]));t===0&&Math.abs(n[2])>.9&&(o=[1,0,0]);let r=g(m(n,o));o=g(m(r,n)),a.push([o,r]),t&&c.push(c[t-1]+Math.hypot(...h(e[t],e[t-1])))}let l=(e,t)=>{let r=e/n*Math.PI*2,[i,o]=a[t],s=Math.cos(r),c=Math.sin(r);return[i[0]*s+o[0]*c,i[1]*s+o[1]*c,i[2]*s+o[2]*c]};D(s,c,(n,r)=>{let i=l(n,r),a=e[r];return[a[0]+i[0]*t,a[1]+i[1]*t,a[2]+i[2]*t]},r,l)}return{MAT:d,pos:r,nor:i,col:a,inf:o,uv:s,cu:c,idx:l,cartes:u,lampes:p,place:function({x:e=0,y:t=0,z:n=0,rx:r=0,ry:i=0,rz:a=0,e:o=1},s){let c=v,[l,u,d,f,p,m]=[Math.cos(r),Math.sin(r),Math.cos(i),Math.sin(i),Math.cos(a),Math.sin(a)],[h,g]=[c,[d*p,-d*m,f,l*m+u*f*p,l*p-u*f*m,-u*d,u*m-l*f*p,u*p+l*f*m,l*d].map(e=>e*o)];v=[];for(let r=0;r<3;r++){for(let e=0;e<3;e++)v.push(h[r*4]*g[e]+h[r*4+1]*g[3+e]+h[r*4+2]*g[6+e]);v.push(h[r*4]*e+h[r*4+1]*t+h[r*4+2]*n+h[r*4+3])}s(),v=c},dans:function(e,t,n){let[r,i]=[y,b];y=e,b=t,n(),y=r,b=i},grille:D,plan:O,boite:function(e,t,n,r,i,a,o={}){let s=o.sauf??``,c=e-r/2,l=e+r/2,u=n-a/2,d=n+a/2,f=t+i,p=e=>({...o,...o.faces?.[e]??{}});s.includes(`Z`)||O([c,t,d],[r,0,0],[0,i,0],p(`Z`)),s.includes(`z`)||O([l,t,u],[-r,0,0],[0,i,0],p(`z`)),s.includes(`X`)||O([l,t,d],[0,0,-a],[0,i,0],p(`X`)),s.includes(`x`)||O([c,t,u],[0,0,a],[0,i,0],p(`x`)),s.includes(`Y`)||O([c,f,d],[r,0,0],[0,0,-a],p(`Y`)),s.includes(`y`)||O([c,t,u],[r,0,0],[0,0,a],p(`y`))},decoupe:function(n,i,a,o={}){if(!_.has(n)){let r=n.map((n,r)=>{let i=n.map(([t,n])=>new e(t,n));return t.isClockWise(i)!==r>0&&i.reverse(),i});_.set(n,{ferme:r,tris:t.triangulateShape(r[0],r.slice(1))})}let{ferme:s,tris:c}=_.get(n),u=s.flat(),[d,f,p,m]=[1/0,1/0,-1/0,-1/0];for(let e of u)d=Math.min(d,e.x),f=Math.min(f,e.y),p=Math.max(p,e.x),m=Math.max(m,e.y);let[h,g]=[p-d,m-f],v=(e,t,n)=>{let i=r.length/3,a=l.length/3,o=T(n);for(let r of u){let i=(r.x-d)/h,a=(r.y-f)/g,s=n.uv;w(x([r.x,r.y,e]),S([0,0,t]),o,n,s?s[0]+(s[2]-s[0])*i:r.x,s?s[1]+(s[3]-s[1])*a:r.y,i,a)}for(let[e,n,r]of c)t>0?l.push(i+e,i+n,i+r):l.push(i+e,i+r,i+n);E(1,h,g,n,{v0:i,n:u.length,nu:0,nv:0,t0:a,nt:c.length,cadre:n.nom&&[d,f,h,g]})},y=o.sauf??``;y.includes(`Z`)||v(a,1,{...o,...o.avant??{}}),y.includes(`z`)||v(i,-1,{...o,...o.arriere??{}}),s.forEach((e,t)=>{let n={...o,uv:void 0,...o.tranche??{},...o.tranches?.[t]??{}};if(n.rien)return;let r=e.length,s=e.map((t,n)=>{let i=e[(n+1)%r],a=i.x-t.x,o=i.y-t.y,s=Math.hypot(a,o)||1;return[o/s,-a/s,s]}),c=0,l=e=>{let t=s[(e-1+r)%r],n=s[e%r];return t[0]*n[0]+t[1]*n[1]>.8};for(let e=0;e<r;e++)if(!l(e)){c=e;break}for(let t=0;t<r;){let o=t+1;for(;o<r&&l(c+o);)o++;let u=[],d=0,f=[0];for(let n=t;n<=o;n++)u.push(e[(c+n)%r]),n<o&&f.push(d+=s[(c+n)%r][2]);D(f,[0,a-i],(e,t)=>[u[e].x,u[e].y,t?a:i],n,e=>{let n=s[(c+t+Math.max(e-1,0))%r],i=s[(c+t+Math.min(e,o-t-1))%r];return[n[0]+i[0],n[1]+i[1],0]}),t=o}})},tour:k,cylindre:(e,t,n,r={})=>k([...r.creux?[]:[[1e-4,0]],[e,0],[r.r2??e,t],...r.creux?[]:[[1e-4,t]]],n,r),boule:(e,t,n={})=>{let r=[],i=Math.max(4,t>>1);for(let t=0;t<=i;t++){let n=-Math.PI/2+Math.PI*t/i;r.push([Math.max(1e-4,Math.cos(n)*e),Math.sin(n)*e])}k(r,t,{...n,lisse:!0})},fil:A,tige:(e,t,n,r={},i=6)=>A([e,t],n,i,r),lampe:(e,t,n,r,i={})=>{let a=(typeof n==`string`?f(n):n).map(e=>e*r),o=C();p.push({type:e,p:x(t),n:S(i.n??[0,-1,0]),u:(i.u??[0,0,0]).map(e=>e*o),v:(i.v??[0,0,0]).map(e=>e*o),r:(i.r??.05)*o,rgb:a,c0:i.c0??.9,c1:i.c1??.7,piece:y})},ranger:function(e,t=2){let n=u.map((e,t)=>t).sort((e,t)=>u[t].h-u[e].h||u[t].w-u[e].w||e-t),r=0,i=0,a=0;for(let o of n){let n=u[o],[s,c]=[n.w+t*2,n.h+t*2];r+s>e&&(r=0,i+=a,a=0),n.x=r+t,n.y=i+t,r+=s,a=Math.max(a,c)}return i+a},point:x}}export{l as a,o as c,a as d,u as i,i as l,p as n,r as o,f as r,n as s,_ as t,c as u};
import{Gt as e,ar as d,ea as n,jr as u,no as s,ro as a,ta as o}from"./three.core-BkSFlTer.js";import{i,l,m,r,t}from"./outils-DG-vYvuc.js";var f=10,p=90,c=`
uniform vec2 uTaille; uniform vec3 uPlace;
out vec2 vPx;
void main() {
  vPx = vec2(position.x + .5, position.y) * uTaille;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.xy * uTaille * uPlace.z + uPlace.xy, 0., 1.);
}`,h=`
precision highp float;
uniform vec2 uTaille; uniform float uChaud, uOu, uVu, uTemps, uGraine, uDense;
in vec2 vPx;
out vec4 sortie;
void main() {
  float u = vPx.x / uTaille.x, ventre = 4. * u * (1. - u);
  float bout = smoothstep(0., 16., min(vPx.x, uTaille.x - vPx.x));
  float r = 3.1 * uDense * bout, y = vPx.y + ventre * 5.;
  // La chaleur part de l'endroit visé et gagne les deux bouts.
  float loin = abs(u - uOu), h = uChaud * mix(smoothstep(uChaud * 1.5, uChaud * .4 - .1, loin), 1., uChaud * uChaud);
  float a = vPx.x * 1.25 / uDense + uGraine, pente = 1.25 * r * cos(a) / uDense;
  float d = abs(y - r * sin(a)) / sqrt(1. + pente * pente);
  float devant = .62 + .38 * cos(a);
  float fil = exp(-d * d / (.34 * uDense)) * devant * step(.5, vPx.x) * step(vPx.x, uTaille.x - .5);
  float lueur = exp(-abs(y) / (3. + 7. * h)) * .1 + exp(-abs(y) / 16.) * .016 * h;
  lueur *= smoothstep(45., 8., abs(vPx.y)) * smoothstep(0., 90., min(vPx.x, uTaille.x - vPx.x));
  // Du rouge sombre au blanc de tungstène.
  vec3 c = mix(vec3(.62, .055, .012), vec3(1., .3, .07), smoothstep(0., .45, h));
  c = mix(c, vec3(1., .6, .3), smoothstep(.4, 1., h));
  float g = .42 + h * h * 5.5;
  sortie = vec4(c * (fil * g + lueur * g * bout) * uVu * (1. + .03 * sin(uTemps * 13. + uGraine)), 1.);
}`;async function g({communs:g,petit:_,etat:v,souris:y,options:b,taille:x}){let S=new n,C=i(),w=m(),T=new u(1,1),E=[],D=1,O=1;return{scene:S,camera:C,placer:function(e){[D,O]=x(),C.aspect=e,C.updateProjectionMatrix()},dessiner:function({delta:n,fixe:u}){let i=function(){let n=b.lignes();for(;E.length<n.length;){let n={uTaille:{value:new s(1,p)},uPlace:{value:new a},uChaud:{value:0},uOu:{value:.5},uVu:{value:1},uTemps:g.uTemps,uGraine:{value:E.length*2.1},uDense:{value:_?.85:1}},u=new d(T,new o({glslVersion:e,vertexShader:c,fragmentShader:h,uniforms:n,depthTest:!1,depthWrite:!1,transparent:!0,blending:2}));u.frustumCulled=!1,S.add(u),E.push({m:u,u:n,chaud:0})}return n}(),m=2*t*f/O;return E.forEach((e,d)=>{let s=i[d];if(e.m.visible=!!s,!s)return;let a=s.getBoundingClientRect(),o=a.bottom-6,t=(a.top+a.bottom)/2/O,f=e.u;e.m.visible=a.bottom>0&&a.top<O,f.uTaille.value.x=a.width,f.uPlace.value.set((a.left+a.width/2-D/2)*m,(O/2-o)*m,m),f.uVu.value=r(Math.min((a.top-40)/50,(O-56-a.bottom)/40));let p=!u&&s.matches(`:hover, :focus-within`),c=u?.62:Math.max(+!!p,.36+l(.24,.04,Math.abs(t-.46))*.44),h=p&&y.actif>.05?r(((y.x+1)/2*D-a.left)/a.width):.5;f.uOu.value+=(h-f.uOu.value)*(e.chaud<.1?1:.05),e.chaud+=(c-e.chaud)*(u?1:1-Math.exp(-n*(c>e.chaud?3.6:1.7))),f.uChaud.value=e.chaud}),C.position.set(0,0,f),C.lookAt(0,0,0),C.updateMatrixWorld(),g.uFoyer.value=f,g.uOuverture.value=0,w.fond=[.034,.0052,.0048],w.fumee=[1,.3,.1],w.halo=[1,.42,.17],w.fuite=.12,w.lisible=.5,w.bas=[.05,.12],w},poids:e=>l(-.75,-.15,e)*(1-l(1.05,1.7,e)),fixes:e=>e,main:()=>9.6}}export{g as creer};
import"./modulepreload-polyfill-BnyTyFZV.js";import{t as e}from"./lenis-E_gFD8_G.js";import{C,D as ie,E as ae,O as i,T,a,b as t,l as ee,n as te,r as ne,w}from"./commun-DMQgZZs3.js";import{a as l,c as re,f as n,g as r,h as oe,i as se,l as ce,m as le,n as ue,o as de,u as et,y as tt}from"./attente-Ch10UVHc.js";var u=matchMedia(`(prefers-reduced-motion: reduce)`),d=navigator.connection?.saveData===!0,f=u.matches||d,p=!1,m=[],nt=e=>{let t=e.getBoundingClientRect();if(t.bottom<40||t.top>innerHeight-40)return!1;let n=e.closest(`.annee`),r=n?.nextElementSibling;return!r||r.getBoundingClientRect().top>n.getBoundingClientRect().top+60};function h(){for(let e of m)f||document.hidden||!e.src||!nt(e)?e.paused||e.pause():e.paused&&e.play().catch(e=>{e.name===`NotAllowedError`&&(g(!0),p=!0)})}function g(e){f=e,p=!1,h()}function rt(e){if(!e.requestVideoFrameCallback)return e.classList.add(`visible`);let t=document.createElement(`canvas`);t.width=e.videoWidth,t.height=e.videoHeight;let n=t.getContext(`2d`,{alpha:!1}),r=()=>{n.drawImage(e,0,0),t.classList.add(`visible`),e.requestVideoFrameCallback(r)};e.after(t),e.requestVideoFrameCallback(r)}function _(e){m=d||u.matches?[]:[...e.querySelectorAll(`video[data-src]`)];for(let e of m)e.src||=(e.addEventListener(`playing`,()=>rt(e),{once:!0}),ue(e.dataset.src));return h(),Promise.all(m.map(e=>le(e,2500)))}var v=(e,t=document)=>t.querySelector(e),y=(e,t=document)=>[...t.querySelectorAll(e)],b=document.documentElement,x=v(`#page`),it=v(`#annonce`),S=b.classList.contains(`anime`),at=[`fr`,`en`],s={lire:()=>{try{return localStorage.getItem(`langue`)}catch{return null}},ecrire:e=>{try{localStorage.setItem(`langue`,e)}catch{}}},c=new URLSearchParams(location.search).get(`lang`),o=[c,s.lire()].find(e=>at.includes(e))??`fr`;c!==null&&(c===o&&s.ecrire(o),history.replaceState(history.state,``,location.pathname+location.hash),a(o));var E=e=>i.textes[o][e]??e,D=e=>e&&typeof e==`object`?e[o]??e.fr:e??``,O=e=>String(D(e)).replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),ot=/@ex[ae]mple\./i.test(i.email),k=e=>e.exemple?`<span class="exemple">${O(E(`exemple`))}</span>`:``,A=e=>{let t=e.every(e=>e.exemple);return{titre:k({exemple:t}),ligne:e=>t?``:k(e)}},j=e=>{let t=D(e);return o===`en`?i.villesEnAnglais?.[t]??t:t},M=(e,t,n=``)=>`<a class="${n}"${n===`bouton`?` data-fond="sombre"`:``} href="${O(e)}" target="_blank" rel="noopener">${O(t)}<span aria-hidden="true"> ↗</span><span class="invisible"> (${O(E(`nouvelOnglet`))})</span></a>`,N=e=>O(e).split(` `).map((e,t)=>`<span class="mot"><span style="--i:${t}">${e}</span></span>`).join(` `),P=(e,t,n=``)=>`
    <header class="ouverture"><h2 class="titre voir" id="titre-${e}">${N(E(t))}</h2>${n}</header>`,F=e=>Math.max(...e.split(/\s+/).map(e=>e.length),Math.min(e.length,12)),I=(e,t=``,n=`${e}.mp4`)=>`
  <span class="film ${t}" aria-hidden="true">
    <img src="${e}.jpg" alt="" decoding="async" />
    ${n?`<video data-src="${n}" muted loop playsinline preload="auto" tabindex="-1" disableremoteplayback></video>`:``}
  </span>`,L=(e,t)=>`<span class="photo ${t}" aria-hidden="true"><img src="${e}.jpg" alt="" decoding="async" /></span>`,st=new Set(v(`meta[name="photos"]`)?.content.split(` `)),R=(e,t)=>st.has(e)?L(`/devvmusicc/media/${e}`,t):``,ct=(e,t)=>{let n=String(t).padStart(4,`0`);return`<span class="invisible">${e}</span><span class="compteur" aria-hidden="true">${[...String(e)].map((e,t)=>`<span class="chiffre"><span class="rouleau" style="--de:${n[t]};--a:${e};--i:${t}">${[...`0123456789`].map(e=>`<b>${e}</b>`).join(``)}</span></span>`).join(``)}</span>`},z=matchMedia(`(max-aspect-ratio: 4/5)`),B=[`bleu`,`rouge`,`blanc`],V=[`bleu`,`rouge`,`clair`,`nuit`];i.comparaison||v(`.sites`).remove();var H=null;function U(){b.lang=o,document.title=i.nom,v(`meta[name="description"]`).content=E(`description`),y(`[data-t]`).forEach(e=>e.textContent=E(e.dataset.t)),y(`[data-t-label]`).forEach(e=>e.setAttribute(`aria-label`,E(e.dataset.tLabel))),y(`[data-langue]`).forEach(e=>e.setAttribute(`aria-pressed`,e.dataset.langue===o));let e=y(`.voir`,x).map(e=>e.classList.contains(`vu`));x.innerHTML=`
  <section class="accueil" id="haut" data-fond="sombre">
    <div class="scene">
      <div class="capsule">${I(`/devvmusicc/media/accueil/accueil-${z.matches?`vertical`:`horizontal`}`)}<span class="capsule-voile"></span></div>
      <h1 class="nom"><span class="invisible">${O(i.nom)}</span><span class="nom-1 marque" aria-hidden="true"></span><img class="detoure" src="/devvmusicc/media/accueil/devv.webp" alt="" onerror="this.remove()" /></h1>
      <p class="styles">${i.styles.map((e,t)=>`<span class="style" style="--i:${t}"><span>${O(e)}</span></span>`).join(` `)}</p>
    </div>
  </section>`+function(){let e=[...i.annees].sort((e,t)=>e.annee-t.annee),t=0;return`
  <section class="annees" id="annees" data-fond="clair" tabindex="-1" aria-labelledby="titre-annees">
    <h2 class="titre voir" id="titre-annees">${N(E(`titreAnnees`))}</h2>
    <div class="pile" style="timeline-scope:${e.map(e=>`--a${e.annee}`).join(`,`)}">${e.map((n,r)=>{let i=`/devvmusicc/media/annees/${n.annee}`,T=e[r+1]?.annee,a=n.grand?`plein`:[`cote`,`centre`,`trio`][t%3],C=n.grand?`nuit`:B[t++%3];return`
      <article class="annee voir ${a} ${C}" style="--moi:--a${n.annee};--apres:${T?`--a${T}`:`none`}">
        <div class="boite" data-fond="${C===`blanc`?`clair`:`sombre`}">
          <h3 class="an">${ct(n.annee,e[r-1]?.annee??n.annee-1)}</h3>
          ${I(i,`principal`,se(n.annee))}
          ${n.grand?``:L(`${i}-2`,`p2`)+L(`${i}-3`,`p3`)}
          <ul class="moments">${n.moments.map((e,t)=>`
            <li style="--i:${t}"><strong>${O(e.titre)}</strong><span>${O(e.detail)}</span></li>`).join(``)}</ul>
          ${k(n)}
        </div>
      </article>`}).join(``)}</div>
  </section>`}()+function(){let e=i.clubs??[];if(!e.length)return``;let t=A(e);return`
  <section class="clubs feuille" id="clubs" data-fond="sombre" tabindex="-1" aria-labelledby="titre-clubs">
    ${P(`clubs`,`titreClubs`,t.titre)}
    <ul class="salles" role="list" style="--n:${e.length};timeline-scope:${e.map((e,t)=>`--club-${t}`).join(`,`)}">${e.map((e,n)=>{let r=D(e.nom);return`
      <li class="salle monte voir" style="--i:${n+1};--club:--club-${n};--l:${F(r)}">
        ${R(`clubs/${ae(T(e.nom))}`,`affiche`)||`<span class="photo affiche vide" aria-hidden="true"></span>`}
        <div class="enseigne">
          <h3>${O(r)}</h3>
          <p>${e.ville?`<span class="etiquette">${O(j(e.ville))}</span>`:``}${t.ligne(e)}</p>
        </div>
      </li>`}).join(``)}</ul>
  </section>`}()+function(){let e=i.talent??[];if(!e.length)return``;let t=A(e);return`
  <section class="artistes feuille" id="artistes" data-fond="clair" tabindex="-1" aria-labelledby="titre-artistes">
    ${P(`artistes`,`titreArtistes`,t.titre)}
    <ul role="list">${e.map((e,n)=>{let r=D(e.nom),i=[C[e.relation]&&E(C[e.relation]),j(e.ville)].filter(Boolean).join(`, `),T=n=>`<span class="passage"><span class="nom-artiste">${n}</span>${i?`<span class="etiquette">${O(i)}</span>`:``}${t.ligne(e)}</span>`;return`
      <li class="artiste monte voir ${B[n%2]}" style="--l:${F(r)}">
        <h3 class="ligne">${T(w(e.lien)?M(w(e.lien),r):O(r))}</h3>
        <div class="ligne bande" aria-hidden="true">${T(O(r)+(w(e.lien)?`<span> ↗</span>`:``))}</div>
      </li>`}).join(``)}</ul>
  </section>`}()+function(){let{aVenir:e,passees:t}=ie(),n=A(e),r=(e,t)=>O(new Intl.DateTimeFormat(o===`fr`?`fr-FR`:`en-GB`,t).format(e));return`
  <section class="dates feuille" id="dates" data-fond="sombre" tabindex="-1" aria-labelledby="titre-dates">
    ${P(`dates`,`titreDates`,e.length?n.titre:``)}
    ${e.length?`<ul role="list">${e.map(e=>`
      <li class="date monte voir">
        <div class="billet" data-fond="clair">
          <p class="jour" data-fond="sombre" aria-hidden="true"><b>${e.jour.slice(8)}</b><span>${r(e.quand,{month:`short`})}</span></p>
          <div class="ou">
            <h3>${O(j(e.ville))}</h3>
            <p>${e.lieu?`<strong>${O(e.lieu)}</strong>`:``}<time datetime="${e.jour}">${r(e.quand,{weekday:`long`,day:`numeric`,month:`long`,year:`numeric`})}</time>${n.ligne(e)}</p>
          </div>
          ${w(e.billetterie)?M(w(e.billetterie),E(`billets`),`bouton`):`<span class="bouton a-venir">${O(E(`billetsAVenir`))}</span>`}
        </div>
      </li>`).join(``)}</ul>`:`
    <div class="billet aucune" data-fond="clair"><p>${O(E(`aucuneDate`))}</p><a class="bouton" data-fond="sombre" href="#booking">${O(E(`aucuneDateLien`))}</a></div>`}
    ${t.length?`<div class="passees"><h3>${O(E(`datesPassees`))}</h3>${A(t).titre}<ul role="list">${t.map(e=>`
      <li><time datetime="${e.jour}">${r(e.quand,{day:`numeric`,month:`long`,year:`numeric`})}</time><strong>${O(j(e.ville))}</strong><span>${O(e.lieu)}${A(t).ligne(e)}</span></li>`).join(``)}</ul></div>`:``}
  </section>`}()+function(){let{sets:e=[],sons:t=[]}=i,n=[...e,...t];if(!n.length)return``;let r=A(n);return`
  <section class="sons feuille" id="sons" data-fond="sombre" tabindex="-1" aria-labelledby="titre-sons">
    ${P(`sons`,`titreSons`,r.titre)}
    <ul role="list">${n.map(e=>`
      <li class="piste monte voir" data-piste="${O(e.fichier)}">
        <div class="billet" data-fond="clair">
          <button type="button" class="jour jouer" data-fond="sombre">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path class="lire" d="M4 1.5v21L23 12z" /><path class="arreter" d="M3 2h6.5v20H3zM14.5 2H21v20h-6.5z" /></svg>
            <span class="action">${O(E(`ecouter`))}</span><span class="invisible"> ${O(e.titre)}</span>
          </button>
          <div class="ou">
            <h3>${O(e.titre)}</h3>
            <p><span class="temps">${O(e.duree)}</span>${r.ligne(e)}</p>
            <input class="reglage" type="range" min="0" max="100" step="0.5" value="0" aria-label="${O(E(`avancer`))}, ${O(e.titre)}" hidden>
          </div>
          <a class="bouton" href="${O(e.fichier)}" download>${O(E(`telecharger`))}<span aria-hidden="true"> ↓</span><span class="invisible"> ${O(e.titre)}</span></a>
        </div>
      </li>`).join(``)}</ul>
  </section>`}()+function(){let e=i.equipe??[];if(!e.length)return``;let t=A(e);return`
  <section class="equipe feuille" id="equipe" data-fond="clair" tabindex="-1" aria-labelledby="titre-equipe">
    ${P(`equipe`,`titreEquipe`,t.titre)}
    <ul role="list">${e.map((e,n)=>`
      <li class="membre monte voir" style="--i:${n%4}">
        <div class="portrait ${V[n%4]}" data-fond="${V[n%4]===`clair`?`clair`:`sombre`}">
          ${R(`equipe/${ae(T(e.role))}`,`visage`)||`<span class="initiale" aria-hidden="true">${O([...D(e.role)][0]?.toUpperCase())}</span>`}
        </div>
        <h3>${O(e.nom)}</h3>
        <p>${O(e.role)}${t.ligne(e)}</p>
      </li>`).join(``)}</ul>
  </section>`}()+`
  <section class="booking feuille" id="booking" data-fond="sombre" tabindex="-1" aria-labelledby="titre-booking">
    <h2 class="titre voir" id="titre-booking">${N(E(`titreBooking`))}</h2>
    <button type="button" class="copier" data-fond="clair" data-copier>
      <span class="email">${O(i.email).replace(`@`,`<wbr>@`)}</span>
      <span class="copie" data-fond="sombre" id="copie">${O(E(`copier`))}</span>
    </button>
    ${k({exemple:ot})}
    <ul class="liens">
      <li><a class="pastille" href="${O(i.pressKit)}" download>${O(E(`pressKit`))}<span aria-hidden="true"> ↓</span></a></li>
      ${i.reseaux.map(e=>`<li>${w(e.lien)?M(w(e.lien),e.nom,`pastille`):`<span class="pastille a-venir">${O(e.nom)} <small>${O(E(`reseauAVenir`))}</small></span>`}</li>`).join(``)}
    </ul>
  </section>`,y(`.menu a`).forEach(e=>e.hidden=!v(e.getAttribute(`href`))),y(`.voir`,x).forEach((t,n)=>e[n]&&t.classList.add(`vu`,`sans-jeu`)),l()&&lt(),ut(),q()}function lt(){H?.disconnect(),H=new IntersectionObserver(e=>{for(let{isIntersecting:t,target:n}of e)t&&(n.classList.add(`vu`),H.unobserve(n))},{rootMargin:`0px 0px -38% 0px`}),y(`.voir:not(.vu)`,x).forEach(e=>H.observe(e)),_(x)}var W=e=>`${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,`0`)}`;function ut(){let{piste:e,lecture:t,temps:n,duree:r}=ee();for(let i of y(`.piste`,x)){let T=i.dataset.piste===e;i.classList.toggle(`joue`,T&&t),i.style.setProperty(`--avance`,T&&r?n/r:0),v(`.action`,i).textContent=E(T&&t?`pause`:`ecouter`);let a=v(`.reglage`,i);a.hidden=!(T&&r),a.hidden||(a.value=n/r*100,a.setAttribute(`aria-valuetext`,`${W(n)} / ${W(r)}`));let C=v(`.temps`,i);C.dataset.total??=C.textContent,C.textContent=T&&n?`${W(n)} / ${C.dataset.total}`:C.dataset.total}}t(ut),x.addEventListener(`input`,e=>{e.target.matches(`.reglage`)&&te(e.target.value/100)});var G=v(`#logo`),K=v(`#bouton-menu`),dt=e=>{let{left:t,top:n,width:r,height:i}=e.getBoundingClientRect();return(document.elementsFromPoint(t+r/2,n+i/2).find(e=>x.contains(e))?.closest(`[data-fond], .film, .photo`))?.dataset.fond===`clair`},en=e=>{let{left:t,right:n,top:r,bottom:i}=e.getBoundingClientRect(),T=document.createRange();return[...new Set([.1,.5,.9].flatMap(e=>[.25,.75].flatMap(T=>document.elementsFromPoint(t+(n-t)*e,r+(i-r)*T))))].some(e=>x.contains(e)&&[...e.childNodes].some(e=>e.nodeType!==3||!e.data.trim()?!1:(T.selectNodeContents(e),[...T.getClientRects()].some(e=>e.left<n&&e.right>t&&e.top<i-8&&e.bottom>r+8))))};function q(){if(x.inert)return;G.classList.toggle(`fonce`,dt(G)),G.classList.toggle(`cache`,v(`.nom-1`).getBoundingClientRect().bottom>0||en(G));let e=y(`section`,x).findLast(e=>e.getBoundingClientRect().top<=innerHeight/2)?.id;y(`.menu a`).forEach(t=>t.hash===`#${e}`?t.setAttribute(`aria-current`,`true`):t.removeAttribute(`aria-current`))}var tn=0,J=()=>{tn||=requestAnimationFrame(()=>{tn=0,q()})};addEventListener(`scroll`,J,{passive:!0}),addEventListener(`resize`,J);var nn=0;async function rn(){let e=!0;try{await navigator.clipboard.writeText(i.email)}catch{e=!1,getSelection().selectAllChildren(v(`.email`))}clearTimeout(nn),v(`#copie`).textContent=it.textContent=E(e?`copie`:`copieEchec`),nn=setTimeout(()=>{it.textContent=``,v(`#copie`).textContent=E(`copier`)},2400)}var Y=S?new e({autoRaf:!0,lerp:.085,wheelMultiplier:.95}):null;Y?.stop();function an(e,{focus:t=!0}={}){let n=document.getElementById(e);n&&(Y?Y.scrollTo(n,{duration:1.6}):n.scrollIntoView(),t&&n.tabIndex===-1&&n.focus({preventScroll:!0}))}var on=matchMedia(`(max-width: 760px)`),X=()=>K.ariaExpanded===`true`;function Z(e){e!==X()&&(b.classList.toggle(`menu-ouvert`,e),K.ariaExpanded=e,K.dataset.tLabel=e?`menuFermer`:`menuOuvrir`,K.ariaLabel=E(K.dataset.tLabel),x.inert=v(`.saut`).inert=e,e?Y?.stop():Y?.start(),q())}document.addEventListener(`keydown`,e=>{e.key===`Escape`&&X()&&(Z(!1),K.focus())}),on.addEventListener(`change`,()=>Z(!1)),v(`#entree`);var Q=v(`#site`),$=!b.classList.contains(`a-entrer`);Q.inert=!$||!l(),document.addEventListener(`click`,e=>{let t=e.target.closest(`a, button`);if(p&&g(!1),!t)return;if(t.id===`entrer`)return function(){if($||!l())return;$=!0;try{sessionStorage.setItem(`entre`,`1`)}catch{}Q.inert=!1,q(),Y?.start(),b.classList.add(`trou`);let e=()=>{b.classList.remove(`a-entrer`,`trou`),x.focus({preventScroll:!0})};S?setTimeout(e,1300):e()}();if(t===K)return Z(!X());if(t.dataset.langue)return t.dataset.langue===o?void 0:(o=t.dataset.langue,s.ecrire(o),a(o),U());if(`copier`in t.dataset)return rn();if(t.matches(`.jouer`))return ne(t.closest(`.piste`).dataset.piste);if(t.tagName!==`A`||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let n=t.getAttribute(`href`);n.startsWith(`#`)&&n!==`#page`&&(e.preventDefault(),Z(!1),location.hash!==n&&history.pushState(null,``,n),an(n.slice(1)))}),oe(12),function(){let e=0;addEventListener(`scroll`,()=>{e||=setTimeout(()=>{e=0,h()},140)},{passive:!0}),document.addEventListener(`visibilitychange`,h),u.addEventListener(`change`,e=>e.matches&&g(!0))}(),U(),z.addEventListener(`change`,U);var sn=()=>{try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()}catch{}};requestAnimationFrame(sn),r.then(()=>{Q.inert=!$,$&&Y?.start(),window.__lenis=Y,lt(),q()}),tt(et());for(var cn;cn!==x.firstElementChild;){cn=x.firstElementChild;let e=S?y(`video[data-src]`,x).map(e=>re(e.dataset.src,de(2))):[];await Promise.all([ce(),...e])}l()||await tt(_(x)),sn(),await n();
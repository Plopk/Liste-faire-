/* Le Deck bêta 35 — couche finale (chargée en dernier).
   Carte vectorielle (symboles de jeu, ornements de bandage, points, XP en chiffres de tableau de score),
   gong pour l'urgence, sons de combat à la place des jingles et des crépitements, fond à points LED. */
(function(){
  /* 1. Symboles de jeu vectoriels (silhouettes d'origine, sans pixel) + gong */
  const SUIT={
    club:'<circle cx="12" cy="7.5" r="4.2" fill="currentColor"/><circle cx="7.5" cy="13.5" r="4.2" fill="currentColor"/><circle cx="16.5" cy="13.5" r="4.2" fill="currentColor"/><path d="M10.6 12h2.8l1.8 9H8.8z" fill="currentColor"/>',
    diamond:'<path d="M12 2 21 12 12 22 3 12z" fill="currentColor"/>',
    heart:'<path d="M12 21C12 21 3 14.6 3 8.6A4.6 4.6 0 0 1 12 6.4A4.6 4.6 0 0 1 21 8.6C21 14.6 12 21 12 21z" fill="currentColor"/>',
    spade:'<path d="M12 2C12 2 3 9 3 14.2A4.5 4.5 0 0 0 11.6 16.3L10 21.5H14L12.4 16.3A4.5 4.5 0 0 0 21 14.2C21 9 12 2 12 2z" fill="currentColor"/>',
    gong:'<path d="M3 3h18M7 3v3M17 3v3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="12" cy="13.5" r="7.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="13.5" r="2.8" fill="currentColor"/>'
  };
  const BAND='<path d="M4 8 26 22M26 8 4 22" stroke="currentColor" stroke-width="3.4" fill="none"/><rect x="2" y="13" width="26" height="4" fill="currentColor" opacity=".5"/>';
  const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
  defs.setAttribute('width','0');defs.setAttribute('height','0');defs.style.position='absolute';
  defs.innerHTML='<defs><symbol id="b35-gong" viewBox="0 0 24 24">'+SUIT.gong+'</symbol></defs>';
  document.body.prepend(defs);

  /* 2. Carte : même format 240 x 336, catégories sans « Fond », pénibilité en points */
  const LABEL={classic:'CLASSIQUE',permanent:'RÉCURRENTE',major:'CHANTIER'};
  const PTS=['Très facile','Tranquille','Chiant','Ultra chiant'];
  const suitKey=(xp,key)=>key==='flame'?'gong':(key||(xp<100?'club':xp<200?'diamond':xp<300?'heart':'spade'));
  const wear=(age,kind)=>{const base=[243,236,217],worn=[180,154,105];return kind==='major'?'#f3ecd9':`rgb(${base.map((v,i)=>Math.round(v+(worn[i]-v)*age)).join(',')})`};

  DeckPixel.card=function({title='',xp=0,category='',urgent=false,locked=false,done=false,effort='Tranquille',kind='classic',age=0,artUrl='',suitOverride=''}={}){
    const el=document.createElement('article');
    el.className='mission box35card'+(locked?' locked':'')+(urgent&&!done?' urg35':'');
    el.dataset.material=done||locked?'none':kind;
    el.dataset.kind=kind;
    const label=done?'ACCOMPLIE':(LABEL[kind]||category||'');
    const key=suitKey(xp,suitOverride);
    const color=(key==='diamond'||key==='heart'||key==='gong')?'#a8262b':'#1b1d1f';
    const n=Math.max(1,PTS.indexOf(effort)+1);
    const pts=[1,2,3,4].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('');
    const tape=(cls,c)=>`<svg class="b35-tape ${cls}" viewBox="0 0 30 30" style="color:${c}">${BAND}</svg>`;
    const tapeColor=urgent&&!done?'#a8262b':(kind==='major'?'#b08d4a':'#5d666b');
    el.innerHTML=
      `<div class="b35-face" style="background:${done?'#f3ecd9':wear(age,kind)}"></div>`+
      (urgent&&!done?'<div class="b35-band"></div>':'')+
      `<div class="b35-frame"></div>`+
      (kind==='permanent'&&!done&&!locked?'<div class="b35-sheen"></div>':'')+
      (kind==='major'&&!done&&!locked?'<div class="b35-sheen"></div>':'')+
      `<div class="b35-cat">${esc(label)}</div>`+
      `<svg class="b35-suit tl" viewBox="0 0 24 24" style="color:${color}">${SUIT[key]||SUIT.club}</svg>`+
      `<svg class="b35-suit br" viewBox="0 0 24 24" style="color:${color}">${SUIT[key]||SUIT.club}</svg>`+
      tape('tr',tapeColor)+tape('bl',tapeColor)+
      `<div class="b35-art">${artUrl?`<img alt="" src="${esc(artUrl)}">`:''}</div>`+
      `<h3 class="b35-title">${esc(title)}</h3>`+
      `<div class="b35-pts">${pts}</div>`+
      `<div class="b35-xp"><b>${esc(xp)}</b><small>XP</small></div>`+
      (locked?'<div class="b35-lock">Verrouillée</div>':'');
    return el;
  };

  /* 3. Sons : sons de combat à la place des jingles et des crépitements. Les sons de carte (foley) ne changent pas. */
  function env(g,t,d,v){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,v),t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+d)}
  function osc(f,t,d,v,type){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;o.connect(g).connect(ac.destination);env(g,t,d,v);o.start(t);o.stop(t+d+0.05)}
  const vol=()=>(s.settings.ev||0)/100;
  function play(fn){if(!s.settings.effects||!s.settings.ev)return;try{audio().then(()=>fn(ac.currentTime)).catch(()=>{})}catch{}}
  /* cloche de ring : deux coups */
  function boxBell(t0){[0,0.55].forEach(dt=>{osc(1046.5,t0+dt,1.0,0.16*vol());osc(2093,t0+dt,0.45,0.05*vol());})}
  /* gong : partiels inharmoniques, longue résonance */
  function boxGong(t0){if(!s.settings.effects||!s.settings.ev)return;audio().then(()=>{const t=ac.currentTime;[[98,2.8,.20],[233,2.2,.08],[351,1.6,.05],[580,1.0,.03]].forEach(([f,d,v])=>osc(f,t0||t,d,v*vol()*2.2))}).catch(()=>{})}
  window.boxGong=boxGong;
  /* tick de tableau de score */
  function boxTick(t0){osc(1800,t0,0.03,0.07*vol(),'square')}
  window.sound=function(n){play(t=>n>=50?boxBell(t):boxTick(t))};

  /* 4. Décor : sans crépitement ni fond de feu */
  window.flame20=function(){};
  window.backdrop23=function(){};

  /* 5. Accueil : gong sur les piles urgentes */
  function decor(){document.querySelectorAll('.urgent-pile,.category23.urgent23').forEach(p=>{if(!p.querySelector('.b35-gong'))p.insertAdjacentHTML('afterbegin','<svg class="b35-gong" viewBox="0 0 24 24" aria-hidden="true"><use href="#b35-gong"/></svg>')})}
  const render35=render;
  render=function(){render35();decor()};
  decor();
})();

  /* ===================== ARÈNE : décor et plein écran de la Bataille =====================
     Le moteur est dans bataille.js ; ici, seulement la mise en scène : l'arène couvre tout l'écran, sur un décor
     dessiné par le code (repris de wip/maquette-2026-12-29, sans image à charger).
       - décor : au hasard en Entraînement ; en Aventure il change à chaque palier (tous les 10 niveaux) ;
       - lumière : 0 clair (Facile), 1 crépuscule (Normal, Aventure), 2 nuit (Difficile, combats de palier). */
  var BT_DECORS = ['prairie','ocean','automne','eclat','neige','nuit','braises'];
  var BT_DECOR_COLORS = {automne:['#ffe9c7','#f7b267','#a8452a','#f39a45','#35102f','#c9482b'],braises:['#ffe8da','#ffb79c','#6e1c30','#ff8446','#1b0a26','#cf3a2b'],ocean:['#def5ff','#8fd6ee','#175f9c','#5fd0dc','#07123b','#157fa6'],nuit:['#ddd8ff','#fbdcef','#292968','#9169cc','#0a0a30','#50308f'],neige:['#eef9ff','#b9dff6','#2c5198','#a3daf3','#0a1642','#3478ae'],prairie:['#d5f2ff','#fff4cc','#23786f','#f2d97a','#0b3338','#5da34c'],eclat:['#fff3d2','#ffc976','#b83245','#ffb844','#350c3f','#e24c30']};
  // btScene(contexte 2D, largeur, hauteur, décor, lumière 0 à 2, temps en secondes)
  function btScene(x,w,h,k,l,t){
   const TAU = Math.PI*2, r = i => { const v = Math.sin(i*127.1+11.7)*43758.5453; return v-Math.floor(v); };
   const g=BT_DECOR_COLORS[k],u=Math.min(w,h)/100,c=(a,b,q)=>{x.fillStyle=a;x.globalAlpha=b??1;x.beginPath();q();x.fill();x.globalAlpha=1},disc=(a,b,X,Y,R)=>c(a,b,()=>x.arc(X,Y,R,0,TAU));
   const lin=x.createLinearGradient(0,0,0,h);lin.addColorStop(0,g[l*2]);lin.addColorStop(1,g[l*2+1]);x.fillStyle=lin;x.fillRect(0,0,w,h);
   const hill=(col,al,y,a,f,p)=>c(col,al,()=>{x.moveTo(0,h);for(let i=0;i<=24;i++)x.lineTo(i/24*w,y*h+Math.sin(i/24*f+p)*a*u);x.lineTo(w,h)});
   const glow=(col,X,Y,R,al)=>{const q=x.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,col);q.addColorStop(1,col+'00');x.globalAlpha=al;x.fillStyle=q;x.fillRect(0,0,w,h);x.globalAlpha=1};
   const rays=(col,al,n,sp)=>{for(let i=0;i<n;i++){const a=i/n*TAU+t*sp;c(col,al,()=>{x.moveTo(w/2,h*.46);x.arc(w/2,h*.46,h,a,a+TAU/n/2)})}};
   const star=(col,al,X,Y,R)=>c(col,al,()=>{for(let i=0;i<8;i++){const a=i*TAU/8,q=i%2?R*.28:R;x.lineTo(X+Math.sin(a)*q,Y-Math.cos(a)*q)}});
   const stars=n=>{for(let i=0;i<n;i++)star('#fff6cf',.35+.6*Math.abs(Math.sin(t*(.6+r(i))+i)),r(i)*w,r(i+50)*h*.75,(.7+r(i+9)*2)*u)};
   const N=[8,20,38][l];
   if(k==='nuit'){stars(N*1.6);const R=(l===2?17:13)*u;glow('#fff1b8',w*.8,h*.15,R*3,.5);disc('#fff1b8',1,w*.8,h*.15,R);disc('#f1d98c',.7,w*.8-R*.3,h*.15+R*.2,R*.2);disc('#f1d98c',.7,w*.8+R*.35,h*.15-R*.25,R*.13);
    if(l===2){for(let i=0;i<60;i++){const q=i/60;disc(['#c9b6ff','#ffb8ea','#9ad7ff'][i%3],.2,q*w,h*(.62-q*.42)+Math.sin(i*2.3+t*.4)*9*u,(2+r(i)*7)*u)}const s=(t*.35)%1.6;if(s<1)c('#fff',1-s,()=>{const X=w*(1-s*1.1),Y=h*(.05+s*.35);x.moveTo(X,Y);x.lineTo(X+24*u,Y-9*u);x.lineTo(X+1.5*u,Y+1.5*u)})}
    for(let j=0;j<2;j++)for(let i=0;i<8;i++)disc(l?['#8f7fd6','#c7b5f4'][j]:['#fff','#fff0fa'][j],.9,((i/7*1.3-.15)+Math.sin(t*.15+j*2)*.04)*w,h*(.93+j*.06)-Math.sin(i*1.9+j)*4*u,(13+r(i+j*9)*7)*u)}
   if(k==='automne'){glow('#ffe08a',w*.5,h*.4,h*.5,.55);for(let j=0;j<2;j++)for(let i=0;i<5;i++){const X=(i+.1+j*.45)/4.6*w,b=h*(.72+j*.1),a=j?1:.55;c(l?'#4a1d26':'#9b6240',a,()=>x.rect(X-2*u,b-52*u,4*u,110*u));for(let q=0;q<5;q++)disc(['#e8772e','#f2a33a','#d9502c'][(i+q+j)%3],a,X+(r(i*7+q)-.5)*26*u,b-(46+r(i+q*5)*22)*u,(10+r(q+i)*5)*u)}
    hill(l?'#8a2f26':'#e39a55',1,.8,3,6,1);hill(l?'#5e1f25':'#cf7c3c',1,.89,3,5,3);
    for(let i=0;i<N;i++){const f=(r(i)+t*(.05+r(i+4)*.06))%1.1;x.save();x.translate((r(i+20)+Math.sin(t+i)*.05)*w,f*h);x.rotate(t*(r(i)-.5)*3+i);c(['#ff9d2e','#e2462c','#ffd04f'][i%3],1,()=>{const q=(2.4+r(i)*2.4)*u;x.moveTo(0,-q*1.4);x.quadraticCurveTo(q*1.4,-q*.2,0,q*1.4);x.quadraticCurveTo(-q*1.4,-q*.2,0,-q*1.4)});x.restore()}}
   if(k==='braises'){glow('#ffd36b',w/2,h*.95,h*.7,.8);for(let j=0;j<3;j++){const n=6+j;for(let i=0;i<=n;i++){const X=(i+(j%2)*.5)/n*w+Math.sin(t*1.3+i+j)*1.5*u,W=(15-j*2.5)*u,H=(32+l*10-j*11+Math.sin(t*2.2+i*1.7+j)*5+r(i+j*5)*14)*u,k=Math.sin(t*1.8+i)*5*u;
     c(['#e8432e','#ff8a35','#ffd75e'][j],l?.92:.6,()=>{x.moveTo(X-W*.6,h+4*u);x.bezierCurveTo(X-W*1.5,h-H*.35,X-W*.1,h-H*.5,X+k,h-H);x.bezierCurveTo(X+W*.35,h-H*.62,X+W*1.5,h-H*.4,X+W*.6,h+4*u)})}}
    for(let i=0;i<N*1.4;i++){const f=1-(r(i)+t*(.08+r(i+3)*.12))%1;disc(i%2?'#ffd75e':'#ff9340',Math.min(1,f*1.3),(r(i+30)+Math.sin(t*1.3+i)*.03)*w,f*h,(.7+r(i+8)*1.6)*u)}}
   if(k==='ocean'){if(l)for(let i=0;i<5;i++)c('#fff',.08,()=>{const X=(i*.24+Math.sin(t*.3+i)*.04)*w;x.moveTo(X,0);x.lineTo(X+9*u,0);x.lineTo(X+36*u,h);x.lineTo(X+4*u,h)});
    for(let j=0;j<4;j++){hill(l===2?['#1a5f96','#1f86b5','#37b2c9','#7fe3e4'][j]:['#6cc3e4','#4fb0da','#3a9ccd','#8fe0ec'][j],.85,.62+j*.1,4+l*1.6,9-j,t*(.5+j*.2)*(j%2?1:-1)+j*2)}
    for(let i=0;i<N;i++){const f=1-(r(i)+t*(.04+r(i+2)*.07))%1.1,X=(r(i+12)+Math.sin(t+i)*.02)*w,R=(1.2+r(i+7)*3.4)*u;x.strokeStyle='#fff';x.globalAlpha=.75;x.lineWidth=.6*u;x.beginPath();x.arc(X,f*h,R,0,TAU);x.stroke();disc('#fff',.8,X-R*.35,f*h-R*.35,R*.22)}}
   if(k==='neige'){if(l){stars(N*.6);for(let j=0;j<2+l;j++){x.globalAlpha=.3;x.strokeStyle=['#6ff2c8','#8fb7ff','#d59bff','#6fe6f2'][j];x.lineWidth=(12+l*4)*u;x.lineCap='round';x.beginPath();for(let i=0;i<=20;i++)x.lineTo(i/20*w,h*(.12+j*.08)+Math.sin(i*.45+t*.5+j)*8*u);x.stroke()}x.globalAlpha=1}
    for(let i=0;i<4;i++){const X=(i*.33)*w,H=(44+r(i+2)*24)*u,b=h*.82;c(['#a3cdea','#6f9fd6','#4a7fbd'][l],1,()=>{x.moveTo(X-34*u,b);x.lineTo(X,b-H);x.lineTo(X+34*u,b)});c('#fff',1,()=>{x.moveTo(X-11*u,b-H*.68);x.lineTo(X,b-H);x.lineTo(X+11*u,b-H*.68);x.lineTo(X+4*u,b-H*.74);x.lineTo(X-3*u,b-H*.64)})}
    hill('#dff1fc',1,.79,3,6,0);for(let i=0;i<6;i++){const X=[.05,.16,.3,.74,.88,.97][i]*w,b=h*(.85+r(i)*.04);for(let q=0;q<3;q++)c(l?'#2d6b7d':'#6fae9f',1,()=>{x.moveTo(X-(9-q*2)*u,b-q*8*u);x.lineTo(X,b-(14+q*8)*u);x.lineTo(X+(9-q*2)*u,b-q*8*u)})}hill('#fff',1,.89,2,5,2);
    for(let i=0;i<N*1.8;i++)disc('#fff',.9,((r(i)+Math.sin(t*.6+i)*.04))*w,((r(i+40)+t*(.03+r(i)*.06))%1.05)*h,(.6+r(i+6)*1.7)*u)}
   if(k==='prairie'){glow('#fff0a0',w*.22,h*.16,h*.35,.9);disc('#ffe37a',1,w*.22,h*.16,11*u);if(l===2)rays('#fff3b0',.09,18,.05);if(l<2)for(let i=0;i<3;i++)for(let q=0;q<4;q++)disc('#fff',.85,((i*.42+.12+t*.008)%1.3-.1)*w+q*8*u,h*(.13+i*.11)-Math.sin(q*1.1)*4*u,(5+q%2*3)*u);
    hill(l?'#3f9a5a':'#a9dc8e',1,.7,6,5,0);hill(l?'#2c7d4c':'#83c972',1,.79,4,6,2);hill(l?'#1f6340':'#63b45d',1,.88,2,7,4);
    for(let j=0;j<2;j++)for(let i=0;i<9;i++){const X=(i+.5*j)/8.5*w,Y=h*(.86+j*.08);c('#ff8a2b',1,()=>{x.moveTo(X-2.6*u,Y);x.lineTo(X+2.6*u,Y);x.lineTo(X,Y+8*u)});for(let q=-1;q<2;q++)c('#8fe07a',1,()=>x.ellipse(X+q*2*u,Y-3*u,1.1*u,4*u,q*.5+Math.sin(t*1.5+i)*.12,0,TAU))}
    for(let i=0;i<N;i++){const X=(r(i)+Math.sin(t*.5+i*2)*.05)*w,Y=(r(i+15)*.85+Math.cos(t*.6+i)*.03)*h;l?(glow&&disc('#fff7a8',.25,X,Y,3.4*u),disc('#fff7a8',.5+.5*Math.sin(t*2+i),X,Y,1.2*u)):disc('#ff9fbe',.9,X,Y,1.3*u)}}
   if(k==='eclat'){rays('#fff',[.28,.15,.13][l],16,.08);if(l===2)rays('#ffd84d',.13,10,-.05);glow('#ffe69a',w/2,h*.45,h*.42,.8);for(let i=0;i<9;i++)for(let j=0;j<5;j++)disc(l?'#fff':'#ff9d4d',.35,(i+.5*(j%2))/8*w,h-j*6.5*u,(3.2-j*.6)*u);
    for(let i=0;i<N;i++){const f=(r(i)+t*.12)%1,a=r(i+3)*TAU;star(i%3?'#fff6cf':'#ffd84d',1-f,w/2+Math.cos(a)*f*w*.75,h*.45+Math.sin(a)*f*h*.55,(1.5+r(i+5)*3)*u)}}
   if(l===2)glow('#ffffff',w/2,h*.46,Math.min(w,h)*.62,.38);
  }

  var btDecor = null, btDecorTime = 3, btDecorLast = 0, btDecorRaf = 0, btDecorPause = 40;
  function btPaintDecor(){
    var cv = document.getElementById('bt-decor'), w = cv.clientWidth, h = cv.clientHeight, p = Math.min(1.5, window.devicePixelRatio || 1);
    if(!w || !btDecor) return;
    if(cv.width !== Math.round(w*p) || cv.height !== Math.round(h*p)){ cv.width = Math.round(w*p); cv.height = Math.round(h*p); }
    var x = cv.getContext('2d'); if(!x) return;
    x.setTransform(p,0,0,p,0,0);
    btScene(x, w, h, btDecor.name, btDecor.light, btDecorTime);
  }
  // Environ 24 images par seconde (moins si l'appareil est lent) ; arrêté dès que l'arène se ferme, et figé si l'appareil demande moins d'animations.
  function btDecorLoop(now){
    btDecorRaf = 0;
    if(document.getElementById('bt-stage').hidden) return;
    if(now - btDecorLast >= btDecorPause){
      btDecorTime += Math.min(0.1, (now - btDecorLast) / 1000); btDecorLast = now;
      var t = performance.now(); btPaintDecor();
      btDecorPause = Math.max(40, Math.min(200, (performance.now() - t) * 4));   // appareil lent : le décor passe après les combats
    }
    btDecorRaf = requestAnimationFrame(btDecorLoop);
  }
  function btOpenStage(){
    var adv = bt.mode === 'adv';
    btDecor = { name: adv ? BT_DECORS[btTierIndex(bt.advLevel) % BT_DECORS.length] : pick_(BT_DECORS), light: bt.ai };
    var stage = document.getElementById('bt-stage');
    stage.hidden = false; stage.className = 'bt-stage';
    btStageInert(true);
    btPaintDecor();
    if(!BT_REDUCED && !btDecorRaf) btDecorRaf = requestAnimationFrame(btDecorLoop);
    stage.focus({ preventScroll:true });
  }
  function btCloseStage(){
    document.getElementById('bt-stage').hidden = true;
    btStageInert(false);
  }
  // Ce qui est caché derrière l'arène ne doit pas recevoir le clavier ni le lecteur d'écran.
  function btStageInert(on){
    ['.topbar', '#mascot-dock', '#tab-battle .panel-head'].forEach(function(s){ var e = document.querySelector(s); if(e) e.inert = on; });
  }
  window.addEventListener('resize', function(){ if(!document.getElementById('bt-stage').hidden) btPaintDecor(); });

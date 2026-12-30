// DeepSeek Harness renderer entry. All event handlers have a single disposal boundary.
window.__ModuleLoader__.load({
  id:'dsh-yoimiya-goldfish',
  factory:()=>({
    inject:[],
    apply(ctx){ctx.effect(()=>mountGoldfish())}
  })
});

function mountGoldfish(){
  if (document.querySelector('yoimiya-companion')) return () => {};
  const controls = new AbortController();
  const {signal}=controls;
  const key='dsh-yoimiya-goldfish:v1';
  const Goldfish={
    defaults:{size:124,  sleep:5,badge:true,position:null,compact:false,cast:"yoimiya"},
    labels:{idle:'待机',thinking:'思考中',reply:'回复中',success:'已完成',error:'出错了',sleep:'休眠'},
    asset:s=>'/dsh-yoimiya-goldfish/png/'+s+'.png',
    set(patch){Object.assign(cfg,patch);try{localStorage.setItem(key,JSON.stringify(cfg))}catch{}}
  };
  let prefs={};
  try{prefs=JSON.parse(localStorage.getItem(key)) || {}}catch{}
  const host = document.createElement('yoimiya-companion');
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = `
    <style>
      :host{all:initial!important;-webkit-app-region:no-drag!important;position:fixed!important;inset:0 auto auto 0!important;z-index:2147483000!important;
        transform:translate3d(var(--sx),var(--sy),0)!important;width:var(--w)!important;pointer-events:none!important;
        font:13px/1.5 system-ui,"Microsoft YaHei",sans-serif!important;color-scheme:light dark!important}
      :host([hidden]),[hidden]{display:none!important}
      button{border:0;margin:0;padding:0;font:inherit;cursor:pointer;color:inherit;background:transparent}
      #pet{display:block;width:100%;aspect-ratio:1;touch-action:none;user-select:none;pointer-events:auto;
        background:none;cursor:grab;position:relative;-webkit-tap-highlight-color:transparent}
      button:focus-visible{outline:2px solid #fd923b;outline-offset:2px;border-radius:14px}
      #pet:active{cursor:grabbing}
      img{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 3px 5px #8f38222b)}
      .glass{background:#fffbf6fa;color:#5c291e;border:1px solid #f3b277;box-shadow:0 3px 10px #772e1929}
      #badge{position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);border-radius:22px;padding:2px 9px;
        white-space:nowrap;font-size:12px;font-weight:550;display:flex;align-items:center;gap:6px}
      #badge:before{content:'';width:6px;height:6px;border-radius:50%;background:var(--dot)}
      #say{position:absolute;bottom:100%;border-radius:14px;padding:7px 11px;width:max-content;max-width:min(185px,70vw);
        text-align:left;box-sizing:border-box}
      #mini{border-radius:50%;width:23px;height:23px;pointer-events:auto;position:absolute;top:3%;right:0;opacity:0;
        font:18px/18px system-ui}
      :host(:hover) #mini,#mini:focus-visible{opacity:1}
      #gear{position:absolute;top:3%;left:0;pointer-events:auto;width:25px;height:25px;border-radius:50%;font-size:16px;opacity:0}
      :host(:hover) #gear,#gear:focus-visible{opacity:1}
      #prefs{pointer-events:auto;position:fixed;width:min(248px,95vw);box-sizing:border-box;border-radius:18px;
        padding:14px;font-size:13px;max-height:calc(100vh - 24px);overflow:auto;text-align:left;color-scheme:light}
      #prefs [hidden]{display:none!important}
      #prefs header,#prefs label,#prefs footer{display:flex;align-items:center;justify-content:space-between;gap:5px}
      #prefs header{font-size:15px;font-weight:700;margin-bottom:10px}
      #prefs #close{font-size:18px;width:24px;border-radius:50%}
      #prefs footer button:hover,#prefs #close:hover{background:#ea9b6338}
      #prefs label{padding:6px 0}
      input,select{accent-color:#c4441b;cursor:pointer;font:inherit;margin:0}
      select{background:#ffebd8;color:#903313;border:none;border-radius:8px;padding:3px}
      #size{width:100%} #examples{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px 0}
      #examples button{padding:5px;border-radius:10px;background:#fc985123;font-size:12px}
      #examples button:hover,#examples button[aria-pressed=true]{background:#b73815;color:#fff}
      #prefs footer{border-top:1px solid #ee995166;padding-top:10px;margin-top:6px;font-size:12px}
      @media(prefers-color-scheme:dark){.glass{background:#371f25fa;color:#ffe9cf;border-color:#96583c}}
    </style>
    <button id="pet" title="点击互动，拖动换位置，方向键微调"><img alt="" draggable="false"><span class="glass" id="badge"></span></button>
    <span class="glass" id="say" hidden></span>
    <button id="gear" class="glass" aria-label="宵宫设置" title="宵宫设置">⚙</button>
    <section id="prefs" hidden class="glass" aria-label="宵宫设置">
      <header>宵宫 · 夏祭金鱼<button id="close" aria-label="关闭">×</button></header>
      <div id="examples"></div>
      <label for="size">角色大小<output id="sizeText"></output></label>
      <input type="range" min="72" max="240" step="4" id="size">
      <label id="duo" hidden>出场角色<select id="cast"><option value="yoimiya">宵宫</option><option value="swan">沃雅妮莎</option><option value="both">一起出场</option></select></label>
      <label>状态标签<input type="checkbox" id="badgeToggle"></label>
      <label>空闲后休眠<select id="sleep"><option value="1">1 分钟</option><option value="5">5 分钟</option><option value="15">15 分钟</option><option value="30">30 分钟</option><option value="0">不休眠</option></select></label>
      <footer><button id="reset">恢复默认</button><button id="collapse">收起为小图标</button></footer>
    </section>
    <button class="glass" id="mini" title="收起为小图标" aria-label="收起为小图标">−</button>`;
  const $ = q => shadow.querySelector(q);
  const pet=$('#pet'), art=$('img'), badge=$('#badge'), say=$('#say'), mini=$('#mini');
  const panel=$('#prefs'),gear=$('#gear');
  const colors={idle:'#e36225',thinking:'#ecab41',reply:'#e08523',success:'#ff779b',error:'#e05855',sleep:'#8886ce'};
  let cfg={...Goldfish.defaults,...prefs}, state='idle', compact=!!prefs.compact, drag, lastTouch=Date.now(), line=0;
  let bubbleTimer,previewTimer,preview=null,interval,lastPhase='idle';
  let suppressClick=false, left=0, top=0;
  const clamp=(v,max)=>Math.max(0,Math.min(max,v));
  function posPanel(){
    if(panel.hidden)return;
    const w=panel.offsetWidth,h=panel.offsetHeight;
    const x=left>w+18?left-w-5:left+bounds().w+20;
    panel.style.left=clamp(x,innerWidth-w-18)-left+'px';
    panel.style.top=clamp(top+bounds().w-h,innerHeight-h-20)-top+'px';
  }
  function bounds(){
    const w=Math.min(compact?54:cfg.size,innerWidth-16,innerHeight-28);
    return {w,x:Math.max(1,innerWidth-w-16),y:Math.max(1,innerHeight-w-26)};
  }
  function move(x,y){
    const b=bounds();
    left=clamp(x,b.x); top=clamp(y,b.y);
    host.style.setProperty('--w',b.w+'px');
    host.style.setProperty('--sx',Math.round(left+8)+'px');
    host.style.setProperty('--sy',Math.round(top+8)+'px');
    posPanel();
    say.style.left=left>b.x/2?'auto':'0';
    say.style.right=left>b.x/2?'0':'auto';
    say.style.bottom=top<80?'auto':'100%';
    say.style.top=top<80?'105%':'auto';
  }
  function place(){
    const {x,y}=bounds(),pos=cfg.position;
    if(pos) move(x*pos.x,y*pos.y);
    else move(x-20,Math.max(50,y*.36));
  }
  function savePos(){
    const b=bounds();
    cfg.position={x:left/b.x,y:top/b.y};
    Goldfish.set({position:cfg.position});
  }
  function render(){

    const s=preview||state;
    host.dataset.state=s;
    const src=Goldfish.asset(s);
    if(art.getAttribute('src')!==src) art.src=src;
    badge.textContent=Goldfish.labels[s];
    badge.style.setProperty('--dot',colors[s]);
    badge.hidden=!cfg.badge||compact;
    mini.hidden=gear.hidden=compact;
    for (const b of $('#examples').children)b.setAttribute('aria-pressed',String(b.dataset.name===s));
    pet.setAttribute('aria-label',compact?'展开宵宫':'宵宫，'+Goldfish.labels[s]+'，点击互动');
    pet.title=compact?'点击展开':'点击互动，拖动换位置，方向键微调';
  }
  function change(s){
    state=s;say.hidden=true;render();
  }
  function touch(){
    lastTouch=Date.now();
    if(state==='sleep')change('idle');
  }
  function talk(message){
    say.textContent=message;say.hidden=false;clearTimeout(bubbleTimer);
    bubbleTimer=setTimeout(()=>say.hidden=true,3100);
  }
  pet.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    touch();suppressClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left,top};
    pet.setPointerCapture(e.pointerId);
  });
  pet.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>4)suppressClick=true;
    if(suppressClick){say.hidden=true;move(drag.left+dx,drag.top+dy)}
  });
  function release(e){
    if(drag?.id!==e.pointerId)return;
    if(suppressClick)savePos();
    drag=null;
  }
  pet.addEventListener('lostpointercapture',release);
  pet.addEventListener('pointerup',release);
  pet.addEventListener('keydown',e=>{
    const delta={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(!delta)return;
    e.preventDefault();e.stopPropagation();move(left+delta[0],top+delta[1]);savePos();
  });
  pet.addEventListener('click',e=>{
    if(suppressClick&&e.detail){suppressClick=false;return}
    touch();
    if(compact){compact=false;Goldfish.set({compact});place();render();return}
    const lines=['嘘，小金鱼在午睡呢。','你来挑个颜色，我来做烟花！','今天收摊以后，一起去看花火吧？','喏，给你留了一颗苹果糖！'];
    const specific={thinking:'让我想想，哪种花火最合适？',reply:'看这边，下一朵要开啦！',error:'哎呀，没点着，再试试？',success:'砰！这朵烟花送给你！'};
    talk(specific[state]||lines[line++%lines.length]);
  });
  mini.onclick=()=>{compact=true;panel.hidden=true;Goldfish.set({compact});say.hidden=true;place();render()};

  const inputs={size:$('#size'),badge:$('#badgeToggle'),sleep:$('#sleep')};
  function settings(){
    for(const [k,input] of Object.entries(inputs)){
      if(input.type==='checkbox')input.checked=cfg[k];
      else input.value=String(cfg[k]);
    }
    $('#sizeText').textContent=cfg.size+' px';
    place();render();
  }
  for(const [k,input] of Object.entries(inputs)){
    input.oninput=()=>{Goldfish.set({[k]:input.type==='checkbox'?input.checked:Number(input.value)});settings()};
  }
  for(const [name,label] of Object.entries(Goldfish.labels)){
    const b=document.createElement('button');
    b.dataset.name=name;b.textContent=label;
    b.onclick=()=>{
      preview=name;render();clearTimeout(previewTimer);
      previewTimer=setTimeout(()=>{preview=null;render()},4000);
    };
    $('#examples').append(b);
  }
  function toggle(open){panel.hidden=!open;say.hidden=true;posPanel()}
  gear.onclick=()=>toggle(panel.hidden);
  pet.addEventListener('contextmenu',e=>{e.preventDefault();toggle(panel.hidden)});
  $('#close').onclick=()=>toggle(false);
  $('#collapse').onclick=mini.onclick;
  $('#reset').onclick=()=>{compact=false;preview=null;Goldfish.set(Goldfish.defaults);settings()};
  window.addEventListener('resize',place,{signal});
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.composedPath().includes(host))toggle(false)},{signal,capture:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)},{signal});
  for(const ev of ['pointerdown','keydown','wheel','input'])document.addEventListener(ev,touch,{passive:true,capture:true,signal});
  let inflight=false;
  async function refresh(){
    if(inflight||signal.aborted||document.hidden||host.hidden)return;
    inflight=true;
    try{
      const res=await fetch('/dsh-yoimiya-goldfish/status.json',{cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(4000)])});
      if(!res.ok)throw Error('No status');
      const phase=(await res.json()).state;
      if(!Object.hasOwn(Goldfish.labels,phase)||signal.aborted)return;
      if(phase!==lastPhase){
        lastPhase=phase;lastTouch=Date.now();change(phase);
      }
    }catch{
      if(!signal.aborted&&lastPhase!=='idle'){lastPhase='idle';change('idle')}
    }finally{inflight=false}
    if(cfg.sleep && state==='idle' && Date.now()-lastTouch>=cfg.sleep*60000)change('sleep');
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){touch();refresh()}render()},{signal});
  // Optional integration with the companion plugin, without changing its files or saved preferences.
  const selector=$('#cast');
  let swan=null,peerRow=null,peerSelect=null,previousHidden=false;
  function unlink(){
    if(swan)swan.hidden=previousHidden;
    peerRow?.remove();swan=peerRow=peerSelect=null;
  }
  function selectCast(choice){
    if(!['yoimiya','swan','both'].includes(choice))return;
    Goldfish.set({cast:choice});
    updateCast();
  }
  function updateCast(){
    const found=document.querySelector('swan-companion');
    const otherPanel=found?.shadowRoot?.querySelector('#prefs');
    const peer=otherPanel?found:null;
    if(peer!==swan){
      unlink();
      if(peer){
        swan=peer;previousHidden=swan.hidden;
        peerRow=$('#duo').cloneNode(true);
        peerRow.id='goldfish-duo';peerRow.hidden=false;
        peerSelect=peerRow.querySelector('select');
        peerSelect.id='goldfish-cast';
        peerSelect.onchange=()=>selectCast(peerSelect.value);
        otherPanel.querySelector('footer')?.before(peerRow);
      }
    }
    $('#duo').hidden=!swan;
    const choice=swan?cfg.cast:'yoimiya';
    selector.value=choice;
    if(peerSelect)peerSelect.value=choice;
    if(swan){
      swan.hidden=choice==='yoimiya';
      if(swan.hidden)otherPanel.hidden=true;
    }
    host.hidden=choice==='swan';
    if(host.hidden)toggle(false);
    place();
  }
  selector.onchange=()=>selectCast(selector.value);
  $('#reset').addEventListener('click',updateCast);
  settings();document.documentElement.append(host);updateCast();
  const observer=new MutationObserver(updateCast);
  observer.observe(document.documentElement,{childList:true});
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  refresh();interval=setInterval(refresh,800);
  return ()=>{
    controls.abort();clearInterval(interval);clearTimeout(bubbleTimer);clearTimeout(previewTimer);
    unlink();host.remove();
  };
}

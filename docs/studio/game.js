'use strict';
// Collected illustrations are derived from completed practice routes. No second score ledger.
const relics=[
 ['animal','对照手记','选一个模型，找出能回答问题的对照组。','用同期对照区分干预效果与自然变化。'],
 ['spectrum','寻峰镜','侦查 11 批样品，找出最值得追踪的峰。','相关性提供线索，成分身份还要用对照品核实。'],
 ['process','蒸馏器','任选一种剂型，把各路提取物送到成型台。','四种剂型各有路线，分收的物料要在正确的时机合流。'],
 ['quality','药师天平','接手检测仪，把异常批次送回复核。','核对剂型和含量单位后，才可以使用对应限度。'],
 ['mechanism','显微镜','显影图版，找出一条与众不同的信号。','通路变化能提示机制，不能单独证明因果。'],
 ['indication','问诊簿','在门诊档案中找出与药典主治相合的记录。','药典主治、人群试验与动物研究需要分别归档。'],
 ['safety','追访档案','还原一通来电，找出仍要追问的线索。','时间先后有助于追踪事件，不能单凭时间断定因果。']
];
function printArt(i){
 return '<img class="plate" alt="'+relics[i][1]+'" src="../assets/chapter-'+relics[i][0]+'.png">';
}
function collection(){
 const all=studyCount()===7;
 return '<div class="collection '+(all?'bound':'')+'"><small>'+(all?'七站集齐 · 本草研究员':'本草图鉴　'+studyCount()+' / 7')+'</small><div>'+
  relics.map(([,name],i)=>mbtn((studied(i)?printArt(i):'<i>'+num(i)+'</i>')+'<span>'+name+'</span>',
   ()=>studied(i)?showPlate(i):studyAt(i,db.study.active[i]),studied(i)?'collected':'')).join('')+
  '</div></div>';
}
function showPlate(i){
 const [,title,,lesson]=relics[i];
 modal(title,()=>'<div class="plate-view">'+printArt(i)+'<small>本草图鉴　'+num(i)+' / 07　·　'+chapters[i][0]+'</small><p>'+lesson+'</p>'+
  mbtn('返回图鉴',studyMap,'muted')+mbtn('重返实验台',()=>studyAt(i,db.study.active[i]),'primary')+'</div>');
}
function award(i){
 return '<div class="reward">'+printArt(i)+'<div><small>已收录 · 本草图鉴 '+studyCount()+' / 7</small><h2>'+relics[i][1]+'</h2></div>'+
  btn('翻阅图鉴',studyMap,'muted')+'</div>';
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const target=app.querySelector('.reward,.feedback.good,.brew-score');
 if(!target)return;
 const {x,y,width,height}=target.getBoundingClientRect();
 for(let k=0;k<15;k++){
  const bit=document.createElement('i');
  bit.className='glint';
  bit.style.left=x+Math.min(width/2,90)+'px';
  bit.style.top=y+height/2+'px';
  document.body.append(bit);
  bit.animate([{opacity:1,transform:'scale(.6)'},{opacity:0,transform:'translate('+(Math.random()-.5)*210+'px,'+(-25-Math.random()*95)+'px) rotate(190deg) scale(1.2)'}],
    {duration:500+Math.random()*480,easing:'ease-out'}).onfinish=()=>bit.remove();
 }
}

// Brief synthetic interface sounds. Audio starts only after the user opts in.
let audioContext;
function cueSound(type){
 if(!db.sound||!window.AudioContext)return;
 try{
  audioContext??=new AudioContext();
  if(audioContext.state==='suspended')audioContext.resume();
  const t=audioContext.currentTime,osc=audioContext.createOscillator(),gain=audioContext.createGain();
  const [hz,end,time]=type==='ok'?[640,1150,.24]:type==='miss'?[185,90,.16]:[440,290,.05];
  osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+time);
  gain.gain.setValueAtTime(.045,t);gain.gain.exponentialRampToValueAtTime(.0001,t+time);
  osc.connect(gain).connect(audioContext.destination);osc.start();osc.stop(t+time);
 }catch{db.sound=false}
}
function soundControl(){
 const label=()=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h4l6-5v16l-6-5H3z'+(db.sound?' M16 8q4 4 0 8 M19 5q7 7 0 14':' M16 9l6 6m0-6-6 6')+'"/></svg>';
 return btn(label(),()=>{
  db.sound=!db.sound;cueSound('ok');save();
  const n=app.querySelector('.sound-toggle');n.innerHTML=label();n.setAttribute('aria-pressed',String(!!db.sound));
  toast(db.sound?'已开启操作音效':'已关闭操作音效');
 },'ghost sound-toggle','aria-label="操作音效" title="操作音效" aria-pressed="'+!!db.sound+'"');
}
app.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))cueSound('tap')},true);

// Independent arcade round. Only the personal best is saved, never course credit.
const dispatchGame=(()=>{
 const clues=[
  ['初漉液分收，续漉液浓缩后并入','两种芳香油先用乙醇溶解','末段调醇，乙醇量目标 40%～50%','四味分别浸渍后渗漉'],
  ['三味水蒸馏，姜厚朴单独回流','香油增溶后接回暂存的蒸馏液','调 pH 后还要灌装、灭菌','橙皮苷 · 每 mL 至少 0.10 mg'],
  ['混入熔融的 PEG 6000','滴制冷却后包薄膜衣','橙皮苷 · 每袋至少 3.10 mg','半夏支路单独醇沉，上清液回收乙醇'],
  ['单制甘草清膏，再将三膏合并','内容物与囊壳走两条线','充填内容物后封合','厚朴酚与和厚朴酚总量 · 每粒至少 2.50 mg']
 ];
 const short=['调醇灌装','蒸馏灭菌','滴制包衣','充填封合'];
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a};
 let queue,idx,streak,peak,clean,miss,timed,stage,start,elapsed,raf,delay;
 const tile=i=>'<i class="ex-tile" style="background-position:'+i*100/3+'% 100%"></i>';
 const title='工坊挑战 · 分拣急件';
 const stop=()=>{cancelAnimationFrame(raf);clearTimeout(delay)};
 function open(){
  stop();stage='lobby';
  modal(title,()=>'<section class="dispatch"><div class="shelf">'+forms.map((f,i)=>'<div>'+tile(i)+'<b>'+f.slice(4)+'</b><small>'+short[i]+'</small></div>').join('')+
   '</div><h3>标签脱落了！</h3><p>看传送带上的工艺或质检线索，把 8 张工单送回对应的制剂盒。拖动工单、点盒子或按数字键 1–4。连续投对可累计连击。</p>'+
   '<p class="sub">限时每单 10 秒，超时可继续辨认。最高连击 '+(db.bestDispatch||0)+' / 8。挑战不影响测试成绩。</p>'+
   mbtn('自由练习',()=>begin(false),'muted')+mbtn('限时挑战 '+icon('arrow'),()=>begin(true),'primary')+'</section>');
 }
 function begin(clock){
  timed=clock;idx=streak=peak=clean=0;
  queue=shuffle(clues.flatMap((list,i)=>shuffle([...list]).slice(0,2).map(text=>({i,text}))));
  deal();
 }
 function deal(){
  stop();miss=false;elapsed=0;stage='playing';
  modal(title,()=>'<section class="dispatch"><div class="combo"><b>工单 '+(idx+1)+' / 8</b><strong>连击 × '+streak+'</strong>'+
    (timed?mbtn('暂停',pause,'muted'):'自由练习')+'</div>'+
    '<div class="belt"><div class="docket" aria-live="polite"><small>HX　·　'+num(idx)+'　/　待分拣</small><b>'+queue[idx].text+'</b></div><div class="track"><i></i></div></div>'+
    '<p class="answer" role="status">'+(timed?'10 秒内送达 · 拖动工单或点盒子':'拖动工单或点盒子 · 可反复尝试')+'</p><div class="shelf">'+
    forms.map((f,i)=>mbtn(tile(i)+'<span>'+ (i+1)+'　'+f.slice(4)+'</span>'+(timed?'':'<small>'+short[i]+'</small>'),()=>pick(i),'case-bin')).join('')+
    '</div></section>');
  enableDrag(sheet.querySelector('.docket'));
  if(timed)startTick();
 }
 // Dragging, tapping a box and keyboard shortcuts share one scoring path.
 function enableDrag(ticket){
  const bins=[...sheet.querySelectorAll('.case-bin')];
  let origin;
  const under=e=>bins.findIndex(bin=>{
   const rect=bin.getBoundingClientRect();
   return !bin.disabled&&e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom;
  });
  ticket.onpointerdown=e=>{
   if(stage!=='playing'||!e.isPrimary||e.button!==0)return;
   origin={x:e.clientX,y:e.clientY,id:e.pointerId};
   ticket.setPointerCapture(e.pointerId);
   ticket.classList.add('carrying');
  };
  ticket.onpointermove=e=>{
   if(origin?.id!==e.pointerId)return;
   ticket.style.transform='translate('+(e.clientX-origin.x)+'px,'+(e.clientY-origin.y)+'px) scale(.72) rotate(-3deg)';
   const target=under(e);
   bins.forEach((bin,i)=>bin.classList.toggle('receiving',i===target));
  };
  ticket.onpointerup=ticket.onlostpointercapture=e=>{
   if(origin?.id!==e.pointerId)return;
   origin=null;
   const target=e.type==='pointerup'?under(e):-1;
   const transform=ticket.style.transform;
   ticket.style.transform='';
   ticket.classList.remove('carrying');
   bins.forEach(bin=>bin.classList.remove('receiving'));
   if(target>=0)pick(target,transform);
  };
 }
 function startTick(){
  start=performance.now()-elapsed;
  const bar=sheet.querySelector('.track i');
  function tick(){
   if(stage!=='playing'||!sheet.open)return;
   elapsed=performance.now()-start;
   bar.style.transform='scaleX('+Math.max(0,1-elapsed/10000)+')';
   if(elapsed<10000)raf=requestAnimationFrame(tick);
   else fail('超时，继续找对应剂型。');
  }
  tick();
 }
 function fail(reason){
  stop();miss=true;streak=0;
  sheet.querySelector('.combo button')?.remove();
  cueSound('miss');
  sheet.querySelector('.combo strong').textContent='连击 × 0';
  sheet.querySelector('.answer').textContent=reason+' 提示 · '+short[queue[idx].i];
  sheet.querySelector('.belt').classList.add('missed');
 }
 function pick(i,from='none'){
  if(stage!=='playing')return;
  const bin=sheet.querySelectorAll('.case-bin')[i];
  if(bin.disabled)return;
  if(i!==queue[idx].i){
   bin.disabled=true;
   fail('这盒对应「'+short[i]+'」。');return;
  }
  stop();stage='sent';cueSound('ok');
  if(!miss){clean++;peak=Math.max(peak,++streak)}
  sheet.querySelector('.combo strong').textContent='连击 × '+streak;
  bin.classList.add('sent');
  sheet.querySelector('.answer').textContent='✓ 送达'+forms[i]+'　'+(miss?'已订正':'连击 × '+streak);
  const ticket=sheet.querySelector('.docket'),a=ticket.getBoundingClientRect(),z=bin.getBoundingClientRect();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced)ticket.animate([{transform:from||'none'},{transform:'translate('+(z.x+z.width/2-a.x-a.width/2)+'px,'+(z.y-a.y)+'px) scale(.15)',opacity:0}],{duration:430,easing:'ease-in',fill:'forwards'});
  delay=setTimeout(()=>{if(sheet.open){idx++;if(idx===queue.length)finishRound();else deal()}},650);
 }
 function pause(){
  if(stage!=='playing'||!timed||miss)return;
  stop();stage='paused';
  sheet.querySelector('.dispatch').classList.add('paused');
  const button=sheet.querySelector('.combo button');button.textContent='继续';
  mAction[button.dataset.ma]=()=>{
   stage='playing';sheet.querySelector('.dispatch').classList.remove('paused');
   button.textContent='暂停';mAction[button.dataset.ma]=pause;startTick();
  };
 }
 function finishRound(){
  stage='end';
  if(timed){db.bestDispatch=Math.max(peak,db.bestDispatch||0);save()}
  modal(title,()=>'<section class="dispatch"><small>'+(timed?'限时挑战':'自由练习')+' · 8 张工单已送达</small><h2>'+(clean===8?'完美分拣！':'分拣完成')+'</h2><p>一次投对 '+clean+' / 8　最长连击 × '+peak+'</p>'+
   mbtn('回到实验室',()=>sheet.close(),'muted')+mbtn('换玩法',open,'muted')+mbtn('再来一轮',()=>begin(timed),'primary')+
   '<details><summary>核对本轮线索</summary>'+queue.map(q=>'<p>'+q.text+' → <b>'+forms[q.i]+'</b></p>').join('')+'</details></section>');
 }
 sheet.addEventListener('close',()=>{stop();stage=null});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 document.addEventListener('keydown',e=>{
  if(sheet.open&&stage==='playing'&&!e.repeat&&/^[1-4]$/.test(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();pick(Number(e.key)-1)}
 });
 return open;
})();

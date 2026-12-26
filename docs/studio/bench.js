'use strict';
const box=(t,h)=>'<div class="panel"><h3>'+t+'</h3>'+h+'</div>',hint=t=>'<p class="sub">'+t+'</p>',cap=t=>'<p class="caption">'+t+'</p>';
function intro(){
 const topics=studies.map((a,i)=>{
  const v=stepCount(session().runs['0-'+i]);
  return btn('<small>藿香正气'+a.sample+'　'+(v?v+'/4':i===6?'推荐 · 衔接谱效台':'')+'</small><h3>'+a.tag+' '+icon('arrow')+'</h3><p>'+a.goal+'</p>',
   ()=>{const k='0-'+i;session().runs[k]??={steps:[],live:{}};session().runs[k].ready=true;openRun(i);scrollTo(0,0)},'topic','style="--color:#246651"');
 });
 return '<section class="welcome"><div class="lead"><small>第 01 站　/　药效学评价</small><h2>今天想验证什么？</h2>'+
  hint(isStudy()?'任选一个研究方向。完成四步，收集「'+relics[0][1]+'」。':'任选一条完成本站，每步按首次提交计分。')+
  '</div><div class="topics">'+[topics.pop(),...topics].join('')+'</div></section>';
}
function art(type){
 const shape={
 flask:'<path d="M8 2h8m-7 0v8L3 20q-1 2 2 2h14q3 0 2-2l-6-10V2M9 5h6"/><path fill="var(--tint)" d="M6 15q3-2 6 0t6 0l3 5q1 2-2 2H5q-3 0-2-2Z"/>',
 pot:'<path d="M4 7h16l-1 13H5ZM2 7h20M6 6q6-7 12 0M4 10H1v4h3m16 0h3v-4h-3M7 20v2m10-2v2"/><path fill="var(--tint)" d="M5 13q3-2 7 0t7 0v7H5Z"/><rect x="10" y="9" width="4" height="6" fill="#fff"/>',
 filter:'<path d="M3 3h18l-7 9v3h-4v-3ZM7 17H5v5h14v-5h-2m-5 0v1"/><path fill="var(--tint)" d="M6 7h12l-4 5h-4ZM5 20h14v2H5Z"/>',
 bath:'<path d="M3 10h18v10H3ZM7 4h10M8 4v12h8V4M4 22h16M6 18h2m5 0h4"/><path fill="var(--tint)" d="M8 12h8v4H8z"/>',
 still:'<path d="M5 3h4v9a5 5 0 1 1-4 0ZM4 3h6M9 6l11 6v2m-2 1h4m-3 0v2l-2 5h6l-2-5v-2M11 5l7 4-2 3-7-4"/><path fill="var(--tint)" d="M2 17q2-2 5 0t5 0a5 5 0 0 1-10 0Z"/>',
 bottle:'<rect x="8" y="2" width="8" height="3"/><path d="M9 5v3q-4 2-4 4v8q0 2 2 2h10q2 0 2-2v-8q0-2-4-4V5Z"/><path fill="var(--tint)" d="M5 13h14v6H5Z"/><path d="M9 16h6"/>',
 capsule:'<g transform="rotate(40 12 12)"><rect x="7" y="2" width="10" height="20" rx="5"/><path fill="var(--tint)" d="M7 12h10v5a5 5 0 0 1-10 0Z"/><path d="M10 6v3"/></g>',
 pill:'<circle cx="7" cy="9" r="4" fill="var(--tint)"/><circle cx="16" cy="7" r="4"/><circle cx="13" cy="17" r="5" fill="var(--tint)"/>',
 vial:'<path d="M7 2h10M8 2v16a4 4 0 1 0 8 0V2Z"/><path fill="var(--tint)" d="M8 12q2-2 4 0t4 0v6a4 4 0 0 1-8 0Z"/><path d="M8 6h3M8 9h2m-2 5h3"/>',
 mouse:'<path d="M6 18C-1 20 0 10 3 12M5 17Q5 8 15 9l7 6Q19 19 9 19Z" fill="var(--tint)"/><circle cx="13" cy="9" r="3.5" fill="#fff2d8"/><circle cx="17" cy="13" r=".5"/><path d="M8 19v1m8-1v1"/>'
 };
 return '<svg class="art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shape[type]+'</svg>'
}
function bars(names,vs,marked=[]){
 return '<div class="bars">'+vs.map((x,i)=>'<div class="bar '+(marked.includes(i)?'marked':'')+'"><span>'+names[i]+'</span><i><u style="width:'+(x/Math.max(...vs)*100)+'%"></u></i><b>'+x+'</b></div>').join('')+'</div>'
}
function stats(p,exclude=-1){
 const data=batches.filter((r,i)=>i!==exclude),x=data.map(r=>r[p]),y=data.map(r=>r[33]),avg=a=>sum(a)/a.length;
 let X=avg(x),Y=avg(y),xy=sum(x.map((v,i)=>(v-X)*(y[i]-Y))),xx=sum(x.map(v=>(v-X)**2)),yy=sum(y.map(v=>(v-Y)**2));
 return {x,y,r:xy/Math.sqrt(xx*yy),m:xy/xx,k:Y-X*xy/xx}
}
const outlets=[
['初漉液与续漉浓缩液','温浸液与水煎液','半夏干姜煎液','合并浓缩液','芳香油乙醇液'],
['厚朴液、蒸馏液与锅内滤液','两路水提滤液','半夏干姜滤液','回收乙醇后的合并液','芳香部分与蒸馏液'],
['四味醇提浓缩液','含甘草的水提浓缩液','半夏精制液','合并稠膏','熔融混合物'],
['四味醇提清膏','合煎滤液','水相精制清膏','三膏混合物','待充填内容物']
];
const valves=[
[0,'渗漉罐','初漉液','续漉液',['暂存','浓缩后并入','移出本批'],[0,1],'初漉液单独暂存。续漉液浓缩后并回，才能保留两段提取物。'],
[0,'水蒸馏装置','蒸馏液','锅内水液',['水相精制','调配前暂存','移出本批'],[1,0],'蒸馏液留到调配时接回，锅内水液滤过后进入水相精制。'],
[2,'半夏醇沉罐','上清液','沉淀',['回收乙醇','移出主线','合并入稠膏'],[0,1],'半夏支路保留上清液并回收乙醇。沉淀移出主线。'],
[3,'甘草醇沉罐','上清液','沉淀',['送入囊壳','移出主线','浓缩成膏'],[2,1],'甘草支路取上清液浓缩成清膏。沉淀移出主线，囊壳单独准备。']
];
function sensitivity(p,id,t){
 let r=stats(p,id).r;
 return '<div class="probe">'+btn(S.drop?'恢复全部样品':'暂时移除第 '+(id+1)+' 批',()=>{S.drop=!S.drop;draw()},'muted')+'<b>'+(S.drop?'剩余 10 批 r = '+r.toFixed(3)+'　变化 '+(r-t.r>0?'+':'')+(r-t.r).toFixed(3):'敏感性分析')+'</b></div>'+cap(S.drop?'虚线表示去掉橙色样品后重新拟合的结果。切换批次观察 r 的变化。锁定时看全部 11 批。':'试试移除一个极端点，观察相关性是否稳定。')
}

let frame=0,ghost=null,moving=null;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const same=(a,d)=>a.length===d.length&&d.every(v=>a.includes(v));
const autoLog=t=>{if(!review()){(S.trail??=[]).push(t);S.trail=S.trail.slice(-16);save()}};
function stopMotion(){cancelAnimationFrame(frame);frame=0;document.body.classList.remove('busy');if(ghost)ghost.remove();ghost=moving=null}
function run(label,end,duration=1550){
 if(review()||frame)return;
 duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(duration,950);
 const meter=document.querySelector('.cycle');meter.hidden=false;
 const start=performance.now();document.body.classList.add('busy');
 function step(t){const x=Math.min(1,(t-start)/duration);meter.style.setProperty('--percent',(x*100)+'%');meter.textContent=label+'　'+Math.round(x*100)+'%';
 document.querySelector('.sim')?.style.setProperty('--run',x);
 if(x<1)frame=requestAnimationFrame(step);else{stopMotion();meter.hidden=true;end()}}
 frame=requestAnimationFrame(step)
}
function commit(label,available,fn){return review()?'':btn(label+icon('arrow',17),fn,'primary submit',available?'':'disabled')}
function sim(title,goal,body,tools,actionBtn,help='',source=''){
 const study=isStudy(),done=review(),score=db.credit[c+'.'+j],feedback=done?S.explain:S.wrong;
 const [cue,reason]=study?(c<2?benchGuide():stationGuide()):[];
 const next=followingStep(),end=next===chapters[c][4].length;
 const goOn=btn((end?(study?'查看成果':'查看记录'):'继续 · '+chapters[c][5][next])+icon('arrow',17),nextStep,'primary submit');
 const prompt=study?btn(icon('info',17)+'看原理',()=>modal('秦老师 · '+chapters[c][5][j],()=>'<p>'+esc(reason)+'</p>'+(help?'<p class="sub">'+help+'</p>':'')+mbtn('回到实验台',()=>sheet.close(),'primary')),'muted'):
   (help?btn(icon('info',17)+'秦老师',()=>modal('秦老师的提示',()=>'<p>'+help+'</p>'),'muted'):'')+
   '<b class="marks">'+(score??'–')+' / '+chapters[c][4][j]+' 分</b>';
 const status=study?(done?'完成':'再试试'):(S.practice?(done?'练习完成，原得分':'请调整，原得分'):(done?'已记录':'需调整'))+' · '+score+' 分';
 const notice=feedback?'<div role="status" class="feedback '+(done?'good':'bad')+'"><b>'+status+'</b><span>'+esc(feedback)+'</span></div>':
  study?'<div class="guide-cue" role="status"><img alt="秦老师" src="../assets/teacher-qin.png"><span>'+esc(cue)+'</span></div>':
   '<div class="footnote">'+(source||'可反复试调。首次验收计分。')+'</div>';
 return '<article class="sim '+(done?'complete':S.wrong?'fault':'')+'"><div class="simtop"><div><small>'+runLabel(c,b)+'　/　'+num(j)+' · '+chapters[c][5][j]+'</small><h2>'+title+'</h2></div><div class="goal">'+goal+'</div><div class="simtools">'+prompt+'</div></div>'+
  '<section class="surface">'+body+'</section><section class="toolbar">'+tools+'</section><div class="bottomline"><div class="cycle" hidden></div>'+
  notice+(study&&done?btn(icon('redo',16)+'重练',retryStep,'muted retry-step'):'')+(done?goOn:actionBtn)+'</div></article>'
}
function sourceObj(id,label,cl=''){
 return btn(label,()=>update({held:S.held===id?null:id}),'object '+cl+(S.held===id?' picked':''),'data-from="'+id+'" aria-pressed="'+(S.held===id)+'" '+(review()?'disabled':''))
}
let sinks={};
function sink(id,label,fn,cl=''){
 sinks[id]=fn;
 return btn(label,()=>{if(!review())fn(S.held)},'sink '+cl,'data-to="'+id+'" '+(review()?'disabled':''))
}
function transfer(list,i,source){
 if(source==null){list[i]=null}else{
 let prev=list.indexOf(source);if(prev>=0)list[prev]=null;
 list[i]=source
 }
 return list
}
function rack(key,i,content,cl=''){
 return sink(key+i,content,id=>{let slots=transfer((S[key]||[]).slice(),i,id);update({[key]:slots,held:null})},cl)
}
app.addEventListener('pointerdown',e=>{
 const n=e.target.closest('[data-from]');if(!n||review()||e.button!==0||frame)return;
 moving={x:e.clientX,y:e.clientY,n,id:+n.dataset.from};n.setPointerCapture(e.pointerId)
});
app.addEventListener('pointermove',e=>{
 if(!moving)return;
 if(!ghost&&Math.hypot(moving.x-e.clientX,moving.y-e.clientY)<7)return;
 if(!ghost){ghost=moving.n.cloneNode(true);ghost.classList.add('flying');ghost.style.width=moving.n.offsetWidth+'px';document.body.append(ghost)}
 ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
 document.querySelectorAll('.aim').forEach(n=>n.classList.remove('aim'));
 document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-to],[data-bin]')?.classList.add('aim')
});
app.addEventListener('pointercancel',()=>{if(moving)stopMotion()});
app.addEventListener('pointerup',e=>{
 if(!moving)return;
 let id=moving.id;moving=null;if(!ghost)return;
 ghost.remove();ghost=null;
 let el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-to],[data-bin]');
 if(el)sinks[el.dataset.to||el.dataset.bin](id);else update({held:id});
});
function dial(key,title,min,max,step,initial,unit='',onChange){
 const val=S[key]??initial;
 const id='dial'+key;
 handles.push(()=>{
  const input=document.getElementById(id);
  if(!input)return;
  input.oninput=()=>{S[key]=+input.value;input.parentElement.querySelector('output').textContent=input.value+' '+unit;onChange?.(+input.value);save()};
  input.onchange=()=>{if(S.wrong){delete S.wrong;draw()}};
 });
 function adjust(up){
  const input=document.getElementById(id);
  if(up)input.stepUp();else input.stepDown();
  input.oninput();input.onchange();
 }
 const nudge=up=>review()||c===2?'':btn(up?'＋':'−',()=>adjust(up),'nudge','aria-label="'+(up?'增加':'减小')+title+'"');
 return '<div class="dial"><label for="'+id+'">'+title+'</label><span class="fine-dial">'+nudge(false)+'<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" '+(review()?'disabled':'')+'>'+nudge(true)+'<output for="'+id+'">'+val+' '+unit+'</output></span></div>'
}
function tube(i,t,level=62){
 const hue=['#f2b642','#47a991','#ed9363','#8e89be','#64a2cc','#94ab5a'][i%6];
 return '<span class="tube" style="--liquid:'+hue+';--fill:'+level+'%"><i></i><b>'+num(i)+'</b></span><span>'+t+'</span>'
}
function screen(label,html){return '<div class="machine"><div class="nameplate"><i></i>'+label+'<span>●　HX / '+num(c)+'</span></div><div class="monitor">'+html+'</div><div class="vents"></div></div>'}
function tray(title,html){return '<div class="tray"><h3>'+title+'</h3><div class="rack">'+html+'</div></div>'}
function files(a){return range(a.length,i=>sourceObj(i,'<span class="filetab">'+num(i)+'</span>'+a[i],'filecard'))}
// These stations have a fixed slot order. A tap loads the next free slot;
// dragging still lets the learner choose either destination.
function benchItem(key,id,label,cl,count=1){
 const slots=S[key]||[],active=slots.includes(id);
 const place=()=>{
  const next=slots[0]==null?0:count-1;
  const pos=active?slots.indexOf(id):next;
  const target=key==='slot'?'scanner':key+pos;
  const origin=document.querySelector('[data-from="'+id+'"]')?.getBoundingClientRect();
  sinks[target](active?null:id);
  const socket=document.querySelector('[data-to="'+target+'"]');
  socket?.classList.add('bench-load');
  if(active||!origin||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const tube=socket?.querySelector('.tube,.specimen,strong');
  if(!tube)return;
  const dest=tube.getBoundingClientRect();
  const dx=origin.x+origin.width/2-dest.x-dest.width/2;
  const dy=origin.y+origin.height/2-dest.y-dest.height/2;
  tube.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.8)',opacity:.45},
   {transform:'translate(0,-5px)',offset:.8},{transform:'none'}],{duration:300,easing:'ease-out'});
 };
 return btn(label,place,'object '+cl+(active?' in-slot':''),'data-from="'+id+'" aria-pressed="'+active+'" '+(review()?'disabled':''));
}
const benchLayers=['水层','醋酸乙酯层','正丁醇层','石油醚层'];
function benchGuide(){
 if(c===0){
  const a=studies[b],v=S.pair||[],wanted=a.test.map(i=>a.groups[i]);
  if(j===0)return [S.slot?.[0]===0?'读取样本架，核对可用样品。':'点选「'+a.model+'」调入档案。','研究对象和取材背景决定了结果能回答哪些问题。'];
  if(j===1){
   const wrong=v.find(i=>i!=null&&!a.test.includes(i));
   const next=a.test.every((x,i)=>x===v[i])?'两支已就位，锁定比较组。':
    same(v,a.test)?'点「交换位置」调换参照与观察。':
    wrong!=null?'点「'+a.groups[wrong]+'」取出，再补上需要的样品。':
    v.includes(a.test[0])?'再点「'+wanted[1]+'」作观察。':
    '点「'+wanted[0]+'」作参照，选「'+wanted[1]+'」作观察。';
   return [next,'参照位给出比较基准，观察位放要研究的样本。'];
  }
  if(j===2){
   const ids=b===1?[0]:[0,1];
   const wrong=S.channel?.find(i=>i!=null&&!ids.includes(i));
   return [same(S.channel||[],ids)?'通道就绪，启动采集。':
    (wrong!=null?'点「'+a.indices[wrong]+'」取出。':'')+'点选 '+ids.map(i=>a.indices[i]).join('、')+'，接入采集器。','两组需使用同样的检测指标，才便于解读差异。'];
  }
  return [readingTasks(a).every(t=>t.saved)?'必需读数已集齐，可以归档。':'每次记录后会自动切换到下一项。点记录单上的项目可重新对照。',a.note];
 }
 if(j===0)return [(S.seen||[]).length<32?'点「全峰扫描」，在排序中找到正相关最强的峰。':S.peak===26?'可试着暂时移除一个点，再锁定峰 26。':'点排序最前面的峰 26，检查散点分布。','r 越接近 1，正线性相关越强。相关性只能帮助筛选候选峰，不能证明因果。'];
 if(j===1)return [S.refV?.[0]==null?'点对照品进样，试试和厚朴酚。':'将漂移校正调到 −12 格，换瓶对比哪条橙线与峰 26 对齐。','校正的是所有对照品共有的横轴偏移。不能为每一瓶单独调整到目标位置。'];
 return [(S.marked||[]).filter(Boolean).length<4?'点绿色外圈边缘定位，再记录。仪器会自动切到下一张。':S.saved?.[0]===3?'最大读数已就位，可以移交。':'点最大读数，送到留样架。','四张示意图使用相同比例。格数只用于练习比较，不能当作文献中的真实直径。'];
}
function readingTasks(a){
 function task(plot,ref){
  const id=plot+'-'+(typeof a.plots[plot][1][0]==='number'?ref:'x');
  return {plot,ref,id,saved:S.reads?.find(r=>r.id===id)};
 }
 const tasks=a.plots.map((_,i)=>task(i,a.test[0]));
 if(b===0)tasks.push(task(0,0));
 return tasks;
}
function animal(){
 const a=studies[b],n=b===1?1:2;
 if(j===0){
 const m=[a.model,...a.other],id=S.slot?.[0],order=[1,2,0].map(i=>(i+b)%3);
 const status=id==null?'等待扫描':m[id];
 let scan=sink('scanner','<div class="scanner">'+(id==null?'<div class="empty">放入档案</div>':'<div class="specimen">'+art(b===6?'vial':'mouse')+'<strong>'+status+'</strong></div>')+'<i></i></div>',k=>update({slot:[k??null],held:null}),'scandrop');
 let t=b===0?'<div class="axis"><b>成模日</b><span>模型组取材</span><b>第七天</b><span>其余四组取材</span></div>':'<strong>'+a.model+'　·　档案已装入</strong>';
 return sim('调取研究样本',a.goal,'<div class="dual">'+screen('样本档案扫描台',scan)+tray('待查档案 · 点选或拖入扫描台',order.map(i=>benchItem('slot',i,'<span class="filetab">HX-'+num(i)+'</span>'+m[i],'filecard')).join(''))+'</div>',(id===0?t:'<strong>'+status+'</strong>　'+(id==null?'点选档案，即可装入扫描台。':'核对样本背景与研究对象。')),commit('读取样本架',id!=null,()=>run('读取研究档案',()=>check(id===0,status,a.why,a.why))),a.why,'模拟调取研究档案 · 全程使用历史样本记录。')
 }
 if(j===1){
 const g=a.groups,v=S.pair||[],ready=v[0]!=null&&v[1]!=null;
 const slot=range(2,i=>rack('pair',i,'<small>'+(i?'观察位':'参照位')+'</small>'+(v[i]!=null?tube(v[i],g[v[i]]):'<span class="empty">＋</span>'),'well '+(v[i]!=null?'installed':i===(v[0]==null?0:1)?'bench-next':'')));
 const objs=g.map((name,i)=>benchItem('pair',i,tube(i,name)+(b===6?'<b>'+batches[i][33]+' mm</b>':''),'tubeobj',2)).join('');
 const note=ready?g[v[0]]+'　↔　'+g[v[1]]:'点选样品，依次装入参照位、观察位。';
 const swap=ready&&!review()?btn('交换位置',()=>update({pair:[v[1],v[0]],held:null}),'muted'):'';
 return sim('装载一对样本',b===6?'把平均值最低和最高的两批分别放进参照位、观察位。':a.pair,
  '<div class="dual bench-samples">'+tray('样本架　·　'+(b===6?'抑菌圈均值':a.model),objs)+screen('双通道样本仓','<div class="wellrow">'+slot+'</div>')+'</div>',note+swap,commit('锁定比较组',ready,()=>check(a.test.every((x,i)=>x===v[i]),note,a.reason,same(v,a.test)?'两组位置相反。把基线放在参照位，待观察样本放在观察位。':a.reason)),a.reason,'也可以拖到指定位置。点已装样品可取出。')
 }
 if(j===2){
 const slots=S.channel||[],ready=Array.from({length:n},(_,i)=>slots[i]).every(x=>x!=null);
 let wells=range(n,i=>rack('channel',i,'<small>通道 '+(i+1)+'</small><strong>'+(a.indices[slots[i]]||'＋ 插入模块')+'</strong>','port '+(slots[i]!=null?'installed':i===(slots[0]==null?0:1)?'bench-next':'')));
 return sim('搭建检测通道',a.ask,'<div class="dual">'+screen('数据采集器','<div class="wellrow">'+a.test.map((x,i)=>'<div class="loaded">'+tube(x,a.groups[x])+'</div>').join('')+'<div class="plugs">'+wells+'</div>')+tray('可用模块 · 点选或拖入通道',order(a.indices).map(i=>benchItem('channel',i,'<span class="chipface">◍　0'+(i+1)+'</span>'+a.indices[i],'microchip',n)).join(''))+'</div>',(ready?'已装入　'+slots.map(i=>a.indices[i]).join('　＋　'):'两组样本共用相同的检测通道。'),commit('启动采集',ready,()=>run('读取已发表的观测结果',()=>check(same(slots,n===1?[0]:[0,1]),slots.map(i=>a.indices[i]).join('、'),a.why2,a.why2))),a.why2,'模拟读取文献数据，通道用于指定观察指标。')
 }
 const plot=S.plot||0,[name,v]=a.plots[plot],numeric=typeof v[0]==='number',idx=S.ref??a.test[0],target=a.test[1];
 if(numeric)handles.push(()=>document.querySelector('#bench-reference').onchange=e=>update({ref:+e.target.value}));
 const reads=S.reads||[],tasks=readingTasks(a),remaining=tasks.filter(t=>!t.saved);
 const readId=plot+'-'+(numeric?idx:'x');
 const val=numeric?a.groups[target]+' '+v[target]+'　/　'+a.groups[idx]+' '+v[idx]:v.join('　');
 const chart=numeric?bars(a.groups,v,[target,idx]):'<div class="signals">'+v.map(t=>'<b>'+t+'</b>').join('')+'</div>';
 const panels=tasks.map(t=>{
  const active=t.id===readId, label=a.plots[t.plot][0];
  const desc=t.saved?esc(t.saved.t):label+(numeric?' · 参照 '+a.groups[t.ref]:'');
  return btn('<b>'+(t.saved?'✓':active?'▶':'○')+'</b>'+desc,()=>update({ref:t.ref,plot:t.plot}),
    'bench-ticket'+(active?' current':'')+(t.saved?' stamped':''),review()?'disabled':'');
 }).join('');
 const extras=reads.filter(r=>!tasks.some(t=>r.id===t.id));
 const log='<div class="paper bench-log"><small>对照记录　'+(tasks.length-remaining.length)+' / '+tasks.length+'</small>'+panels+
  (extras.length?'<details><summary>探索记录 · '+extras.length+'</summary>'+extras.map(r=>'<p>'+esc(r.t)+'</p>').join('')+'</details>':'')+cap(a.note)+'</div>';
 const recordCurrent=()=>{
  const next=remaining.find(t=>t.id!==readId);
  update({reads:[...reads,{id:readId,t:name+'　'+val}],plot:next?.plot??plot,ref:next?.ref??idx});
 };
 const recorded=reads.some(d=>d.id===readId);
 const recordButton=review()?'':btn(recorded?'✓ 已记录':remaining.length>1?'记录并切换':'记录当前读数',recordCurrent,'active',recorded?'disabled':'');
 const reading=numeric?'观察 − 参照　'+(+(v[target]-v[idx]).toFixed(4)):a.groups[target]+' 对比 '+a.groups[idx];
 return sim('建立对照记录',b===0?'记录两项同期对照，再比较第 0 天模型组。':'逐项记录两组的结果。点记录单可切换指标。',
  '<div class="dual">'+screen('信号读出 · '+name,chart+'<div class="led">'+reading+'</div>')+log+'</div>',
  (numeric?'<span>观察　'+a.groups[target]+'</span><label>参照　<select id="bench-reference" '+(review()?'disabled':'')+'>'+
   a.groups.map((t,i)=>i===target?'':'<option value="'+i+'" '+(i===idx?'selected':'')+'>'+t+'</option>').join('')+'</select></label>':'')+recordButton,
  commit('归档数据',!remaining.length,()=>check(true,reads.map(r=>r.t).join(' / '),a.end,'')),a.reason,'仅记录论文中的方向或组均值。自由探索不会覆盖已保存的读数。')
}

function spectrum(){
 if(!j){
 let p=S.peak||13,id=S.batch??0,t=stats(p),max=Math.max(...t.x)*1.08,min=Math.min(...t.x)*.85,X=v=>58+450*(v-min)/(max-min),Y=v=>205-(v-8.7)*43;
 let partial=stats(p,id);let overlay=S.drop?'<path stroke="#13765e" stroke-dasharray="5 4" stroke-width="2" d="M58 '+Y(partial.m*min+partial.k)+'L508 '+Y(partial.m*max+partial.k)+'"/>':'';
 let graph='<svg class="scatter" viewBox="0 0 550 252" role="img" aria-label="横轴峰面积，纵轴抑菌圈均值"><text x="8" y="15">抑菌圈 / mm</text>'+[9,10,11,12].map(v=>'<path stroke="#c2d4ca" stroke-dasharray="5" d="M55 '+Y(v)+'h460"/><text x="24" y="'+(Y(v)+5)+'">'+v+'</text>').join('')+'<path stroke="currentColor" fill="none" d="M55 25v181h464"/><path stroke="#bc6a35" stroke-width="2" d="M58 '+Y(t.m*min+t.k)+'L508 '+Y(t.m*max+t.k)+'"/>'+overlay+t.x.map((v,i)=>'<circle data-dot="'+i+'" fill="'+(i===id?'#e06a30':'#187260')+'" stroke="white" stroke-width="1.6" cx="'+X(v)+'" cy="'+Y(t.y[i])+'" r="'+(i===id?9:6)+'"><title>批次 '+(i+1)+'，'+v+' / '+t.y[i]+'</title></circle>').join('')+'<text x="55" y="227">'+min.toFixed(1)+'</text><text x="472" y="227">'+max.toFixed(1)+'</text><text x="259" y="240">峰面积</text></svg>';
 handles.push(()=>document.querySelectorAll('[data-dot]').forEach(el=>el.onclick=()=>{S.batch=+el.dataset.dot;draw()}));
 function peak(i){if(review())return;S.peak=i;S.seen=[...new Set([13,...(S.seen||[]),i])];delete S.wrong;draw()}
 let graphbody='<div class="instrument"><div class="read"><b>峰 '+p+'　·　11 批</b><strong>Pearson r = '+t.r.toFixed(3)+'</strong></div>'+graph+'<div class="read">'+btn('‹',()=>{S.batch=(id+10)%11;draw()},'muted','aria-label="上一批"')+'<b>第 '+(id+1)+' 批　'+t.x[id]+' / '+t.y[id].toFixed(2)+' mm</b>'+btn('›',()=>{S.batch=(id+1)%11;draw()},'muted','aria-label="下一批"')+'</div>'+sensitivity(p,id,t)+'</div><div class="peaks">'+Array.from({length:32},(_,k)=>{let i=k+1;return btn('<span>'+i+'</span><i style="height:'+Math.max(3,batches[id][i]/Math.max(...batches[id].slice(1,33))*64)+'px"></i>',()=>peak(i),p===i?'selected':'','aria-label="峰 '+i+'" '+(review()?'disabled':''))}).join('')+'</div>'+cap('点峰号切换散点图，点散点查看该批峰面积。柱高代表面积。');
 let seen=S.seen||[13];

 return sim('追踪活性相关峰','切换峰号，观察 11 批峰面积与抑菌圈直径的关系。尝试留出一批，再锁定全样本正相关最强的峰。',screen('HPLC / 指纹分析',graphbody),'<b>已查看 '+seen.length+' / 32</b>　'+(review()||seen.length===32?'':btn('全峰扫描',()=>run('计算 32 峰',()=>update({seen:Array.from({length:32},(_,i)=>i+1)})),'muted'))+'<div class="chips">按 r 降序　'+seen.slice().sort((x,y)=>stats(y).r-stats(x).r).slice(0,4).map(k=>btn('峰 '+k+'　'+stats(k).r.toFixed(3),()=>peak(k),k===p?'active':'',review()?'disabled':'')).join('')+'</div>',commit('锁定峰 '+p,seen.length>=3,()=>check(p===26,'峰 '+p+'，r = '+t.r.toFixed(3),'峰 26 的 r 约为 '+t.r.toFixed(3)+'。先核对身份，再寻找独立活性证据。','峰面积最大与相关最强是两个排序。扫描全部峰后复核正相关系数。')),'至少查看三个峰。可点散点切换批次，观察单个点对拟合的影响。','查看至少 3 个峰后可锁定。依据张洪坤等表 3、3.1.4 重算。')
 }
 if(j===1){
 const names=['橙皮苷','厚朴酚','和厚朴酚'],k=S.refV?.[0],centers=[105,380,263],dx=S.shift??0;
 const offset=val=>k==null?'等待进样':Math.abs(centers[k]+12+val-263)<=1?'峰顶已对齐':'距目标峰 '+Math.abs(centers[k]+12+val-263)+' 格';
 const redraw=val=>{document.querySelector('.bench-offset').textContent=offset(val);const line=document.querySelector('#overlay');if(line)line.setAttribute('transform','translate('+val+' 0)')};
 let graph='<svg viewBox="0 0 500 180" class="plot"><path d="M0 160H500 M263 10V160" stroke="#85bbab" stroke-dasharray="4"/><text x="236" y="14">峰 26</text>'+curve([[100,43,7],[171,20,9],[263,130,7],[380,70,8],[449,25,5]],'#126e66')+'<g id="overlay" transform="translate('+dx+' 0)">'+(k!=null?curve([[centers[k]+12,109,7]],'#d16a36'):'')+'</g></svg>';
 let v=tray('对照品架',names.map((n,i)=>benchItem('refV',i,tube(i,n),'tubeobj')).join(''));
 return sim('校准并叠合对照品','点对照瓶进样。橙线整体右移了 12 格，校正后找出与峰 26 重合的对照品。','<div class="dual">'+screen('色谱叠合 · 绿色为样品',graph+dial('shift','漂移校正',-20,20,1,0,'格',redraw))+'<div>'+v+rack('refV',0,'进样口　'+(names[k]||'＋ 放入对照品'),'loadsocket')+'</div></div>','<b>对照品　'+(names[k]||'—')+'</b><span class="bench-offset">'+offset(dx)+'</span>',commit('标定峰位',k!=null,()=>check(k===2&&Math.abs((S.shift??0)+12)<=1,names[k]+'，校正 '+(S.shift??0)+' 格','原研究将峰 26 归属为和厚朴酚，位置重合提供身份线索，仍须留意共洗脱。',k!==2?'校正后比较峰顶。换瓶时保留同一漂移校正值。':'橙线仍有漂移。向左校正，直到两峰峰顶对齐。')),'向左移动用负值。比较多个对照品，每次都要使用相同校正量。','峰位与漂移为教学模拟，峰归属据原文图 2。')
 }
 const layers=benchLayers,radii=[58,29,18,78],marked=S.marked||[],focus=S.focus??0;
 const fit=v=>Math.abs(v-radii[focus])<=4;
 function measure(v){
  const lens=document.querySelector('.lens');
  lens.style.width=v+'%';
  lens.classList.toggle('aligned',fit(v));
  document.querySelector('.bench-fit').textContent=fit(v)?'已贴合':v>radii[focus]?'缩小测量环':'放大测量环';
 }
 const d=dial('lens','测量环直径',12,100,1,35,'格',measure);
 handles.push(()=>{
  const dish=document.querySelector('.petri');
  measure(S.lens??35);
  if(review())return;
  dish.onclick=e=>{
   const rect=dish.getBoundingClientRect();
   const distance=Math.hypot(e.clientX-rect.x-rect.width/2,e.clientY-rect.y-rect.height/2);
   const value=Math.round(200*distance/dish.clientWidth);
   const input=document.getElementById('diallens');
   input.value=fit(value)?radii[focus]:value;
   input.oninput();input.onchange();
  };
 });
 function readImage(){
  const value=S.lens??35;
  if(!fit(value))return toast('让虚线贴住绿色外圈再读数。');
  const saved=marked.slice();saved[focus]=value;
  const next=layers.findIndex((_,i)=>!saved[i]);
  update({marked:saved,focus:next===-1?focus:next});
 }
 const image='<div class="petri"><div class="zone" style="width:'+radii[focus]+'%"></div><div class="lens"></div></div>'+
  '<strong class="bench-fit" aria-live="polite"></strong>'+d;
 const log='<div class="paper bench-measure"><small>读图进度　'+marked.filter(Boolean).length+' / 4</small>'+layers.map((n,i)=>
  '<div class="labelrow">'+btn(n,()=>update({focus:i,lens:marked[i]??35}),focus===i?'active':'muted',review()?'disabled':'')+
  '<i style="--width:'+(marked[i]||0)+'%"></i>'+(marked[i]?benchItem('saved',i,marked[i]+' 格','measured'):'待测')+'</div>').join('')+
  rack('saved',0,'留样架　'+(layers[S.saved?.[0]]||'＋'),'loadsocket')+'</div>';
 return sim('测量部位图像','点绿色外圈边缘或滑动调节，贴合后读数。点最大读数留样。',
  '<div class="dual">'+screen('图像判读 · '+layers[focus],image)+log+'</div>',
  review()?'':btn('读数 · '+layers[focus],readImage,'active'),
  commit('移交留样',marked.filter(Boolean).length===4&&S.saved?.[0]!=null,()=>check(S.saved[0]===3,layers[S.saved[0]]+'，教学刻度 '+marked.join('/'),'李焕丹等研究中，石油醚层对金黄色葡萄球菌的抑菌圈最大，水层也有活性。这是该条件下的有效部位之一。','比较四张图的环径记录，保留最大的一份。')),
  '虚线变亮时即可记录。点层名可重测，点格数或拖到留样架可留样。','定性重绘 · 格数为虚拟刻度，非论文实测直径。材料改为藿香正气水提取部位。')
}
function curve(peaks,color){
 let points=range(501,i=>i+','+(160-sum(peaks.map(([x,h,w])=>h*Math.exp(-((i-x)**2)/(2*w*w))))).toFixed(2)+' ');
 return '<polyline fill="none" stroke="'+color+'" stroke-width="2.5" points="'+points+'"/>'
}
const recipes=[
 [['浸渍时长',6,36,1,12,'h',24,24],['温浸温度',40,100,1,60,'℃',80,80],['干姜量',5,18,.1,10,'g',13.5,13.5],null,null,['乙醇量',20,65,1,30,'%',40,50]],
 [['回流时间',15,120,5,30,'min',60,60],['温浸温度',40,100,1,60,'℃',80,80],['干姜量',5,18,.1,10,'g',6.8,6.8],['清膏相对密度（50 ℃）',1,1.4,.01,1.05,'',1.1,1.2],null,['调配 pH',4,8,.1,5,'',5.8,6.2]],
 [['乙醇浓度',40,90,1,60,'%',70,70],['浓缩相对密度（75±1 ℃）',1,1.4,.01,1.2,'',1.05,1.15],['醇沉含醇量',30,80,1,45,'%',60,65],['稠膏相对密度（75±1 ℃）',1,1.5,.01,1.2,'',1.30,1.35],['基质温度',40,105,1,55,'℃',65,85],null],
 [['乙醇提取次数',1,4,1,1,'次',2,2],['水煎次数',1,4,1,1,'次',2,2],['干姜量',5,18,.1,10,'g',16.5,16.5],null,null,null]
];
function order(a){return a.map((_,i)=>i).sort((x,y)=>Math.sin(19*x+5*c+b*7+j*31+2)-Math.sin(19*y+5*c+b*7+j*31+2))}

'use strict';
const box=(t,h)=>'<div class="panel"><h3>'+t+'</h3>'+h+'</div>',hint=t=>'<p class="sub">'+t+'</p>',cap=t=>'<p class="caption">'+t+'</p>';
function intro(){
 const isA=c===0;
 return '<section class="welcome"><div class="lead"><small>第 '+num(c)+' 站　/　'+chapters[c][0]+'</small><h2>'+(isA?'今天想验证什么？':'接一张制备工单')+'</h2><p>'+(isA?'秦老师在白板上写下“解表化湿，理气和中”。选一个可以测量的研究问题，用相应的样品、对照和指标回答它。':'将物料送入设备，接好接收瓶，按工单控制运行条件。前几路提取物会留在台面，稍后一起调配。')+'</p>'+hint('任选一条完成本站，其他路线可自由练习。每步按首次提交计分。')+'</div><div class="topics">'+(isA?studies:orders).map((a,i)=>{let v=db.runs[c+'-'+i]?.steps.length;return btn('<small>'+(isA?('藿香正气'+a.sample):'工单 '+num(i))+'　'+(v?v+'/'+chapters[c][4].length:'')+'</small><h3>'+(isA?a.tag:forms[i])+' '+icon('arrow')+'</h3><p>'+(isA?a.goal:a)+'</p>',()=>{let k=c+'-'+i;db.runs[k]??={steps:[],live:{}};db.runs[k].ready=true;openRun(i);scrollTo(0,0)},'topic','style="--color:'+(isA?'#246651':colors[i])+'"')}).join('')+'</div></section>'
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
 return '<div class="probe">'+btn(S.drop?'恢复全部样品':'暂时移除第 '+(id+1)+' 批',()=>{S.drop=!S.drop;draw()},'muted')+'<b>'+(S.drop?'剩余 10 批 r = '+r.toFixed(3)+'　变化 '+(r-t.r>0?'+':'')+(r-t.r).toFixed(3):'敏感性分析')+'</b></div>'+cap(S.drop?'虚线表示去掉橙色样品后重新拟合的结果。切换批次观察 r 的变化。判分始终采用全部 11 批。':'试试移除一个极端点，观察相关性是否稳定。')
}

let frame=0,ghost=null,moving=null;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const same=(a,d)=>a.length===d.length&&d.every(v=>a.includes(v));
const autoLog=t=>{if(!review()){(S.trail??=[]).push(t);S.trail=S.trail.slice(-16);save()}};
function stopMotion(){fluidStop();cancelAnimationFrame(frame);frame=0;document.body.classList.remove('busy');if(ghost)ghost.remove();ghost=moving=null}
function run(label,end,duration=1550){
 if(review()||frame)return;
 const meter=document.querySelector('.cycle');meter.hidden=false;
 const start=performance.now();document.body.classList.add('busy');
 function step(t){const x=Math.min(1,(t-start)/duration);meter.style.setProperty('--percent',(x*100)+'%');meter.textContent=label+'　'+Math.round(x*100)+'%';
 document.querySelector('.sim')?.style.setProperty('--run',x);
 if(x<1)frame=requestAnimationFrame(step);else{stopMotion();meter.hidden=true;end()}}
 frame=requestAnimationFrame(step)
}
function commit(label,available,fn){return review()?'':btn(label+icon('arrow',17),fn,'primary submit',available?'':'disabled')}
function sim(title,goal,body,tools,actionBtn,help='',source=''){
 let done=review(),score=db.credit[c+'.'+j],feedback=done?S.explain:S.wrong;
 const goOn=btn(j+1===chapters[c][4].length?'查看记录':'继续操作',nextStep,'primary submit');
 return '<article class="sim '+(done?'complete':S.wrong?'fault':'')+'"><div class="simtop"><div><small>'+runLabel(c,b)+'　/　'+num(j)+' · '+chapters[c][5][j]+'</small><h2>'+title+'</h2></div><div class="goal">'+goal+'</div><div class="simtools">'+(help?btn(icon('info',17)+'秦老师',()=>modal('秦老师的提示',()=>'<p>'+help+'</p>'),'muted'):'')+'<b class="marks">'+(score??'–')+' / '+chapters[c][4][j]+' 分</b></div></div><section class="surface">'+body+'</section><section class="toolbar">'+tools+'</section><div class="bottomline"><div class="cycle" hidden></div>'+(feedback?'<div role="status" class="feedback '+(done?'good':'bad')+'"><b>'+(S.practice?(done?'练习完成，原得分':'请调整，原得分'):(done?'已记录':'需调整'))+' · '+score+' 分</b><span>'+feedback+'</span></div>':'<div class="footnote">'+(source||'拖动或依次点选物件和目标位。可以反复调整，首次验收计分。')+'</div>')+(done?goOn:actionBtn)+'</div></article>'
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
 let val=S[key]??initial;
 handles.push(()=>{
 const input=document.getElementById('dial'+key);
 if(!input)return;
 input.oninput=()=>{S[key]=+input.value;input.nextElementSibling.textContent=input.value+' '+unit;onChange?.(+input.value);save()};
 input.onchange=()=>{if(S.wrong){delete S.wrong;draw()}};
 });
 return '<label class="dial">'+title+'<input id="dial'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" '+(review()?'disabled':'')+'><output>'+val+' '+unit+'</output></label>'
}
function tube(i,t,level=62){
 const hue=['#f2b642','#47a991','#ed9363','#8e89be','#64a2cc','#94ab5a'][i%6];
 return '<span class="tube" style="--liquid:'+hue+';--fill:'+level+'%"><i></i><b>'+num(i)+'</b></span><span>'+t+'</span>'
}
function screen(label,html){return '<div class="machine"><div class="nameplate"><i></i>'+label+'<span>●　HX / '+num(c)+'</span></div><div class="monitor">'+html+'</div><div class="vents"></div></div>'}
function tray(title,html){return '<div class="tray"><h3>'+title+'</h3><div class="rack">'+html+'</div></div>'}
function files(a){return range(a.length,i=>sourceObj(i,'<span class="filetab">'+num(i)+'</span>'+a[i],'filecard'))}
function animal(){
 const a=studies[b],n=b===1?1:2;
 if(j===0){
 const m=[a.model,...a.other],id=S.slot?.[0],order=[1,2,0].map(i=>(i+b)%3);
 const status=id==null?'等待扫描':m[id];
 let scan=sink('scanner','<div class="scanner">'+(id==null?'<div class="empty">放入档案</div>':'<div class="specimen">'+art(b===6?'vial':'mouse')+'<strong>'+status+'</strong></div>')+'<i></i></div>',k=>update({slot:[k??null],held:null}),'scandrop');
 let t=b===0?'<div class="axis"><b>成模日</b><span>模型组取材</span><b>第七天</b><span>其余四组取材</span></div>':'<p>'+a.goal+'</p>';
 return sim('调取研究样本',a.goal,'<div class="dual">'+screen('样本档案扫描台',scan)+tray('待查档案 · 拖至扫描台',order.map(i=>sourceObj(i,'<span class="filetab">HX-'+num(i)+'</span>'+m[i],'filecard')).join(''))+'</div>',(id===0?t:'<strong>'+status+'</strong>　'+(id==null?'取一份档案放上扫描台。':'核对样本背景与研究对象。')),commit('读取样本架',id!=null,()=>run('读取研究档案',()=>check(id===0,status,a.why,a.why))),a.why,'模拟调取研究档案 · 全程使用历史样本记录。')
 }
 if(j===1){
 const g=a.groups,v=S.pair||[];
 const slot=range(2,i=>rack('pair',i,'<small>'+(i?'观察位':'参照位')+'</small>'+(v[i]!=null?tube(v[i],g[v[i]]):'<span class="empty">＋</span>'),'well'));
 const objs=g.map((name,i)=>sourceObj(i,tube(i,name),'tubeobj '+(v.includes(i)?'used':''))).join('');
 let note=v.every(x=>x!=null)&&v.length===2?g[v[0]]+'　↔　'+g[v[1]]:'将两支代表样本放进对应的槽位。点击已放入的样本即可取出。';
 return sim('装载一对样本',b===6?'把平均值最低和最高的两批分别放进参照位、观察位。':a.pair,'<div class="dual"><div class="block">'+tray('样本架　·　'+a.model,objs)+(b===6?'<details open><summary>抑菌圈均值 / mm</summary>'+g.map((n,i)=>n+'　'+batches[i][33]).join('　 ')+'</details>':'')+'</div>'+screen('双通道样本仓','<div class="wellrow">'+slot+'</div>')+'</div>',note,commit('锁定比较组',v[0]!=null&&v[1]!=null,()=>check(a.test.every((x,i)=>x===v[i]),note,a.reason,same(v,a.test)?'两组位置相反。把基线放在参照位，待观察样本放在观察位。':a.reason)),a.reason)
 }
 if(j===2){
 const slots=S.channel||[],ready=Array.from({length:n},(_,i)=>slots[i]).every(x=>x!=null);
 let wells=range(n,i=>rack('channel',i,'<small>通道 '+(i+1)+'</small><strong>'+(a.indices[slots[i]]||'＋ 插入模块')+'</strong>','port'));
 return sim('搭建检测通道',a.ask,'<div class="dual">'+screen('数据采集器','<div class="wellrow">'+a.test.map((x,i)=>'<div class="loaded">'+tube(x,a.groups[x])+'</div>').join('')+'<div class="plugs">'+wells+'</div>')+tray('可用模块 · 拖入通道',order(a.indices).map(i=>sourceObj(i,'<span class="chipface">◍　0'+(i+1)+'</span>'+a.indices[i],'microchip')).join(''))+'</div>',(ready?'已装入　'+slots.map(i=>a.indices[i]).join('　＋　'):'两组样本共用相同的检测通道。'),commit('启动采集',ready,()=>run('读取已发表的观测结果',()=>check(same(slots,n===1?[0]:[0,1]),slots.map(i=>a.indices[i]).join('、'),a.why2,a.why2))),a.why2,'模拟读取文献数据，通道用于指定观察指标。')
 }
 const plot=S.plot||0,[name,v]=a.plots[plot],numeric=typeof v[0]==='number',idx=S.ref??a.test[0],target=a.test[1];
 const reads=S.reads||[],needed=b===0?3:a.plots.length;
 const readId=plot+'-'+(numeric?idx:'x');
 let val=numeric?a.groups[target]+' '+v[target]+'　/　'+a.groups[idx]+' '+v[idx]:v.join('　');
 let chart=numeric?bars(a.groups,v,[target,idx]):'<div class="signals">'+v.map(t=>'<b>'+t+'</b>').join('')+'</div>';
 let probes=numeric?'<div class="rack">'+a.groups.map((t,i)=>i===target?'':btn(t,()=>update({ref:i}),idx===i?'active':'muted',review()?'disabled':'')).join('')+'</div>':'';
 let tabs='<div class="rack">'+a.plots.map(([t],i)=>btn(t,()=>update({plot:i}),plot===i?'active':'muted',review()?'disabled':'')).join('')+'</div>';
 const marks=a.plots.map((_,i)=>i+'-'+(numeric?a.test[0]:'x'));if(b===0)marks.push('0-0');
 let ok=marks.every(id=>reads.some(d=>d.id===id));
 return sim('建立对照记录',b===0?'用自然恢复作参照，记录两项读数。再将 D-乳酸的参照切到第 0 天模型组，观察差值变化。':'逐通道记录选定两组的结果。可切换其他参照组，观察比较对象改变后的差异。','<div class="dual">'+screen('信号读出 · '+name,chart+'<div class="led">'+(numeric?'均值差　'+(+(v[target]-v[idx]).toFixed(4)):val)+'</div>')+'<div class="paper"><small>对照记录　'+marks.filter(id=>reads.some(d=>d.id===id)).length+' / '+needed+'</small>'+reads.map(d=>'<p>'+d.t+'</p>').join('')+cap(a.note)+'</div></div>',tabs+probes+(review()?'':btn('记录当前读数',()=>update({reads:[...reads,{id:readId,t:name+'　'+val}]}),'muted',reads.some(d=>d.id===readId)?'disabled':'')),commit('归档数据',ok,()=>check(true,reads.map(r=>r.t).join(' / '),a.end,'')),a.reason,'仅记录论文中的方向或组均值。自由探索不会覆盖已保存的读数。')
}

function spectrum(){
 if(!j){
 let p=S.peak||13,id=S.batch??0,t=stats(p),max=Math.max(...t.x)*1.08,min=Math.min(...t.x)*.85,X=v=>58+450*(v-min)/(max-min),Y=v=>205-(v-8.7)*43;
 let partial=stats(p,id);let overlay=S.drop?'<path stroke="#13765e" stroke-dasharray="5 4" stroke-width="2" d="M58 '+Y(partial.m*min+partial.k)+'L508 '+Y(partial.m*max+partial.k)+'"/>':'';
 let graph='<svg class="scatter" viewBox="0 0 550 252" role="img" aria-label="横轴峰面积，纵轴抑菌圈均值"><text x="8" y="15">抑菌圈 / mm</text>'+[9,10,11,12].map(v=>'<path stroke="#c2d4ca" stroke-dasharray="5" d="M55 '+Y(v)+'h460"/><text x="24" y="'+(Y(v)+5)+'">'+v+'</text>').join('')+'<path stroke="currentColor" fill="none" d="M55 25v181h464"/><path stroke="#bc6a35" stroke-width="2" d="M58 '+Y(t.m*min+t.k)+'L508 '+Y(t.m*max+t.k)+'"/>'+overlay+t.x.map((v,i)=>'<circle data-dot="'+i+'" fill="'+(i===id?'#e06a30':'#187260')+'" stroke="white" stroke-width="1.6" cx="'+X(v)+'" cy="'+Y(t.y[i])+'" r="'+(i===id?9:6)+'"><title>批次 '+(i+1)+'，'+v+' / '+t.y[i]+'</title></circle>').join('')+'<text x="55" y="227">'+min.toFixed(1)+'</text><text x="472" y="227">'+max.toFixed(1)+'</text><text x="259" y="240">峰面积</text></svg>';
 handles.push(()=>document.querySelectorAll('[data-dot]').forEach(el=>el.onclick=()=>{S.batch=+el.dataset.dot;draw()}));
 function peak(i){if(review())return;S.peak=i;S.seen=[...new Set([13,...(S.seen||[]),i])];delete S.wrong;draw()}
 let graphbody='<div class="instrument"><div class="read"><b>峰 '+p+'　·　11 批</b><strong>Pearson r = '+t.r.toFixed(3)+'</strong></div>'+graph+'<div class="read">'+btn('‹',()=>{S.batch=(id+10)%11;draw()},'muted','aria-label="上一批"')+'<b>第 '+(id+1)+' 批　'+t.x[id]+' / '+t.y[id].toFixed(2)+' mm</b>'+btn('›',()=>{S.batch=(id+1)%11;draw()},'muted','aria-label="下一批"')+'</div>'+sensitivity(p,id,t)+'</div><div class="peaks">'+Array.from({length:32},(_,k)=>{let i=k+1;return btn('<span>'+i+'</span><i style="height:'+Math.max(3,batches[id][i]/Math.max(...batches[id].slice(1,33))*64)+'px"></i>',()=>peak(i),p===i?'selected':'','aria-label="峰 '+i+'" '+(review()?'disabled':''))}).join('')+'</div>'+cap('点击峰号切换散点图，点散点切换批次。下方为该批峰面积柱图，按峰编号排列。r 由原文表 3 与 3.1.4 的舍入值重算。');
 let seen=S.seen||[13];

 return sim('追踪活性相关峰','切换峰号，观察 11 批峰面积与抑菌圈直径的关系。尝试留出一批，再锁定全样本正相关最强的峰。',screen('HPLC / 指纹分析',graphbody),'<b>已查看 '+seen.length+' 峰</b>　'+(review()?'':btn('全峰扫描',()=>run('计算 32 峰',()=>update({seen:Array.from({length:32},(_,i)=>i+1)})),'muted'))+'<div class="chips">'+seen.slice().sort((x,y)=>stats(y).r-stats(x).r).slice(0,4).map(k=>btn('峰 '+k+'　'+stats(k).r.toFixed(3),()=>peak(k),k===p?'active':'')).join('')+'</div>',commit('锁定峰 '+p,seen.length>=3,()=>check(p===26,'峰 '+p+'，r = '+t.r.toFixed(3),'峰 26 的 r 约为 0.920。先核对身份，再寻找独立活性证据。','峰面积最大与相关最强是两个排序。扫描全部峰后复核正相关系数。')),'至少查看三个峰。可点散点切换批次，观察单个点对拟合的影响。','查看至少 3 个峰后可锁定。依据张洪坤等表 3、3.1.4 重算。')
 }
 if(j===1){
 const names=['橙皮苷','厚朴酚','和厚朴酚'],k=S.refV?.[0],centers=[105,380,263],dx=S.shift??0;
 const redraw=val=>{const line=document.querySelector('#overlay');if(line)line.setAttribute('transform','translate('+val+' 0)')};
 let graph='<svg viewBox="0 0 500 180" class="plot"><path d="M0 160H500 M263 10V160" stroke="#85bbab" stroke-dasharray="4"/><text x="236" y="14">峰 26</text>'+curve([[100,43,7],[171,20,9],[263,130,7],[380,70,8],[449,25,5]],'#126e66')+'<g id="overlay" transform="translate('+dx+' 0)">'+(k!=null?curve([[centers[k]+12,109,7]],'#d16a36'):'')+'</g></svg>';
 let v=tray('对照品架',names.map((n,i)=>sourceObj(i,tube(i,n),'tubeobj')).join(''));
 return sim('校准并叠合对照品','把对照瓶放到进样口。仪器日志显示橙线整体向右漂移了 12 格。校正横轴，找到与峰 26 重合的对照。','<div class="dual">'+screen('色谱叠合 · 绿色为样品',graph+dial('shift','漂移校正',-20,20,1,0,'格',redraw))+'<div>'+v+rack('refV',0,'进样口　'+(names[k]||'＋ 放入对照品'),'loadsocket')+'</div></div>','<b>对照品</b>　'+(names[k]||'等待进样'),commit('标定峰位',k!=null,()=>check(k===2&&Math.abs((S.shift??0)+12)<=1,names[k]+'，校正 '+(S.shift??0)+' 格','原研究将峰 26 归属为和厚朴酚，位置重合提供身份线索，仍须留意共洗脱。',k!==2?'校正后比较峰顶。换瓶时保留同一漂移校正值。':'橙线仍有漂移。向左校正，直到两峰峰顶对齐。')),'向左移动用负值。比较多个对照品，每次都要使用相同校正量。','峰位与漂移为教学模拟，峰归属据原文图 2。')
 }
 const layers=['水层','醋酸乙酯层','正丁醇层','石油醚层'],radii=[58,29,18,78];
 let marked=S.marked||[],focus=S.focus??0;
 let d=dial('lens','测量环直径',12,100,1,35,'格',v=>document.querySelector('.lens').style.width=v+'%');
 return sim('测量部位图像','依次观察四张图，用测量环贴合外圈并记录。拖动最大读数对应的样品到留样架。','<div class="dual">'+screen('图像判读 · 独立研究','<div class="petri"><div class="zone" style="width:'+radii[focus]+'%"></div><div class="lens" style="width:'+(S.lens??35)+'%"></div></div>'+d)+'<div class="paper">'+layers.map((n,i)=>'<div class="labelrow">'+btn(n,()=>update({focus:i}),focus===i?'active':'muted',review()?'disabled':'')+(marked[i]?sourceObj(i,'◎　'+marked[i]+' 格','measured'):'待测')+'</div>').join('')+rack('saved',0,'留样架　'+(layers[S.saved?.[0]]||'＋'),'loadsocket')+'</div></div>',review()?'':btn('读数 · '+layers[focus],()=>{if(Math.abs((S.lens??35)-radii[focus])>4)return toast('测量环与外圈还有间距，请微调。');let a=marked.slice();a[focus]=S.lens??35;update({marked:a,focus:a.findIndex((_,i)=>!a[i])>=0?a.findIndex((_,i)=>!a[i]):(focus+1)%4})},'muted'),commit('移交留样',marked.filter(Boolean).length===4&&S.saved?.[0]!=null,()=>check(S.saved[0]===3,layers[S.saved[0]]+'，教学刻度 '+marked.join('/'),'李焕丹等研究中，石油醚层对金黄色葡萄球菌的抑菌圈最大，水层也有活性。这是该条件下的有效部位之一。','比较四张图的环径记录，保留最大的一份。')),'拖动滑块让虚线贴住绿色外圈。点已记录的读数再点留样架也可移动。','定性重绘 · 格数为虚拟刻度，非论文实测直径。材料改为藿香正气水提取部位。')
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
function pipeParts(){
 const common=['四味药材','茯苓 + 大腹皮','半夏 + 干姜'];
 if(j<3)return [common[j]];
 if(j===3)return [...(b===1?['厚朴醇提液与锅内滤液',...outlets[b].slice(1,3)]:outlets[b].slice(0,3)),...(b===2?[]:['甘草浸膏'])];
 if(j===4)return ['广藿香油','紫苏叶油',...(b===2||b===3?[outlets[b][3]]:[]),...(b===1?['暂存蒸馏液']:[]),...(b===2?['PEG 6000']:[])];
 return [outlets[b][4],...(b===0||b===1?[outlets[b][3]]:[]),...(b===3?['囊壳']:[])];
}
function processLab(){
 const [desc,modes,keys,notes,types]=pipes[j],expected=keys[b],v=valves[b],special=j===v[0],q=recipes[b][j],parts=pipeParts(),poured=S.poured||[],mode=S.mode??-1;
 let target=q?(q[6]===q[7]?q[6]:q[6]+'～'+q[7])+' '+q[5]:'';
 let all=poured.length===parts.length,locked=review(),g=S.valves||[],loaded=g.filter(k=>k!=null).length;
 function pour(id){if(id==null)return toast('先从托盘取料');if(poured.includes(id))return toast('这份物料已投入');update({poured:[...poured,id],held:null})}
 const shelf=tray('已投料 · '+poured.length+'/'+parts.length,parts.map((n,i)=>sourceObj(i,art(j<3?'pot':'vial')+n,'portion '+(poured.includes(i)?'used':''))).join(''));
 const modeDial=order(modes).map(i=>btn(art(types[i])+'<span>'+modes[i]+'</span>',()=>update({mode:i}),'tool '+(i===mode?'chosen':''),'data-gear="'+i+'" '+(locked?'disabled':''))).join('');
 const liquid=all?75:poured.length/parts.length*75;
 let tank=sink('intake','<span class="kettle"><i style="--amount:'+liquid+'%"></i><b></b><em></em></span><b>'+(all?'已投料':'＋ 投料口')+'</b>',pour,'intake');
 function turn(i){let a=g.slice();a[i]=((a[i]??-1)+1)%v[4].length;update({valves:a})}
 const dest=special?range(2,i=>btn('<span class="knob" style="--angle:'+((g[i]??-1)*90)+'deg"></span><span>'+v[i+2]+'<b>'+(v[4][g[i]]||'转动阀门')+'</b></span>',()=>turn(i),'valvewheel',locked?'disabled':'')):btn('<span class="knob" style="--angle:'+(S.valve?90:0)+'deg"></span>'+(S.valve?'已开阀':'开出料阀'),()=>update({valve:!S.valve}),'valvewheel',locked?'disabled':'');
 const result=j===5?forms[b]:outlets[b][j];
 const plant='<div class="plant" style="--route:'+colors[b]+'">'+tank+'<div class="connect '+(mode>=0?'linkedup':'')+'"></div><div class="engine">'+(mode<0?'<span class="empty">待接设备</span>':art(types[mode])+'<b>'+modes[mode]+'</b>')+'</div><div class="connect '+((special?loaded===2:S.valve)?'linkedup':'')+'"></div><div class="exit">'+dest+'</div><div class="catch"><span class="bottle"><i></i></span><strong>'+(locked?result:'接收瓶')+'</strong></div></div>';
 let params=q?dial('setting',...q.slice(0,6)):'';
 if(special&&S.collecting&&!locked)return collector(v,notes);
 const instruction=(j<3?desc+'。':'')+(j===3?'合并前段提取物，核对甘草去向。':j===4?'接入两种芳香油，核对暂存物和辅料。':j===5?orders[b]+'。':'')+(special?'转动两个阀门分配出口。':'接上设备，打开出料阀。');
 const runNow=()=>{let issue=mode!==expected?'设备与本工单不符。'+notes[b]:special&&v[5].some((val,i)=>g[i]!==val)?v[6]:q&&((S.setting??q[4])<q[6]||(S.setting??q[4])>q[7])?'本段的'+q[0]+'要求为 '+target+'。请重新调节。':'';
 const log=[parts.join('、'),modes[mode],q?q[0]+' '+(S.setting??q[4])+' '+q[5]:'',special?g.map((k,i)=>v[i+2]+'→'+v[4][k]).join('，'):'开阀'].filter(Boolean).join(' / ');
 if(issue)check(false,log,notes[b],issue);else if(special)update({collecting:true,operation:log,feed:0});else run('物料输送 · '+result,()=>check(true,log,notes[b],''),2200)};
 return sim('制备线 · '+chapters[2][5][j],instruction,'<div class="factory">'+shelf+plant+'<div class="devices">'+modeDial+'</div></div>',params+'<details class="logbook"><summary>工艺单与暂存区</summary><p>'+notes[b]+'</p>'+R.steps.slice(0,j).map((z,i)=>'<p>✓ '+outlets[b][i]+'</p>').join('')+'</details>'+(locked?'':btn('清空投料',()=>update({poured:[],held:null}),'muted')),commit(j===5?'成型送检':'运行收液',all&&mode>=0&&(special?loaded===2:S.valve),runNow),notes[b]+(special?v[6]:''),'先拖入全部物料，再接设备、调参数、开阀。'+(q?' 本段目标　'+q[0]+' '+target:'')+'　·　液位与时间为示意。')
}

function order(a){return a.map((_,i)=>i).sort((x,y)=>Math.sin(19*x+5*c+b*7+j*31+2)-Math.sin(19*y+5*c+b*7+j*31+2))}


let fluidFrame=0;
function fluidStop(){cancelAnimationFrame(fluidFrame);fluidFrame=0}
function collector(v,notes){
 const d=S.feed??0,g=S.valves,counts=S.collected||[0,0,0,0,0,0],amount=k=>sum(counts.slice(k*3,k*3+3)),to=v[5],ready=()=>[0,1].every(i=>counts[3*i+to[i]]>=99.999);
 function pause(){
 fluidStop();save();const pump=document.querySelector('#pump');if(pump){pump.textContent='启动输送';document.querySelector('.liquidrig').classList.remove('running')}
 }
 function paint(){
 for(let i=0;i<2;i++){
 document.querySelector('#feed'+i+' i').style.height=100-amount(i)+'%';
 document.querySelector('#feed'+i+' output').textContent=Math.round(100-amount(i))+'%';
 }
 for(let i=0;i<3;i++){
 const dest=document.querySelector('#recv'+i);
 [0,1].forEach(k=>{let el=dest.querySelectorAll('i')[k];el.style.height=counts[i+3*k]+'%';el.style.bottom=k?counts[i]+'%':'0%'});
 dest.querySelector('output').textContent=Math.round(counts[i]+counts[i+3])+'%';
 dest.classList.toggle('misroute',[0,1].some(k=>counts[i+3*k]>.001&&to[k]!==i))
 }
 let msg=document.querySelector('.fluidstate');if(!msg)return;
 let bad=counts.some((x,i)=>x>.001&&i%3!==to[Math.floor(i/3)]);
 msg.textContent=bad?'有物料流入其他接收位。复位后重新分配。':ready()?'两路已收齐，可以封存。':amount(d)>=100?'此路已收齐，切换另一出口。':v[d+2]+' → '+v[4][g[d]];
 document.querySelector('.submit').disabled=!ready()
 }
 function pump(){
 if(fluidFrame)return pause();
 if(amount(d)>=100)return toast('此路已排空，请切换另一出口。');
 let last=performance.now(),lastSaved=last;
 document.querySelector('#pump').textContent='暂停输送';document.querySelector('.liquidrig').classList.add('running');
 const tick=t=>{
 let dt=Math.min(100,t-last);last=t;
 const free=100-counts[g[d]]-counts[3+g[d]];if(free<=.00001){pause();toast('接收瓶已满，检查管路。');return}counts[d*3+g[d]]+=Math.min(free,100-amount(d),dt*(S.rate??50)/1000);S.collected=counts;paint();
 if(t-lastSaved>300){save();lastSaved=t}
 if(g[d]!==to[d]&&counts[d*3+g[d]]>=8){pause();return}if(amount(d)>=99.999){counts[d*3+g[d]]+=100-amount(d);paint();return pause()};fluidFrame=requestAnimationFrame(tick)
 };
 fluidFrame=requestAnimationFrame(tick)
 }
 const from=range(2,k=>btn('<span class="vessel"><i></i></span><b>'+v[2+k]+'</b><output>100%</output>',()=>{pause();update({feed:k})},'jug '+(k===d?'active':''),'id="feed'+k+'"'));
 const recv=range(3,i=>btn('<span class="vessel"><i></i><i></i></span><b>'+v[4][i]+'</b><output>0%</output>',()=>{pause();let a=g.slice();a[d]=i;update({valves:a})},'jug '+(g[d]===i?'active':''),'id="recv'+i+'"'));
 handles.push(paint);
 return sim(v[1]+' · 手动收集','先点出口，再点对应接收位。启动输送，待该路排空后切换另一出口。点接收位可以改接。','<div class="liquidrig"><div class="array">'+from+'</div><div class="linkpipe"><span>泵</span></div><div class="array">'+recv+'</div></div>',dial('rate','动画流速',20,100,5,50,'%/秒')+btn('启动输送',pump,'primary','id="pump"')+btn('复位',()=>{pause();update({collected:null,feed:0})},'muted')+btn('返回设备',()=>{pause();update({collecting:false,collected:null})},'muted')+'<b class="fluidstate"></b>',commit('封存两路',ready(),()=>check(true,S.operation+'，双路收集完成',notes[b],'')),v[6],'各路按独立的 100% 进度示意，瓶内颜色表示来源。虚拟进度与实际体积无关。')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&fluidFrame){fluidStop();save();draw()}})


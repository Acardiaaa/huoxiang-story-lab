'use strict';
const box=(t,h)=>'<div class="panel"><h3>'+t+'</h3>'+h+'</div>',hint=t=>'<p class="sub">'+t+'</p>',cap=t=>'<p class="caption">'+t+'</p>';
function intro(){
 const isA=c===0;
 return '<section class="welcome"><div class="lead"><small>第 '+num(c)+' 站　/　'+chapters[c][0]+'</small><h2>'+(isA?'今天想验证什么？':'接一张制备工单')+'</h2><p>'+(isA?'秦老师在白板上写下“解表化湿，理气和中”。选一个可以测量的研究问题，用相应的样品、对照和指标回答它。':'从左侧取料，拖到设备上。依次接通各路物料，完成合流和成型，最后将这批制剂送往质检。')+'</p>'+hint('任选一条完成本站，其他路线可自由练习。每步按首次提交计分。')+'</div><div class="topics">'+(isA?studies:orders).map((a,i)=>{let v=db.runs[c+'-'+i]?.steps.length;return btn('<small>'+(isA?('藿香正气'+a.sample):'工单 '+num(i))+'　'+(v?v+'/'+chapters[c][4].length:'')+'</small><h3>'+(isA?a.tag:forms[i])+' '+icon('arrow')+'</h3><p>'+(isA?a.goal:a)+'</p>',()=>{let k=c+'-'+i;db.runs[k]??={steps:[],live:{}};db.runs[k].ready=true;openRun(i);scrollTo(0,0)},'topic','style="--color:'+(isA?'#246651':colors[i])+'"')}).join('')+'</div></section>'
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
const selectStep=(a,key,ex,why,label='确认记录',n=0)=>submit(label,n?S.pick?.length===n:S.pick!=null,()=>check(n?equal(S.pick,key):S.pick===key,n?S.pick.map(x=>a[x]).join('、'):a[S.pick],ex,why));
function animal(){
 const a=studies[b],body='<div class="sample">'+art(b===6?'vial':'mouse')+'<div><small>藿香正气'+a.sample+'　·　'+a.tag+'</small><h3>'+a.goal+'</h3></div></div>';
 if(!j){
 let m=[a.model,...a.other];
 return board('确定观察对象',body+box('样品与模型', '<div class="model">'+art('bottle')+'<span>藿香正气'+a.sample+'</span>'+icon('arrow')+'<b>'+(m[S.pick]||'等待选择')+'</b></div>')+(b===0?timelineCard():hint('虚拟研究设计 · 采用已发表的汇总数据，仅供模拟研习。')),'本次要调入哪组研究档案？',options(m),selectStep(m,0,a.why,a.why,'调入档案'),'先辨认问题中的病证、物种或取材部位。')
 }
 if(j===1){
 const g=a.groups;
 return board('圈定比较组',body+(b===6?bars(g,batches.map(r=>r[33]),S.pick):'')+box(b===6?'选择两批样品 · 抑菌圈直径均值（mm）':'从托盘中选取两组', '<div class="opts slots">'+g.map((n,i)=>choose((b===6?'':art('vial'))+n,i,'pick',2)).join('')+'</div>'),a.pair,'<div class="pair">'+(S.pick||[]).map(v=>g[v]).join(' ↔ ')+'</div>'+hint('已选 '+(S.pick?.length||0)+' / 2 · 再点可撤回'),selectStep(g,a.test,a.reason,a.reason,'锁定比较',2),'选好参照组，才能解释观察到的差异。')
 }
 if(j===2){
 let n=b===1?1:2;
 return board('配置检测面板',body+box('已装载的两组样品',a.test.map(k=>'<div class="model">'+art('vial')+a.groups[k]+icon('arrow')+'<b>'+(S.pick?.map(i=>a.indices[i]).join(' ＋ ')||'待配置')+'</b></div>').join('')),a.ask,options(a.indices,n),selectStep(a.indices,n===2?[0,1]:[0],a.why2,a.why2,'读取结果',n),'区分测量对象、取材位置和统计量。')
 }
 let plot=S.plot||0,[title,v]=a.plots[plot];
 let chart='<div class="tabs">'+a.plots.map(([name],i)=>btn(name,()=>{S.plot=i;draw()},plot===i?'active':'')).join('')+'</div>'+(typeof v[0]==='number'?bars(a.groups,v,[S.ref??a.test[0],a.test[1]])+groupProbe(a,v):'<div class="signals">'+v.map(t=>'<b>'+t+'</b>').join('')+'</div>');
 return board('读出实验结果',body+box('论文数据 · '+title,chart+cap(a.note)),a.q,options(a.claim),selectStep(a.claim,0,a.end,a.end,'写入结果'),'根据图上能够观察到的变化给出判断。')
}
function stats(p,exclude=-1){
 const data=batches.filter((r,i)=>i!==exclude),x=data.map(r=>r[p]),y=data.map(r=>r[33]),avg=a=>sum(a)/a.length;
 let X=avg(x),Y=avg(y),xy=sum(x.map((v,i)=>(v-X)*(y[i]-Y))),xx=sum(x.map(v=>(v-X)**2)),yy=sum(y.map(v=>(v-Y)**2));
 return {x,y,r:xy/Math.sqrt(xx*yy),m:xy/xx,k:Y-X*xy/xx}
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
 return board('追踪活性相关峰',graphbody,'给药后大鼠肠道内容物的 32 个共有峰中，哪个峰面积与抑菌圈直径的线性正相关最强？',hint('已比较 '+seen.length+' 个峰 · 至少查看 3 个') +(!review()?btn('扫描全部 32 峰',()=>{S.seen=Array.from({length:32},(_,i)=>i+1);draw()},'link'):'')+'<div class="chips">'+seen.slice().sort((x,y)=>stats(y).r-stats(x).r).slice(0,4).map(k=>btn('峰 '+k+'　'+stats(k).r.toFixed(3),()=>peak(k),k===p?'active':'',review()?'disabled':'')).join('')+'</div>'+hint('按已查看的 r 值排列。橙线为一元线性拟合。'),submit('记录峰 '+p,seen.length>=3,()=>check(p===26,'峰 '+p+'，r = '+t.r.toFixed(3),'峰 26 的 r 约 0.920，居 32 峰之首。这是小样本探索性关联，还需对照品和活性证据。','最大峰面积与最强相关是两个排序。查看峰 26、28、29，比较点列与拟合线。')),'观察点列与拟合线的距离。把强相关峰与高峰面积的峰放在一起比较。')
 }
 if(j===1){
 let a=['厚朴酚','和厚朴酚','橙皮苷'];
 return board('对照品叠合',box('峰 26 · 身份核验','<div class="trace">'+['样品 26','对照 A','对照 B','对照 C'].map((v,i)=>'<div><b>'+v+'</b><svg viewBox="0 0 380 55"><path fill="none" stroke="currentColor" stroke-width="2.5" d="M0 48H'+([172,237,172,52][i])+'q6 0 10-43q5 43 10 43H380"/></svg></div>').join('')+'</div>'+cap('峰位匹配示意 · 依据原文图 2 的归属关系绘制，横向位置与峰高均为模拟。'))+hint('对照 A　厚朴酚　 /　B　和厚朴酚　 /　C　橙皮苷'),'给峰 26 贴上原研究中的归属标签。',options(a),selectStep(a,1,'原研究将峰 26 归为和厚朴酚。共洗脱风险仍需结合其他鉴定信息评估。','沿同一横轴对比峰顶位置。注意区分厚朴酚和和厚朴酚。','贴签'),'平行比较峰顶位置，再查看对照品名称。')
 }
 let names=['水层','醋酸乙酯层','正丁醇层','石油醚层'];
 return board('交叉核对提取部位','<div class="sample">'+art('flask')+'<div><small>新样品 · 藿香正气水的分部位研究</small><h3>这次送检的是制剂提取部位，与上一步的肠道内容物来自两项研究。</h3></div></div>'+box('金黄色葡萄球菌 · 文献图 1 定性示意','<div class="fractions">'+names.map((n,i)=>btn('<i style="--zone:'+([56,27,14,73][i])+'px"></i>'+n,()=>update({pick:i}),S.pick===i?'chosen '+(review()?'right':S.wrong?'error':''):'',review()?'disabled':'')).join('')+'</div>'+cap('示意圆环仅供区分大小，未作毫米定量。')),'点击图中的部位，挑选本研究中抑菌圈最大的组分，送入成分鉴定。',hint('当前标签　'+(names[S.pick]||'尚未选定')),selectStep(names,3,'该研究中石油醚层抑菌圈最大，水层也有活性。分离结果支持和厚朴酚的活性。石油醚层是该条件下的抑菌有效部位之一。','比较外圈大小。水层也显示活性，优先级取决于本图中最大的抑菌圈。','提交部位'),'两项研究的材料不同，结论需分别记录。')
}
function processLab(){
 let [feed,opts,idx,notes,types]=pipes[j],ans=idx[b],pick=S.pick;
 if(S.valveMode)return valveLab(valves[b]);
 const from=btn(art(j===4?'bottle':'vial')+'<strong>'+feed+'</strong>'+(S.armed?'已取料':'点选或拖动'),()=>update({armed:true}),'feed '+(S.armed?'armed':''),'draggable="'+!review()+'"');
 const put=i=>update({pick:i,armed:true});
 handles.push(()=>{
 drawFlow();const el=document.querySelector('.feed');el.ondragstart=e=>{e.dataTransfer.setData('text/plain','material');el.classList.add('armed')};
 document.querySelectorAll('[data-gear]').forEach(x=>{x.ondragover=e=>{e.preventDefault();x.classList.add('over')};x.ondragleave=()=>x.classList.remove('over');x.ondrop=e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')==='material')put(+x.dataset.gear)}})
 });
 const devices=order(opts).map(i=>btn(art(types[i])+'<span>'+opts[i]+'</span>',()=>put(i),'gear '+(pick===i?'linked '+(review()?'right':S.wrong?'error':''):''),'data-gear="'+i+'" '+(review()?'disabled':''))).join('');
 const map='<div class="pipefield" style="--route:'+colors[b]+'"><div class="routemap">'+pipes.map(([n,o,map,t,ty],k)=>btn((R.steps[k]||j===k&&pick!=null?art(ty[R.steps[k]?.pick??pick]):'<span class="stepid">'+num(k)+'</span>')+'<b>'+chapters[2][5][k]+'</b>',()=>jump(k),k<R.steps.length?'passed':j===k?'current':'',k>R.steps.length?'disabled':'')).join('')+'</div><div class="machinery"><svg class="flow" aria-hidden="true"></svg>'+from+'<div class="gears">'+devices+'</div><div class="receiver '+(review()?'filled':'')+'">'+art(j===5?['bottle','bottle','pill','capsule'][b]:'pot')+'<b>'+(review()?(j===5?forms[b]:outlets[b][j]):'待接收')+'</b></div></div></div>';
 let memo=R.steps.slice(0,j).map((v,i)=>'<div class="logline">'+icon('ok',15)+outlets[b][i]+'</div>').join('');
 let mismatch=forms.filter((_,k)=>idx[k]===pick).join('、');
 return board('接通'+chapters[c][5][j],map+hint('拖动物料到设备，或直接点设备预接。运行前可以随时改接。'),orders[b]+'。',memo+'<div class="selection">'+(opts[pick]||'等待接入设备')+'</div>',submit('运行这段管道',pick!=null,()=>{if(j===valves[b][0]&&pick===ans){update({valveMode:true});scrollTo(0,0);return}check(pick===ans,opts[pick],notes[b],'这条支路通向'+mismatch+'。本工单要求'+orders[b]+'。'+notes[b]+' 请改接后运行。')}),'当前物料为'+feed+'。对照工单检查本段产物能否流入后续设备。')
}


const outlets=[
['初漉液与续漉浓缩液','温浸液与水煎液','半夏干姜煎液','合并浓缩液','芳香油乙醇液'],
['厚朴液、蒸馏液与锅内滤液','两路水提滤液','半夏干姜滤液','回收乙醇后的合并液','芳香部分与蒸馏液'],
['四味醇提浓缩液','含甘草的水提浓缩液','半夏精制液','合并稠膏','熔融混合物'],
['四味醇提清膏','合煎滤液','水相精制清膏','三膏混合物','待充填内容物']
];
function drawFlow(){
 const field=document.querySelector('.machinery');if(!field)return;
 const r=field.getBoundingClientRect(),pos=n=>{let q=n.getBoundingClientRect();return [q.x-r.x,q.y+q.height/2-r.y,q.right-r.x]};
 const [l,y,x]=pos(field.querySelector('.feed')),[e,z]=pos(field.querySelector('.receiver'));
 let paths=[],lines=[];
 for(let el of field.querySelectorAll('.gear')){
 const [a,h,q]=pos(el),inlet='M'+x+' '+y+' H'+((x+a)/2)+' V'+h+' H'+a,outlet='M'+q+' '+h+' H'+((q+e)/2)+' V'+z+' H'+e;
 paths.push('<path d="'+inlet+' '+outlet+'"/>');
 if(el.classList.contains('linked')){
 let color=S.wrong?'#c0352c':'var(--route)';
 lines.push('<path stroke="'+color+'" d="'+inlet+'"/>');
 if(review())lines.push('<path stroke="'+color+'" d="'+outlet+'"/><path class="flowpath" stroke="#fff" d="'+inlet+' '+outlet+'"/>')
 }
 }
 field.querySelector('.flow').innerHTML=paths.join('')+lines.join('')
}
window.addEventListener('resize',drawFlow);

function groupProbe(a,vs){
 if(typeof vs[0]!=='number')return '';
 const target=a.test[1],ref=S.ref??a.test[0],delta=+(vs[target]-vs[ref]).toFixed(4);
 const choices=a.groups.map((n,i)=>i===target?'':'<option value="'+i+'" '+(i===ref?'selected':'')+'>'+n+'</option>').join('');
 handles.push(()=>{document.querySelector('#reference').onchange=e=>{S.ref=+e.target.value;draw()}});
 let meaning=b===0?['与造模结束时相比，变化包含了七天中的自然恢复。','两组在同一天取材，可对比同期变化。','与健康基线相比，读到的是残余差距。','比较两个剂量组，回答的是剂量差异。'][ref]:'更换参照会改变这项差值的含义。均值差只描述数据，统计显著性需另核。';
 return '<div class="probe"><label>探索 · 更换参照 <select id="reference">'+choices+'</select></label><b>'+a.groups[target]+' − 参照 = '+(delta>0?'+':'')+delta+'</b></div>'+cap(meaning+' 原任务比较组保持不变。')
}
function sensitivity(p,id,t){
 let r=stats(p,id).r;
 return '<div class="probe">'+btn(S.drop?'恢复全部样品':'暂时移除第 '+(id+1)+' 批',()=>{S.drop=!S.drop;draw()},'muted')+'<b>'+(S.drop?'剩余 10 批 r = '+r.toFixed(3)+'　变化 '+(r-t.r>0?'+':'')+(r-t.r).toFixed(3):'敏感性分析')+'</b></div>'+cap(S.drop?'虚线表示去掉橙色样品后重新拟合的结果。切换批次观察 r 的变化。判分始终采用全部 11 批。':'试试移除一个极端点，观察相关性是否稳定。')
}
function timelineCard(){
 const times=[['模型组',0,'造模结束时取样'],['自然恢复组',7,'同期随访'],['低、高剂量组',7,'干预 7 天'],['空白组',7,'健康参照']];
 return box('采样时间轴 · 两个观察截面','<div class="timeaxis"><span></span><b>第 0 天</b><b>第 7 天</b>'+times.map(([name,k,label])=>'<span>'+name+'</span><i class="'+(!k?'hit':'')+'">'+(!k?label:'起点')+'</i><i class="'+(k?'hit':'')+'">'+(k?label:'—')+'</i>').join('')+'</div>'+cap('每组 10 只。各组单独取样，两个时点来自不同动物。'))
}


const valves=[
[0,'渗漉罐','初漉液','续漉液',['暂存','浓缩后并入','移出本批'],[0,1],'初漉液单独暂存。续漉液浓缩后并回，才能保留两段提取物。'],
[0,'水蒸馏装置','蒸馏液','锅内水液',['水相精制','调配前暂存','移出本批'],[1,0],'蒸馏液留到调配时接回，锅内水液滤过后进入水相精制。'],
[2,'半夏醇沉罐','上清液','沉淀',['回收乙醇','移出主线','合并入稠膏'],[0,1],'半夏支路保留上清液并回收乙醇。沉淀移出主线。'],
[3,'甘草醇沉罐','上清液','沉淀',['送入囊壳','移出主线','浓缩成膏'],[2,1],'甘草支路取上清液浓缩成清膏。沉淀移出主线，囊壳单独准备。']
];
function valveLab(v){
 const [stage,tank,x,y,ways,solution,learning]=v,setting=S.valves||[];
 let a=[x,y].map((label,i)=>'<div class="valve '+(setting[i]!=null?'selected':'')+'"><div class="liquid l'+i+'">'+art('vial')+'<b>'+label+'</b></div><div class="tabs">'+ways.map((t,k)=>btn(t,()=>{let list=setting.slice();list[i]=k;update({valves:list})},k===setting[i]?'active '+(review()?'right':S.wrong&&k!==solution[i]?'error':''):'',review()?'disabled':'')).join('')+'</div></div>').join('');
 let lost=solution.findIndex((v,i)=>setting[i]!==v);
 const why=lost<0?'':([x,y][lost]+'流入“'+ways[setting[lost]]+'”，'+(lost===0?'规定去向缺少这路物料。':'分出的第二路去向有误。')+learning);
 let summary=[x,y].map((lab,i)=>lab+' → '+(ways[setting[i]]||'等待接管')).join('；');
 let cta=submit('开阀并验收',setting[0]!=null&&setting[1]!=null,()=>check(lost<0,pipes[j][1][S.pick]+'，'+summary,pipes[j][3][b],why));
 return board(tank+' · 分流',(j?btn('回看前一段',()=>jump(j-1),'link'):'')+box('设备已接通 · '+pipes[j][1][S.pick],'<div class="tank">'+(b<2?'<div class="twin"><div></div><div></div></div>':'<div class="tankglass"><i></i><i></i></div>')+'<div>'+a+'</div></div>')+hint('颜色和液位仅示意物流。'),'为两个出口各接一条去向。开阀后核对本段物料是否齐全。','<div class="selection">'+summary+'</div>',cta,'先看合流时需要哪一路，再决定另一股物料的去向。')
}


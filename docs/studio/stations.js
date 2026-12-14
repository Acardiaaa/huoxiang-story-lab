"use strict";

 function methodBook(){return '<details '+(S.lookup?'open':'')+' ontoggle="if(this.isConnected)S.lookup=this.open"><summary>翻阅药典 · 四种制剂含量测定对照</summary><table class="ref-table"><thead><tr><th>品种</th><th>指标峰</th><th>波长</th><th>单位</th></tr></thead><tbody>'+qc.map(([n,u,w],i)=>'<tr class="'+(i===b?'on':'')+'"><td>'+forms[i].slice(4)+'</td><td>'+n+'</td><td>'+w+' nm</td><td>'+u+'</td></tr>').join('')+'</tbody></table>'+cap('仅列本次考核项目。藿香正气口服液中，橙皮苷与厚朴酚类的检测波长各有规定。')+'</details>'
}


function quality(){
 const [marker,unit,wave,limit,name,minimum,A,B]=qc[b],locked=review();
 const N=S.N??Math.round(limit*.65),w=S.w??260;
 let sample=S.loader?.[0],samples=['对照品','甲批','乙批'],readings=S.results||[];
 const graph='<svg class="plot" viewBox="0 0 500 190"><defs><pattern id="grid" width="25" height="20" patternUnits="userSpaceOnUse"><path d="M0 0H25V20" fill="none" stroke="#41665f"/></pattern></defs><rect width="500" height="160" fill="url(#grid)"/><g id="waveform"></g><text x="4" y="180">0</text><text x="362" y="180">相对保留位置 →</text></svg>';
 function paint(){
 if(j===1){let confirm=document.querySelector(".submit");if(confirm&&!review())confirm.disabled=!(readings.includes(S.N??N)&&readings.some(x=>x<limit)&&readings.some(x=>x>=limit))}
 let ww=j?wave:S.w??260,nn=j===1?S.N??N:j===2?R.steps[1]?.N??limit:limit,spread=10*Math.sqrt(limit/nn);
 let response=115*Math.exp(-(((ww-wave)/17)**2)),vv=j===2&&sample?([0,A,B][sample]/minimum):1;
 document.querySelector('#waveform').innerHTML=curve([[90,32,5],[210,response*vv,spread],[255,response*.61,spread*1.1],[410,28,10]],'#82ecbd');
 document.querySelector('#lcd').textContent=ww+' nm　 /　N '+nn
 }
 handles.push(paint);
 let instrument=screen('液相色谱仪　/　UV','<div class="scope"><div id="lcd"></div>'+graph+'</div>'+cap('模拟峰形 · 相对信号强度。色谱曲线用于观察变化，具体含量由独立的模拟检验记录提供。'));
 if(j===0){
 return sim('调谐检测器','目标成分为'+marker+'。转动波长调节器，观察信号变化，再按本品方法锁定检测波长。','<div class="dual">'+instrument+'<div class="paper">'+art('bottle')+'<h3>'+forms[b]+'</h3><p>'+(db.product===b?'制备台移交 · '+RLabel():'独立领取的练习样品')+'</p><p>报告项目　'+name+' / '+unit+'</p>'+methodBook()+'</div></div>',dial('w','检测波长',240,360,1,260,'nm',paint),commit('锁定方法',true,()=>check(S.w===wave,(S.w??260)+' nm',forms[b]+'检测'+marker+'使用 '+wave+' nm。','当前检测器设置与方法不一致。打开药典对照，核对本品及成分。')),'移动波长时信号响应实时变化。最终设定以品种项下方法为准。','点击调节条后可用方向键微调。')
 }
 if(j===1){
 return sim('验证系统适用性','调节模拟柱效，让两个邻峰分开。用对照品试运行，记录一次低于限度和一次达到限度的峰形。','<div class="dual">'+instrument+'<div class="paper"><small>系统适用性 · '+marker+'峰</small><h3>理论板数 ≥ '+limit+'</h3>'+readings.map(r=>'<p>N = '+r+'　'+(r>=limit?'可用':'分离效率待复核')+'</p>').join('')+cap('固定峰位置时，峰宽随 N 增加而变窄。此处用 N 模拟柱效变化，实际 N 由色谱图测得。')+'</div></div>',dial('N','模拟柱效',limit*.4,limit*2,10,N,'',paint)+(locked?'':btn('对照品试运行',()=>run('扫描对照品',()=>update({results:[...new Set([...readings,S.N??N])]})),'muted')),commit('启用当前序列',readings.includes(N)&&readings.some(x=>x<limit)&&readings.some(x=>x>=limit),()=>check((S.N??N)>=limit,'N = '+readings.join('、')+'，启用 '+(S.N??N),'当前理论板数达到本项要求，进入样品检测。','当前 N 低于下限。恢复到达标设置，重新试运行。')),'试运行不计分。记录两个区域后，在满足限度的读数上启用序列。','首次启用序列计分。请保留两次不同柱效的测量。')
 }
 const go=sample!=null&&readings[0]!=null&&sample>0;
 const feed=sink('loader',sample==null?'＋ 进样口':tube(sample,samples[sample]),id=>update({loader:[id??null],held:null}),'loadsocket');
 return sim('序列进样与复核','先加载对照品，再分别进甲、乙两批。把低于限度的样品移入复核盒。','<div class="dual">'+instrument+'<div class="paper"><b>'+unit+' '+name+' ≥ '+minimum.toFixed(2)+' mg</b>'+samples.map((n,i)=>'<p>'+n+'　'+(readings[i]??'未检测')+'</p>').join('')+rack('flag',0,'复核盒　'+(samples[S.flag?.[0]]||'＋'),'loadsocket')+'</div></div>',samples.map((t,i)=>sourceObj(i,tube(i,t),'tubeobj')).join('')+feed+(locked?'':btn('进样',()=>{if(sample!==0&&!go)return toast('请先用对照品建立参照。');run('进样扫描',()=>{let arr=readings.slice();arr[sample]=['参照已建立',A+' mg',B+' mg'][sample];update({results:arr})})},'muted',sample==null?'disabled':'')),commit('移交复核盒',readings.filter(Boolean).length===3&&S.flag?.[0]!=null,()=>check(S.flag[0]===(A<minimum?1:2),'甲 '+A+'，乙 '+B+' mg，复核 '+samples[S.flag[0]],'本项含量低于限度的批次进入调查。另一批仍需核对其余质量项目。','核对每份样品的计量单位和下限，再移交偏低的一批。')),'点击或拖动下方试管到进样口，完成检测后再用同一试管移入复核盒。','各批含量均为模拟数据，限度来自课程所存药典条目。')
}
function RLabel(){return forms[b]+' · '+(db.runs['2-'+b]?.steps[5]?.log.at(-1)||'已成型')}
function sorter(items,targets,truth,done,why,title,goal,footer=''){
 const pos=S.pos||[];
 let loose=order(items).filter(i=>pos[i]==null);
 const card=i=>sourceObj(i,items[i],'paperbit');
 const trays=targets.map((t,k)=>'<div class="basket">'+sink('bin'+k,'＋ '+t,i=>{if(i==null)return toast('先拿起一张标签');let a=pos.slice();a[i]=k;update({pos:a,held:null})},'drophead')+items.map((v,i)=>pos[i]===k?card(i):'').join('')+'</div>').join('');
 let moveToBasket=()=>document.querySelectorAll('.basket').forEach(n=>{let dest=n.querySelector('.drophead');n.dataset.bin=dest.dataset.to});
 handles.push(moveToBasket);
 const ready=items.every((_,i)=>pos[i]!=null);
 return sim(title,goal,'<div class="sortdesk"><div class="pending">'+(loose.map(card).join('')||'所有标签已放置，可移到另一栏调整。')+'</div><div class="baskets">'+trays+'</div></div>',footer+(review()?'':btn('重新铺开',()=>update({held:null,pos:[]}),'muted')),commit('封存图版',ready,()=>check(truth.every((v,i)=>v===pos[i]),items.map((t,i)=>t+' → '+targets[pos[i]]).join('，'),done,why)),'拖到相应栏位，或先点取一张标签，再点有加号的栏头。')
}
const proteinNames=['p38','ERK','JNK','IκBα','NF-κB'];
function mechanism(){
 app.style.removeProperty("--gain");if(j===0&&S.film?.[0]!=null)handles.push(()=>paintFilm(S.gain??25));else if(j===1)handles.push(()=>showBand(S.cursor??1));
 if(j===2)return sorter(proteinNames,['MAPK 变化','NF-κB 轴变化','另行标注'],[0,0,2,1,1],'p38、ERK 与 IκBα、NF-κB 的磷酸化变化支持通路关联。JNK 单独标注。因果必要性还需要额外证据。','按通路分配变化的节点，把模型比较缺乏显著差异的项目另放。','拼接信号图','用刚才观察的结果区分两条通路。把证据不足以标记逆转的信号单列。','模型对照差异未显著　'+R.steps[1]?.log.at(-1))
 let film=S.film?.[0],names=['正常','模型','高剂量'],inPlace=film!=null;
 let filmArt='<div class="film"><div><b>靶标</b>'+names.map(n=>'<b>'+n+'</b>').join('')+'</div>'+proteinNames.map((n,i)=>'<div><b>'+n+'</b>'+[.32,i===2?.32:.88,i===2?0:.4].map((op,k)=>op?'<i style="--shade:'+op+'"></i>':'<span>—</span>').join('')+'</div>').join('')+'</div>';
 if(j===0){
 return sim('观察磷酸化信号','把肠组织信号图版放上观片台，调节显示增益，让背景保持明亮且各条带都有层次。','<div class="dual">'+screen('透射观察台',sink('film',inPlace?filmArt:'＋ 装入图版',i=>update({held:null,film:[i??null]}),'filmholder'))+'<div class="paper">'+sourceObj(0,'<span class="mini-film"></span>热射病大鼠 · 图 5','filmobj')+'<p>质控标尺　<span id="contrast"></span></p>'+cap('图版以灰度示意论文报告的变化方向，空格表示该项未列入显著逆转结果。增益为教学显示参数。')+'</div></div>',dial('gain','显示增益',10,200,5,25,'%',paintFilm),commit('采集图版',inPlace,()=>{let k=S.gain??25;check(k>=80&&k<=110,k+'%','显示范围清晰。比较每一行的相对变化，条带只表达方向。','显示范围偏离教学标尺，请调节至“层次清晰”。')}),'调节至标尺提示层次清晰。示意图不用于灰度定量。','资料依据　Li 等，图 5。人工绘制的方向示意。')
 }
 return sim('比对模型与正常对照','逐行滑动读图尺，标记在模型与正常组之间缺少显著差异的那一行。','<div class="dual">'+screen('通路读片',filmArt)+'<div class="paper"><small>相对磷酸化 · 图 5 文字摘要</small><h3 id="signal"></h3><p id="compare"></p></div></div>',dial('cursor','读图尺',1,5,1,1,'行',showBand),commit('标记例外信号',true,()=>check(S.cursor===3,proteinNames[(S.cursor??1)-1],'JNK 的模型对照比较未达显著，区分家族归属和实际信号。','观察模型与正常组的比较。查找未出现显著升高的项目。')),'看右侧图注并核对两列强度。','示意条带不代表原始免疫印迹。')
}
function paintFilm(v){app.style.setProperty('--gain',v/100);document.querySelector('#contrast').textContent=v<80?'偏暗':v>110?'趋于饱和':'层次清晰'}
function showBand(v){document.querySelectorAll('.film>div').forEach((el,i)=>el.classList.toggle('band',i===v));document.querySelector('#signal').textContent=proteinNames[v-1];document.querySelector('#compare').textContent=v===3?'模型与正常组之间的差异未达显著。':'相对正常组，模型升高。高剂量组相对模型下降。'}
function indications(){
 if(j===1)return sorter(['大鼠运动性热射病 · 血清损伤指标','212 名成人 IBS-D 受试者 · 充分缓解应答率','外感风寒等所致感冒及相应胃肠表现'],['临床试验','动物研究','药典主治'],[1,0,2],'不同材料分别归档。IBS-D 的临床试验有特定入组标准，药典主治范围以品种正文为准。','回看试验人群、动物模型和药典条目的区别。','整理三类证据','为研究报告贴上证据来源，分别存入三个档案盒。','口服液临床试验　PMID 41297321')
 const id=S.case??0,seen=S.seen||[],m=S.marks||[],parts=patients[id][1].split(/[，。]/).filter(Boolean);
 const cases=patients.map(([n],i)=>btn(n+(seen.includes(i)?' ✓':''),()=>update({case:i}),'muted '+(id===i?'active':''))).join('');
 const pad='<div class="paper"><small>问诊室 · '+patients[id][0]+'</small><h3>就诊者自述</h3><p>'+parts[0]+'。</p>'+(seen.includes(id)?'<p>补充记录　'+parts.slice(1).join('，')+'。</p>':btn('追问伴随表现',()=>update({seen:[...seen,id]}),'muted'))+'</div>';
 return sim('查阅模拟门诊记录','逐份打开记录，追问伴随表现。把与药典主治相合的两份记录盖章，保留其余材料供讨论。','<div class="dual">'+pad+'<div class="paper"><small>药典条目摘要</small><h3>解表化湿，理气和中</h3><p>核对外感风寒、内伤湿滞或夏伤暑湿所致感冒，结合头痛昏重、胸膈痞闷、脘腹胀痛、呕吐泄泻等表现。</p><div class="seals">'+m.map(i=>'<b>'+patients[i][0]+'</b>').join('')+'</div></div></div>',cases+btn(m.includes(id)?'撤章':'盖章归入',()=>update({marks:m.includes(id)?m.filter(k=>k!==id):[...m,id]}),'seal',seen.includes(id)&&!review()?'':'disabled'),commit('归档病例',seen.length===4&&m.length===2,()=>check(same(m,[0,2]),m.map(i=>patients[i][0]).join('、'),'记录 17 和 31 的证候与症状相合。临床试验和药典条目分别存档。',patients.filter((_,i)=>m.includes(i)!==[0,2].includes(i)).map(p=>p[2]).join(' '))),'每份记录都要追问，既要观察胃肠症状，也要检查辨证背景。','教学模拟 · 仅核对药典文字范围。')
}
function safety(){
 let events=['首次服药','出现皮疹','药师接报','随访缓解'],times=['周二 08:00','周二 09:30','周二 10:00','周三 15:00'],pos=S.time||[];
 let chat='<div class="paper"><small>周三 16:00　/　药师 P07</small><h3>模拟来电 · PV-07</h3><p>昨天上午十点我接到电话。患者说她九点半开始起疹子、发痒。早上八点第一次服用藿香正气水。今天下午三点回访，皮疹已经缓解。</p></div>';
 if(!j)return sim('还原事件记录','从来电中提取时间，把四个事件拖到值班日志对应的时刻。','<div class="dual">'+chat+'<div class="paper">'+times.map((t,i)=>rack('time',i,t+'　'+(events[pos[i]]||'＋'),'loadsocket')).join('')+'</div></div>',[1,3,0,2].map(i=>sourceObj(i,events[i],'paperbit '+(pos.includes(i)?'used':''))).join(''),commit('登记时间线',pos.filter(i=>i!=null).length===4,()=>check(events.every((_,i)=>pos[i]===i),pos.map((k,i)=>times[i]+events[k]).join('，'),'用药早于症状出现，接报时点另记。时间先后提供关联线索。','请对照周三的回访时间，将服药、发疹和接报分开记录。')),'按药师来电时的日期区分今天和昨天。')
 const labels=['就诊标识','报告者','怀疑药品','发生事件'],values=['OP-17','P07','藿香正气水','瘙痒性皮疹'];
 if(j===1){
 const fields=S.fields||[],got=S.asked||[];
 const topics=['查询就诊单','核实报告者','查药品包装','追问事件'];
 return sim('追访并补全个例','查阅接诊资料，将查到的原始信息拖入个例报告的对应字段。','<div class="dual"><div class="paper">'+[2,0,3,1].map(i=>'<div class="labelrow">'+btn(topics[i],()=>update({asked:[...got,i]}),'muted',got.includes(i)?'disabled':'')+(got.includes(i)?sourceObj(i,values[i],'paperbit'):'')+'</div>').join('')+'</div><div class="paper"><small>个例报告　PV-07</small>'+labels.map((n,i)=>rack('fields',i,n+'　'+(values[fields[i]]||'＋'),'loadsocket')).join('')+'</div></div>','已录入 '+fields.filter(x=>x!=null).length+' / 4',commit('核对四要素',fields.filter(x=>x!=null).length===4,()=>check(labels.every((_,i)=>fields[i]===i),labels.map((n,i)=>n+' '+values[fields[i]]).join('，'),'四要素已补全。个例可追溯到具体患者、报告人、怀疑药品和事件。','OP 为就诊单标识，P 为报告药师编号。请重新核对四个字段。')),'个例四要素的作用是确保报告中的患者、报告者、药品和事件都可识别。')
 }
 const notes=['并用药','既往过敏史','处置经过','用药时间','症状转归'],flags=S.flags||[];
 return sim('签发随访任务','标记三项仍缺资料的字段，自动生成下一次随访清单。','<div class="dual">'+chat+'<div class="paper"><small>OP-17　/　疑似不良反应</small><h3>待补资料</h3>'+notes.map((t,i)=>btn((flags.includes(i)?'✓ ':'＋ ')+t,()=>update({flags:flags.includes(i)?flags.filter(k=>k!==i):[...flags,i]}),flags.includes(i)?'active':'muted',review()?'disabled':'')).join('')+'</div></div>','下次随访　'+flags.map(i=>notes[i]).join('、'),commit('保存模拟报告',flags.length===3,()=>check(same(flags,[0,1,2]),flags.map(i=>notes[i]).join('、'),'用药后出现皮疹，按疑似事件记录。仍需追访并用药、既往过敏史和处置经过。时间关联不足以确认因果。','对照来电记录，剔除已知的时间信息和转归。')),'随访仅针对个例中尚缺的信息。','本报告仅保存在本机，不发送给监管部门。')
}
route()



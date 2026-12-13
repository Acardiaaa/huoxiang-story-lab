
function quality(){
 const [marker,unit,wave,plates,name,limit,v1,v2]=qc[b],method=box('药典核对卡 · '+forms[b],'<div class="method"><span>'+marker+'峰</span><b>'+wave+' nm</b><span>理论板数 ≥ '+plates+'</span><b>'+unit+' '+name+' ≥ '+limit.toFixed(2)+' mg</b></div>'),from=cap(b===db.product?'来自制备台 · 两份教学模拟检测记录':'独立练习样品 · 可从上方切换剂型');
 if(j===0){
 let ws=[253,283,284,294,340],units=['每粒','每袋','每 mL'];
 return board('设置液相检测通道',from+'<div class="instrument hplc">'+art('vial')+'<div><small>HPLC　/　UV</small><h3>'+marker+'　'+(ws[S.w]||'---')+' nm</h3><p>'+(units[S.u]||'选择报告单位')+'</p></div></div>'+box('待测项目',name+' · 以'+marker+'峰检查系统适用性'+methodBook())+hint('可查阅品种项下的含量测定，切换剂型后限度、指标和方法同步改变。'),'配置本品指定峰的检测波长，并匹配成品报告的计量单位。','<h3>检测波长 / nm</h3>'+options(ws,0,'w','tight')+'<h3>报告单位</h3>'+options(units,0,'u','tight'),submit('保存检测方法',S.w!=null&&S.u!=null,()=>{let why=forms[b]+'按'+marker+'峰核对 '+wave+' nm，含量单位为'+unit+'。';check(ws[S.w]===wave&&units[S.u]===unit,ws[S.w]+' nm，'+units[S.u],why,why)}),'检索具体品种的含量测定。需要时展开方法对照表，先核对指标成分。')
 }
 if(j===1){
 let vals=[plates+340,plates-80,plates,plates-400],a=vals.map((_,i)=>'序列 '+'ABCD'[i]);
 return board('筛查检测序列',method+box('模拟仪器日志 · '+marker+'峰',bars(a,vals,S.pick)+efficiency(plates,marker))+from,'按理论板数要求，勾选可继续判读的两组序列。',options(a,2),selectStep(a,[0,2],'A 和 C 达到要求。理论板数恰好等于限度时也满足本项规定。','核对限度的等号。先筛查系统适用性，再看供试品含量。','签入序列',2),'某次测定的系统适用性存疑时，先复核仪器和方法。')
 }
 let choices=['甲批','乙批'],k=v1<limit?0:1;
 return board('签发单项复核单',method+box('模拟含量报告 · '+unit+' / mg',bars(choices,[v1,v2])+cap('两份结果均来自系统适用性达标序列。'))+from,'把低于该项限度的批次送入偏差调查。',options(choices),selectStep(choices,k,choices[k]+'低于 '+limit.toFixed(2)+' mg，进入复核。另一批满足本项要求，整批放行还需其余项目结果。','对比报告单位和下限，选择含量低于下限的批次。','送交复核'),'这里检查单项含量，完整放行需要综合全部质量标准。')
}
const pathway=['p38','ERK','JNK','IκBα','NF-κB'];
function bins(items,labels,target,desc,why,cl=''){
 let v=S.bin||[];
 let group='<div class="sort '+cl+'">'+items.map((n,i)=>'<div><strong>'+n+'</strong><div class="tabs">'+labels.map((a,k)=>btn(a,()=>{let z=v.slice();z[i]=k;update({bin:z})},k===v[i]?'active '+(review()?'right':S.wrong&&k!==target[i]?'error':''):'',review()?'disabled':'')).join('')+'</div></div>').join('')+'</div>';
 return [group,submit('核对归类',items.every((_,i)=>v[i]!=null),()=>check(target.every((n,i)=>n===v[i]),items.map((n,i)=>n+' → '+labels[v[i]]).join(' / '),desc,why))]
}
function mechanism(){
 const ctx=hint('运动性热射病大鼠 · 藿香正气滴丸预干预 · 肠组织蛋白');
 if(!j){
 let [ch,cta]=bins(pathway,['MAPK','NF-κB 轴'],[0,0,0,1,1],'p38、ERK、JNK 属于 MAPK 家族。IκBα 是 NF-κB 的抑制蛋白。','留意 IκBα 与 NF-κB 的调控关系，也要区分通路归属与是否出现显著变化。');
 return board('整理信号通路',ctx+ch,'先按所属信号系统分类。点击每行的通路名，把五个检测对象分到两组。',box('归档进度',(S.bin||[]).filter(i=>i!=null).length+' / 5　已归类'),cta,'蛋白归入一个家族，并不意味着同一家族各成员变化一致。')
 }
 let panel=box('磷酸化蛋白 / 总蛋白 · 文献图 5 方向摘要','<div class="protein"><b>靶标</b><b>模型 vs 正常</b><b>高剂量 vs 模型</b>'+pathway.map((n,i)=>'<b>'+n+'</b><span>'+(i===2?'差异未显著':'↑')+'</span><span>'+(i===2?'—':'↓')+'</span>').join('')+'</div>'+cap('— 表示该项未列入论文正文的显著逆转结果。'));
 let d=['干预伴随 MAPK 与 NF-κB 部分节点磷酸化下降','MAPK 全部分支在两组比较中同步改变','NF-κB 的变化是多器官保护的必要条件'];
 return j===1?board('定位例外信号',ctx+panel,'在 MAPK 家族中，选出缺少“模型显著升高、干预后降低”这一组证据的成员。',options(pathway.slice(0,3)),selectStep(pathway,2,'JNK 在模型与对照间的磷酸化差异未达显著。p38 与 ERK 的变化不能代表整个 MAPK 家族。','逐行对照两次比较。JNK 的模型对照结果与另两者不同。','标记例外')):board('给机制图加图注',ctx+panel,'仅根据这些组间变化，选定图注的结论强度。',options(d),selectStep(d,0,'检测结果支持两条通路部分节点与干预相关。必要性需要阻断、救援等额外因果证据。','检查 JNK 的例外以及研究是否测过通路必要性。','归档图注'))
}
function indications(){
 if(!j){let [body,cta]=bins(patients.map(p=>p[0]+'　'+p[1]),['符合条目','证据另列'],[0,1,0,1],'记录 17 与 31 的证候和症状均与条目相合。其余记录需另据证候与研究资料研判。','逐项比较。'+patients.filter((_,i)=>S.bin?.[i]!==[0,1,0,1][i]).map(p=>p[2]).join(' '));
 return board('核对模拟门诊记录',body,'把能与药典“功能与主治”对应的两份记录分出，其余资料另列。',box('条目摘要','解表化湿，理气和中。关注外感风寒、内伤湿滞或夏伤暑湿所致感冒及相应胃肠表现。')+hint('教学模拟，仅核对文字范围。'),cta,'胃肠症状相似时，再核对证候和疾病背景。')}
 let [body,cta]=bins(['运动性热射病大鼠，血清 CK 与 ALT 等改变。','成人 IBS-D，口服液与安慰剂随机双盲比较，观察第 4 周充分缓解应答。','外感风寒等所致感冒，出现头痛昏重、胸膈痞闷、呕吐泄泻等。'],['药典主治','临床试验','动物研究'],[2,1,0],'成人 IBS-D 研究提供了特定人群的临床试验证据。药典主治与动物机制分别记录。','先看研究对象是人群、动物还是品种正文，再判断可写入的栏目。');
 return board('把证据放回出处',body,'为每一条证据选择归档位置。',box('研究简报','一项 212 人多中心试验报告，口服液组与安慰剂组第 4 周充分缓解应答率之差为 0.29（95% CI 0.14～0.43）。')+hint('PMID 41297321 · 特定受试人群及试验条件'),cta)
}
function safety(){
 let items=['首次服用藿香正气水','出现瘙痒性皮疹','药师收到电话并登记','随访记录皮疹缓解'],time=['周二 08:00','周二 09:30','周二 10:00','周三 15:00'];
 let file=box('模拟来电记录 · PV-07','<p>“我是门诊药师秦某，工号 P07。昨天上午十点接到电话，有位患者说九点半起疹子、发痒。她早上八点第一次服用藿香正气水。今天下午三点回访时说皮疹缓解了。”</p>'+cap('登记时点为周三 16:00。人名、工号和事件均为虚构。'));
 if(!j){let v=S.seq||[],order=[1,3,0,2];return board('重建事件时间线',file+'<div class="timeline">'+time.map((t,i)=>'<div><b>'+t+'</b><span>'+(items[v[i]]||'待归入')+'</span></div>').join('')+'</div>','按先后顺序逐条点击事件。可在提交前撤回。','<div class="opts">'+order.map(k=>btn(items[k],()=>update({seq:[...v,k]}),'option',review()||v.includes(k)?'disabled':'')).join('')+'</div>'+(review()?'':btn('撤回上一步',()=>update({seq:v.slice(0,-1)}),'link')),submit('锁定时间线',v.length===4,()=>check(v.every((a,i)=>a===i),v.map(i=>items[i]).join(' → '),'首次服用早于皮疹出现，药师接报时间晚于发生时间。先后关系是评价线索。','先区分昨天用药和发疹的时刻，再放置电话和随访。')),'接报、发病和回访是三个时间点。')}
 if(j===1){
 let labels=['就诊流水号','药品批号','并用药清单','处理经过'];
 return board('确认个例四要素',file+box('报告草稿','报告者　药师 P07<br>患者　某患者<br>怀疑药品　藿香正气水<br>事件　瘙痒性皮疹'),'从接诊系统补取哪条信息，能使缺失的最低报告要素变得可识别？',options(labels),selectStep(labels,0,'模拟就诊流水号 OP-17 可关联到具体患者。批号、并用药、处置和转归也应尽量补充。','四要素是可识别患者、可识别报告者、怀疑药品和事件。先定位缺失要素。','补齐报告'))
 }
 let a=['服药后出现皮疹，按疑似事件记录并跟进','皮疹缓解，因果关系判为肯定','说明书已列皮疹，个例归入已证实反应'];
 return board('复核报告用语',file+box('核对记录','门诊流水号 OP-17 · 说明书范本列有皮疹、瘙痒。并用药、既往过敏史及具体处置情况待补充。'),'在当前信息下，选择合适的报告摘要。',options(a),selectStep(a,0,'该事件有时间关联，需补问并用药、既往过敏史和处置情况。记录为疑似事件，继续随访。','说明书信息反映既往报告，个体因果评价还要核对其他解释。','封存模拟报告'),'这里只生成课堂记录，实际报告由相应责任主体按规定办理。')
}



function methodBook(){
 return '<details '+(S.lookup?'open':'')+' ontoggle="if(this.isConnected)S.lookup=this.open"><summary>翻阅药典 · 四种制剂含量测定对照</summary><table class="ref-table"><thead><tr><th>品种</th><th>指标峰</th><th>波长</th><th>单位</th></tr></thead><tbody>'+qc.map(([n,u,w],i)=>'<tr class="'+(i===b?'on':'')+'"><td>'+forms[i].slice(4)+'</td><td>'+n+'</td><td>'+w+' nm</td><td>'+u+'</td></tr>').join('')+'</tbody></table>'+cap('仅列本次考核项目。藿香正气口服液中，橙皮苷与厚朴酚类的检测波长各有规定。')+'</details>'
}

function efficiency(plates,marker){
 const N=S.N??plates,lo=Math.floor(plates*.4),hi=plates*2;
 handles.push(()=>{
 const input=document.querySelector('#plates');if(!input)return;
 function trace(){
 const n=+input.value;S.N=n;save();
 const width=1100/Math.sqrt(n);
 let d=Array.from({length:501},(_,i)=>i+','+(99-84*Math.exp(-.5*((i-226)/width)**2)-54*Math.exp(-.5*((i-274)/width)**2))).join(' ');
 document.querySelector('#trace').setAttribute('points',d);
 document.querySelector('#readN').textContent=n+' · '+(n>=plates?'达到下限':'低于下限');
 }
 input.oninput=trace;trace();
 });
 return '<details class="trial" '+(S.tryN?'open':'')+' ontoggle="if(this.isConnected)S.tryN=this.open"><summary>自由试验 · 改变理论板数，观察峰形</summary><svg class="simtrace" viewBox="0 0 500 105"><polyline id="trace" fill="none" stroke="#25765b" stroke-width="2.4"/></svg><div class="calc"><label for="plates">理论板数</label><input id="plates" type="range" min="'+lo+'" max="'+hi+'" step="10" value="'+N+'"><b id="readN"></b></div>'+cap('教学模拟 · 固定保留时间和峰高，峰宽按理论板数平方根的倒数变化。观察相邻峰的重叠。滑块不改变上方序列的实测设定。')+'</details>'
}


route();

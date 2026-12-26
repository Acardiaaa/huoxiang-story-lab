"use strict";

const proteinNames = ['p38','ERK','JNK','IκBα','NF-κB'];
const caseMatches = [0,2];

// Only the study UI calls this. Keep hints tied to the current specimen and step.
function stationGuide(){
  if(c===3){
    const [marker,unit,wave,limit,,minimum] = qc[b];
    if(j===0)return [
      '查表找到'+forms[b]+'的'+marker+'，用快捷键或滑杆设为 '+wave+' nm。',
      '同一成分在不同制剂中的测定条件可能不同。观察峰高，再按该制剂的药典方法设定。'
    ];
    if(j===1){
      const values=S.results||[];
      return [
        !values.some(v=>v<limit)?'先在 N 低于 '+limit+' 时试运行，留下宽峰作比较。':
        !values.some(v=>v>=limit)?'将 N 提到 '+limit+' 或以上，再次试运行。':
        '点选达标记录，确认峰形变窄后启用序列。',
        '理论板数 N 衡量柱效。保留时间相同时，N 越大，峰越窄。真实检验还需核对其他适用性要求。'
      ];
    }
    return [
      S.results?.filter(Boolean).length===3?'比较甲、乙两批'+unit+'的含量，点选低于 '+minimum.toFixed(2)+' mg 的一批。':'启动连续进样，观察对照品、甲批和乙批的读数依次出现。',
      '对照品建立参照。单项含量偏低需要复核，单项达标也不能直接放行整批。'
    ];
  }
  if(c===4)return [
    [S.film?.[0]==null?'点图版装片，再调节增益。':'调到标尺显示“层次清晰”，观察模型组条带。','显示增益只影响观察效果。太暗或过亮都会掩盖组间差别。'],
    ['点选条带，找出模型组与正常组颜色接近、图注未报告显著差异的那一行。','判断差异要结合论文统计结果。示意条带只能帮助观察方向。'],
    ['点栏头归档橙框标签。先找出模型对照差异未显著的信号，放到“另行标注”。','JNK 属于 MAPK 家族，但本次比较未见显著差异。归类时要看这项研究实际观察到了什么。']
  ][j];
  if(c===5)return j===0?
    ['点开四份记录看伴随症状，给符合条目的两份盖章。','先辨外感证候，再核对胃肠表现。单有腹泻或恶心不足以判断。']:
    ['看每张材料的研究对象和来源，再点对应档案盒。','动物实验、人群试验和药典条目回答的问题不同。研究结论不能自动扩充药典主治。'];
  if(c===6)return [
    ['按时间先后点选事件。从周二首次服药开始，最后是周三随访。','症状出现、药师接报是两个独立时点。时间先后能提示关联，不能证明因果。'],
    ['按高亮栏的要求点选资料。OP 对应就诊者，P 对应报告药师。','有效个例至少需要可识别的患者和报告者，以及怀疑药品和发生事件。'],
    ['对照来电，先排除已知的用药时间和症状转归，再选择三项追问。','了解并用药、过敏史和处置经过，可帮助评估其他原因和后续变化。']
  ][j];
}

// Move the real destination into place after the synchronous redraw. No blocking timer.
function landItem(origin,changes,destination){
  const start=app.querySelector(origin)?.getBoundingClientRect();
  update(changes);
  const item=app.querySelector(destination);
  if(!start||!item?.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const end=item.getBoundingClientRect();
  const dx=start.left-end.left+(start.width-end.width)/2;
  const dy=start.top-end.top+(start.height-end.height)/2;
  item.animate([
    {transform:'translate('+dx+'px,'+dy+'px) rotate(-6deg) scale(.76)',opacity:.25},
    {transform:'translate('+dx*.38+'px,'+(dy*.4-18)+'px) rotate(4deg) scale(1.06)',opacity:1},
    {transform:'translateY(3px) scale(.97)',offset:.85},
    {transform:'none'}
  ],{duration:310,easing:'ease-out'});
}

function misplaced(target,hint){
  (S.log??=[]).push("△ "+hint);
  save();
  const item=app.querySelector(target);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    item?.animate?.([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:125,iterations:2});
  }
  cueSound('miss');
  toast(hint);
}

function methodBook(){
  return '<details '+(S.lookup?'open':'')+' ontoggle="if(this.isConnected)S.lookup=this.open">'+
    '<summary>查药典 · 四种制剂对照</summary><table class="ref-table"><thead><tr><th>品种</th><th>指标峰</th><th>波长</th><th>单位</th></tr></thead><tbody>'+
    qc.map(([n,u,w],i)=>'<tr class="'+(i===b?'on':'')+'"><td>'+forms[i].slice(4)+'</td><td>'+n+'</td><td>'+w+' nm</td><td>'+u+'</td></tr>').join('')+
    '</tbody></table>'+cap('仅列本次项目。口服液中橙皮苷与厚朴酚类的检测波长各有规定。')+'</details>';
}

function quality(){
  const [marker,unit,wave,limit,name,minimum,A,B]=qc[b],locked=review();
  const N=S.N??Math.round(limit*.65);
  const sample=S.loader?.[0],samples=['对照品','甲批','乙批'],readings=S.results||[];
  const graph='<svg class="plot" viewBox="0 0 500 190" role="img" aria-label="模拟色谱图"><defs><pattern id="grid" width="25" height="20" patternUnits="userSpaceOnUse"><path d="M0 0H25V20" fill="none" stroke="#41665f"/></pattern></defs><rect width="500" height="160" fill="url(#grid)"/><g id="waveform"></g><text x="4" y="180">0</text><text x="362" y="180">相对保留位置 →</text></svg>';
  const low=readings.findLast(x=>x<limit),high=readings.findLast(x=>x>=limit);
  const ready=n=>low!=null&&high!=null&&readings.includes(n);
  function paint(){
    const ww=j?wave:S.w??260, nn=j===1?S.N??N:j===2?R.steps[1]?.N??limit:limit;
    const response=115*Math.exp(-(((ww-wave)/17)**2));
    const relative=j===2&&sample?([0,A,B][sample]/minimum):1;
    function peaks(n,color){
      const spread=10*Math.sqrt(limit/n);
      return curve([[90,32,5],[210,response*relative,spread],[255,response*.61,spread*1.1],[410,28,10]],color);
    }
    const compare=j===1?(nn>=limit?low:high):null;
    document.querySelector('#waveform').innerHTML=(compare==null?'':'<g stroke-dasharray="5 4">'+peaks(compare,'#ffc773')+'</g>')+peaks(nn,'#82ecbd');
    document.querySelector('#lcd').textContent=ww+' nm　N '+nn+(j===2?'　'+(samples[sample]||'待进样'):'');
    if(j===1){
      document.getElementById('qcCompare').textContent=compare==null?'调节 N，观察相邻两峰的宽度。':'黄虚线为 N = '+compare+' 的记录，绿实线为当前设置。';
      document.getElementById('qcState').textContent=readings.includes(nn)?'当前设置已试运行':'当前设置待试运行';
      if(!locked)document.querySelector('.submit').disabled=!ready(nn);
    }
  }
  handles.push(paint);
  const instrument=screen('液相色谱仪　/　UV','<div class="scope"><div id="lcd"></div>'+graph+'</div>'+
    (j===1?'<p class="caption" id="qcCompare"></p>':cap(j===2?'峰形为示意，含量以模拟检验记录为准。':'模拟信号强度随检测波长变化。')));
  if(j===0){
    const transferred=session().product===b;
    const made=isStudy()?db.extract?.practice?.[b]:session().runs['2-'+b];
    const source=transferred?'制备台移交 · '+esc(made?.steps[5]?.log?.at(-1)||'已成型'):'独立领取的练习样品';
    const shortcuts=locked?'':[...new Set(qc.map(v=>v[2]))].sort((a,b)=>a-b).map(n=>
      btn(n+' nm',()=>update({w:n}),'muted')).join('');
    return sim('调谐检测器','观察'+marker+'的信号变化，按本品的测定方法锁定波长。',
      '<div class="dual">'+instrument+'<div class="paper">'+art(['bottle','bottle','pill','capsule'][b])+'<h3>'+forms[b]+'</h3><p>'+source+'</p><p>报告项目　'+name+' / '+unit+'</p>'+methodBook()+'</div></div>',
      dial('w','检测波长',240,360,1,260,'nm',paint)+shortcuts,
      commit('锁定方法',true,()=>check(S.w===wave,(S.w??260)+' nm',forms[b]+'检测'+marker+'使用 '+wave+' nm。','当前检测器设置与方法不一致。打开药典对照，核对本品及成分。')),
      '点击“查药典”核对本品与指标峰。可用滑杆或常用波长按钮试调。','药典教学摘录 · 常用波长可直接点选。');
  }
  if(j===1){
    const slot=(v,label)=>btn('<span>'+label+'</span><b>'+(v==null?'待采集':'N = '+v)+'</b>',()=>update({N:v}),'qc-trial',v==null||locked?'disabled':'');
    return sim('验证系统适用性','低于限度和达到限度时各试运行一次，比较峰形后选择启用的设置。',
      '<div class="dual">'+instrument+'<div class="paper"><small>系统适用性 · '+marker+'峰</small><h3>理论板数 ≥ '+limit+'</h3>'+
      slot(low,'低于限度')+slot(high,'达到限度')+'<p id="qcState" role="status"></p>'+cap('点记录可恢复读数。真实检验中，理论板数由色谱图测得。')+'</div></div>',
      dial('N','模拟柱效',limit*.4,limit*2,10,N,'',paint)+(locked?'':btn('对照品试运行',()=>run('扫描对照品',()=>update({results:[...new Set([...readings,S.N??N])]}),650),'muted')),
      commit('启用当前序列',ready(N),()=>check((S.N??N)>=limit,'N = '+readings.join('、')+'，启用 '+(S.N??N),'当前理论板数达到本项要求，进入样品检测。','当前 N 低于下限。点选达标记录可恢复设置。')),
      '保留时间相同时，理论板数越大，峰越窄。对照实线和虚线观察变化。','试运行可重复，启用前需验证当前设置。');
  }
  // Scan one tube or queue missing tubes. Each completed reading survives navigation.
  function scan(queue){
    const [id,...rest]=queue;
    if(id!==0&&!S.results?.[0])return toast('请先用对照品建立参照。');
    update({loader:[id],held:null});
    run('进样扫描 · '+samples[id],()=>{
      const arr=(S.results||[]).slice();
      arr[id]=['参照已建立',A.toFixed(2)+' mg',B.toFixed(2)+' mg'][id];
      update({results:arr});
      if(rest.length)scan(rest);
    },700);
  }
  const pending=[0,1,2].filter(i=>readings[i]==null);
  const flag=S.flag?.[0];
  function mark(id){
    if(id===0)return toast('对照品用于建立参照，请选择待复核的样品。');
    if(id!=null&&!readings[id])return toast('请先检测该批。');
    if(id===flag||id==null)return update({flag:[null],held:null});
    landItem('[data-from="'+id+'"]',{flag:[id],held:null},'[data-to="flag0"] .tube');
  }
  const rows=[1,2].map(id=>{
    const width=readings[id]?Math.min(100,[0,A,B][id]/minimum*75):0;
    return btn('<b>'+samples[id]+'</b><span class="qc-bar"><i style="width:'+width+'%"></i></span><span>'+
      (readings[id]||'待测')+'</span><b>'+(flag===id?'✓ 复核':'选取')+'</b>',()=>mark(id),'qc-row',
      'aria-pressed="'+(flag===id)+'" '+(locked||!readings[id]?'disabled':''));
  }).join('');
  const tubes=samples.map((t,id)=>btn(tube(id,t+(readings[id]?' ✓':'')),()=>scan([id]),'object tubeobj'+(sample===id?' picked':''),
    'data-from="'+id+'" '+(locked?'disabled':''))).join('');
  return sim('序列进样与复核','先测对照品，再测甲、乙两批。点选低于限度的批次移入复核盒。',
    '<div class="dual">'+instrument+'<div class="paper"><small>含量记录 · '+unit+'</small><h3>'+name+' ≥ '+minimum.toFixed(2)+' mg</h3>'+
    '<p>对照品　'+(readings[0]?'参照已建立':'待测')+'</p>'+rows+
    sink('flag0','复核盒　'+(flag?tube(flag,samples[flag]):'＋ 选择批次'),mark,'loadsocket')+cap('竖线标出含量下限。点读数或拖入试管均可选取。')+'</div></div>',
    tubes+(locked?'':pending.length?btn('连续进样 · '+pending.length+' 支',()=>scan(pending),'muted'):'全部检测完成'),
    commit('移交复核盒',!pending.length&&flag>0,()=>check(flag===(A<minimum?1:2),'甲 '+A+'，乙 '+B+' mg，复核 '+samples[flag],'本项含量低于限度的批次进入调查。另一批仍需核对其余质量项目。','核对每份样品的计量单位和下限，再移交偏低的一批。')),
    '点试管可单独进样。连续进样自动扫描尚未检测的样品，再由你判断需要复核的批次。','各批含量均为模拟数据，限度来自课程所存药典条目。');
}

function sorter(items,targets,truth,done,why,title,goal,footer=''){
  const pos=S.pos||[],loose=order(items).filter(i=>pos[i]==null);
  const selected=review()?null:S.held??loose[0];
  function move(k,i=selected){
    if(i==null||review())return;
    if(isStudy()&&k!==truth[i]){
      const hints=c===4?
        ['p38 与 ERK 属于同一组激酶。','ERK 的磷酸化变化与 p38 同属一条通路。','注意 JNK 的模型对照差异。','IκBα 是调节 NF-κB 的节点。','核对栏头的通路名称。']:
        ['研究对象是大鼠。','受试者是成人。','核对药典列出的主治。'];
      return misplaced('[data-to="bin'+k+'"]',hints[i]);
    }
    if(k===pos[i])return;
    const next=pos.slice();
    next[i]=k;
    const card='[data-from="'+i+'"]';
    landItem(card,{pos:next,held:null},card);
    if(isStudy())cueSound('ok');
  }
  // Highlight the next loose label without persisting a choice on the user's behalf.
  const card=i=>btn(items[i],()=>update({held:i}),'object paperbit'+(selected===i?' picked':''),
    'data-from="'+i+'" aria-pressed="'+(selected===i)+'" '+(review()?'disabled':''));
  const trays=targets.map((t,k)=>'<div class="basket" data-bin="bin'+k+'">'+
    sink('bin'+k,'＋ '+t,id=>move(k,id??selected),'drophead')+
    items.map((v,i)=>pos[i]===k?card(i):'').join('')+'</div>').join('');
  const status=!loose.length?'已归档全部标签':(items.length-loose.length)+' / '+items.length+' 已归档';
  return sim(title,goal,'<div class="sortdesk">'+
    (loose.length?'<div class="pending">'+loose.map(card).join('')+'</div>':'')+
    '<div class="baskets">'+trays+'</div></div>',
    '<b>'+status+'</b>　'+footer+(review()?'':btn('重新铺开',()=>update({held:null,pos:[]}),'muted')),
    commit('封存图版',!loose.length,()=>check(truth.every((v,i)=>v===pos[i]),items.map((t,i)=>t+' → '+targets[pos[i]]).join('，'),done,why)),
    '点栏头收下橙框标签，下一张会自动选中。点其他标签可改选，也可直接拖动。','点栏头放入橙框标签，或把标签拖到栏内。归档后仍可调整。');
}

function mechanism(){
  const inPlace=S.film?.[0]!=null;
  if(j===2)return sorter(proteinNames,['MAPK 变化','NF-κB 轴变化','另行标注'],[0,0,2,1,1],
    'p38、ERK 与 IκBα、NF-κB 的磷酸化变化支持通路关联。JNK 单独标注。因果必要性还需要额外证据。',
    '按通路分配变化的节点，把模型比较缺乏显著差异的项目另放。','拼接信号图','根据读片结果，将有变化的信号分入两条通路。模型对照差异未达显著的信号单列。',
    R.steps[1]?'读片标记　'+esc(R.steps[1].log.at(-1)):'图 5 摘要 · JNK 的模型对照差异未显著');
  const filmArt='<div class="film hx-film"><div><b>靶标</b><b>正常</b><b>模型</b><b>高剂量</b></div>'+
    proteinNames.map((n,i)=>{
      const row='<b>'+n+'</b>'+[.32,i===2?.32:.88,i===2?0:.4].map(op=>op?'<i style="--shade:'+op+'"></i>':'<span>—</span>').join('');
      return j===0?'<div>'+row+'</div>':btn(row,()=>update({cursor:i+1}),'hx-band','aria-label="比对 '+n+'" '+(review()?'disabled':''));
    }).join('')+'</div>';
  if(j===0){
    const load=()=>{if(!inPlace)landItem('.mini-film',{held:null,film:[0]},'.hx-film')};
    handles.push(()=>paintFilm(S.gain??25));
    const specimen=btn('<span class="mini-film"></span>热射病大鼠 · 图 5　'+(inPlace?'✓ 已装片':'装片'),load,'object filmobj','data-from="0" '+(review()||inPlace?'disabled':''));
    return sim('观察磷酸化信号','点图版装片，调节显示增益，使背景明亮且条带层次清晰。',
      '<div class="dual">'+screen('透射观察台',inPlace?'<div class="hx-negative">'+filmArt+'</div>':sink('film','＋ 装入图版',load,'filmholder'))+
      '<div class="paper">'+specimen+'<p>质控标尺　<b id="contrast" role="status"></b></p><div class="gain-scale"><i></i></div>'+
      cap('图版按论文报告的方向绘制。横线表示该项未列入显著逆转结果。')+'</div></div>',
      dial('gain','显示增益',10,200,5,25,'%',paintFilm),
      commit('采集图版',inPlace,()=>{const k=S.gain??25;check(k>=80&&k<=110,k+'%','显示范围清晰。比较每一行的相对变化，条带只表达方向。','请调节增益，直到标尺显示“层次清晰”。')}),
      '将标尺指针移到绿色区。示意图不可用于灰度定量。','资料依据　Li 等，图 5。增益为教学显示参数。');
  }
  handles.push(()=>showBand(S.cursor??1));
  return sim('比对模型与正常对照','点选图中各行，结合图注，标记模型组与正常组未见显著差异的信号。',
    '<div class="dual">'+screen('通路读片',filmArt)+'<div class="paper"><small>相对磷酸化 · 图 5 文字摘要</small><h3 id="signal"></h3><p id="compare" aria-live="polite"></p></div></div>',
    dial('cursor','读图尺',1,5,1,1,'行',showBand),
    commit('标记例外信号',true,()=>check(S.cursor===3,proteinNames[(S.cursor??1)-1],'JNK 的模型对照比较未达显著，区分家族归属和实际信号。','观察模型与正常组的比较。查找未出现显著升高的项目。')),
    '点击任意条带行或滑动读图尺，核对图注和两列强度。','示意条带不代表原始免疫印迹。');
}

function paintFilm(v){
  app.style.setProperty('--gain',v/100);
  document.querySelector('.gain-scale i').style.left=(v-10)/190*100+'%';
  document.querySelector('#contrast').textContent=v<80?'偏暗':v>110?'趋于饱和':'层次清晰';
}
function showBand(v){
  document.querySelectorAll('.hx-band').forEach((el,i)=>{
    el.classList.toggle('band',i+1===v);
    el.setAttribute('aria-pressed',i+1===v);
  });
  document.querySelector('#signal').textContent=proteinNames[v-1];
  document.querySelector('#compare').textContent=v===3?'模型与正常组之间的差异未达显著。':'相对正常组，模型升高。高剂量组相对模型下降。';
}

function indications(){
  if(j===1)return sorter(['大鼠运动性热射病 · 血清损伤指标','212 名成人 IBS-D 受试者 · 充分缓解应答率','外感风寒等所致感冒及相应胃肠表现'],
    ['临床试验','动物研究','药典主治'],[1,0,2],
    '不同材料分别归档。IBS-D 的临床试验有特定入组标准，药典主治范围以品种正文为准。',
    '核对试验人群、动物模型和药典条目的区别。','整理三类证据','按研究对象和来源把材料分别归档。','口服液临床试验　PMID 41297321');
  const seen=S.seen||[],m=S.marks||[];
  function toggle(i){
    const card='.hx-case:nth-child('+(i+1)+')';
    if(!seen.includes(i)){
      update({seen:[...seen,i]});
      app.querySelector(card)?.classList.add('unfold');
      return;
    }
    if(m.includes(i))return update({marks:m.filter(k=>k!==i)});
    if(m.length>=2)return toast('已选两份，请点已盖章的记录撤章后再选。');
    update({marks:[...m,i]});
    app.querySelector(card)?.classList.add('imprint');
  }
  const cards=patients.map(([n,text,why],i)=>{
    const read=seen.includes(i),sealed=m.includes(i);
    return btn('<b>'+n+'</b><span>'+ (read?text:text.split('，')[0]+'…')+'</span>'+
      (review()?'<small>'+why+'</small>':'')+
      '<strong>'+(sealed?review()?'已盖章':'已盖章 · 撤章':read?review()?'留待讨论':'盖章归入':'追问伴随表现')+'</strong>',
      ()=>toggle(i),'hx-case'+(sealed?' sealed':''),'aria-pressed="'+sealed+'" '+(review()?'disabled':''));
  }).join('');
  const ref='<div class="paper hx-indications"><b>药典主治摘要</b>　外感风寒、内伤湿滞或夏伤暑湿所致感冒，结合头痛昏重、胸膈痞闷、脘腹胀痛、呕吐泄泻等表现。</div>';
  return sim('查阅模拟门诊记录','点开四份记录追问，再点一次给符合药典主治的两份盖章。',
    ref+'<div class="hx-cases">'+cards+'</div>',
    '<b>已追问 '+seen.length+' / 4　·　已盖章 '+m.length+' / 2</b>',
    commit('归档病例',seen.length===4&&m.length===2,()=>check(same(m,caseMatches),m.map(i=>patients[i][0]).join('、'),
      '记录 17 和 31 的证候与症状相合。临床试验和药典条目分别存档。',
      patients.filter((_,i)=>m.includes(i)!==caseMatches.includes(i)).map(p=>p[2]).join(' '))),
    '同时核对感冒的证候和胃肠表现。点已盖章的记录可以撤章。','教学模拟 · 仅核对药典文字范围。');
}

// Tap a note to fill the next open field, or drag it into a specific field.
function reportFields(key,labels,values,displayOrder,sources=[]){
  const slots=S[key]||[];
  const next=labels.findIndex((_,i)=>slots[i]==null);
  function place(i,id){
    if(i<0||review())return;
    const to='[data-to="'+key+i+'"]';
    if(isStudy()&&id!=null&&id!==i){
      const hints=key==='time'?['注意服药在发疹之前。','发疹和药师接报是两个时点。','药师在周二上午十点接报。','留意回访发生在哪一天。']:
        ['OP 来自就诊单。','P 是药师签名。','包装记录了怀疑药品。','症状记录对应发生事件。'];
      return misplaced(to,hints[id]);
    }
    const changes={[key]:transfer(slots.slice(),i,id),held:null};
    if(id==null)return update(changes);
    landItem('[data-from="'+id+'"]',changes,to+' b');
  }
  const notes=displayOrder.map(id=>{
    const used=slots.includes(id);
    const label=(sources[id]?'<small>'+sources[id]+'</small>':'')+'<b>'+values[id]+(used?' ✓':'')+'</b>';
    return btn(label,()=>used?place(slots.indexOf(id),null):place(next,id),'object paperbit hx-note'+(used?' stored':''),
      'data-from="'+id+'" '+(review()?'disabled':''));
  }).join('');
  const fields=labels.map((label,i)=>{
    const filled=slots[i]!=null;
    return sink(key+i,'<span>'+label+'</span><b>'+(filled?values[slots[i]]:'＋')+'</b>',
      id=>place(i,id),'loadsocket hx-field'+(i===next?' awaiting':'')+(filled?' entered':''));
  }).join('');
  return {notes:'<div class="hx-notes">'+notes+'</div>',fields:'<div class="hx-fields">'+fields+'</div>',ready:next===-1};
}

function safety(){
  const events=['首次服药','出现皮疹','药师接报','随访缓解'],times=['周二 08:00','周二 09:30','周二 10:00','周三 15:00'],pos=S.time||[];
  const chat='<div class="paper"><small>周三 16:00　/　药师 P07</small><h3>模拟来电 · PV-07</h3><p>昨天上午十点我接到电话。患者说她九点半开始起疹子、发痒。早上八点第一次服用藿香正气水。今天下午三点回访，皮疹已经缓解。</p></div>';
  if(j===0){
    const {notes,fields,ready}=reportFields('time',times,events,[1,3,0,2]);
    return sim('还原事件记录','按先后顺序点选事件，补全值班日志。',
      '<div class="dual">'+chat+'<div class="paper"><small>值班日志 · PV-07</small>'+fields+'</div></div>',notes,
      commit('登记时间线',ready,()=>check(events.every((_,i)=>pos[i]===i),pos.map((k,i)=>times[i]+events[k]).join('，'),
        '用药早于症状出现，接报时点另记。时间先后提供关联线索。','请对照周三的回访时间，将服药、发疹和接报分开记录。')),
      '来电当天是周三。点选事件会填入高亮栏，点已填栏可撤回。','点选按顺序填入，也可直接拖到对应时刻。');
  }
  if(j===1){
    const labels=['就诊标识','报告者','怀疑药品','发生事件'],values=['OP-17','P07','藿香正气水','瘙痒性皮疹'];
    const fields=S.fields||[];
    const form=reportFields('fields',labels,values,[2,0,3,1],['就诊单','药师签名','药品包装','症状记录']);
    return sim('追访并补全个例','根据高亮栏点选相应资料，或直接将资料拖入报告。',
      '<div class="dual"><div class="paper"><small>追访取得的原始资料</small>'+form.notes+'</div><div class="paper"><small>个例报告　PV-07</small>'+form.fields+'</div></div>',
      '<b>已录入 '+fields.filter(x=>x!=null).length+' / 4</b>',
      commit('核对四要素',form.ready,()=>check(labels.every((_,i)=>fields[i]===i),labels.map((n,i)=>n+' '+values[fields[i]]).join('，'),
        '四要素已补全。个例可追溯到具体患者、报告人、怀疑药品和事件。','OP 为就诊单标识，P 为报告药师编号。请重新核对四个字段。')),
      '点已填栏可撤回。核对患者和报告者各自的标识。','四要素齐全后，仍需补充关联性评价所需的资料。');
  }
  const notes=['并用药','既往过敏史','处置经过','用药时间','症状转归'],flags=S.flags||[];
  const questions=['同时还服用了哪些药物？','以前发生过药物过敏吗？','皮疹出现后采取了什么措施？','首次服药的时间是？','皮疹后来有何变化？'];
  function toggle(i){
    if(flags.includes(i))return update({flags:flags.filter(k=>k!==i)});
    if(flags.length>=3)return toast('已选三项，再点一次可以撤销。');
    update({flags:[...flags,i]});
    app.querySelector('.hx-followup li:last-child')?.classList.add('unfold');
  }
  const list=flags.length?'<ol>'+flags.map(i=>'<li>'+questions[i]+'</li>').join('')+'</ol>':cap('选中字段后，这里会生成追问清单。');
  const choices=notes.map((t,i)=>btn((flags.includes(i)?'✓ ':'＋ ')+t,()=>toggle(i),flags.includes(i)?'active':'muted',
    'aria-pressed="'+flags.includes(i)+'" '+(review()?'disabled':''))).join('');
  return sim('签发随访任务','对照来电，选出三项仍缺的资料，核对自动生成的追问清单。',
    '<div class="dual">'+chat+'<div class="paper"><small>OP-17　/　疑似不良反应</small><h3>待补资料</h3>'+choices+
    '<div class="hx-followup"><b>随访清单</b>'+list+'</div></div></div>','已选 '+flags.length+' / 3 项',
    commit('保存模拟报告',flags.length===3,()=>check(same(flags,[0,1,2]),flags.map(i=>notes[i]).join('、'),
      '用药后出现皮疹，按疑似事件记录。仍需追访并用药、既往过敏史和处置经过。时间关联不足以确认因果。','对照来电记录，剔除已知的时间信息和转归。')),
    '随访仅针对个例中尚缺的信息。','本报告仅保存在本机，不发送给监管部门。');
}

route()

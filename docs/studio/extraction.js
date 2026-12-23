'use strict';

// The assessment keeps the original chapter keys. Practice has its own work orders.
const extraction = (() => {
  const names = chapters[2][5];
  const score = chapters[2][4];
  const herbs = ['苍术','陈皮','白芷','姜厚朴','茯苓','大腹皮','浸透的生半夏','干姜'];
  const equipment = [
    ['分味渗漉','蒸馏与回流','乙醇回流','醇提浓缩'],
    ['合煎浓缩','温浸与单煎','合煎过滤','温浸与复煎'],
    ['单独醇沉','合并醇沉','煎液汇集'],
    ['三膏合并','提取液过滤','醇沉与回收','合并收膏'],
    ['增溶调配','乙醇溶解','熔融混合','内容物配制'],
    ['充填封合','调配灌装灭菌','调醇灌装','滴制包衣']
  ];
  const inventories = [
    [['初漉液','续漉浓缩液'],['茯苓温浸液','大腹皮煎液'],['半夏干姜煎液'],['合并浓缩液'],['芳香油乙醇液']],
    [['蒸馏液','锅内滤液','厚朴醇提液'],['茯苓温浸液','大腹皮煎液'],['半夏干姜滤液'],['回收乙醇后的合并液'],['芳香部分与蒸馏液']],
    [['四味醇提浓缩液'],['含甘草水提浓缩液'],['半夏精制液'],['合并稠膏'],['熔融混合物']],
    [['四味醇提清膏'],['合煎滤液'],['水相精制清膏'],['三膏混合物'],['待充填内容物']]
  ];
  const guide = [
    ['各味分别浸渍后渗漉。初漉液留用，续漉液先浓缩。','茯苓走温浸，大腹皮单独水煎 3 h。','保留煎液，后续与其他提取液一起处理。','甘草先用水化开，与各路提取液一起合并过滤。','两种油先用乙醇溶解，随后进入调配罐。','将两路物料汇合，调醇定容，静置过滤后灌装。'],
    ['蒸馏液要留到调配。姜厚朴独立回流，避免与蒸馏支路混投。','茯苓温浸，大腹皮另煎两次，分收滤液。','煎液滤过后送往水相，等下一步统一精制。','水相先与甘草一起处理，醇沉滤液再与厚朴液合并。蒸馏液继续暂存。','两种油与聚山梨酯 80 混匀，再接回先前暂存的蒸馏液。','两路液体调配后，核对 pH，再静置滤过、灌装和灭菌。'],
    ['四味一起回流。合并两次滤液，回收乙醇后浓缩。','合煎浓缩后加入甘草，留意相对密度的测定温度。','半夏支路独立精制。上清液保留，沉淀单独移出。','把三路提取物一起收成稠膏，目标密度高于前段。','基质熔融后混入稠膏和芳香油，用温度控制流动状态。','把熔融混合物滴制、冷却成丸，再包薄膜衣。'],
    ['两次醇提液汇集，先制备第一路清膏。','合煎滤液要接入半夏支路，暂时保留。','与上一段的合煎滤液一起处理，制备第二路清膏。','甘草单独精制为第三路清膏，再与前两路合流。','用两种芳香油和合并清膏制备内容物。囊壳独立准备。','把内容物接入充填口，囊壳送到独立封合工位。']
  ];
  let timer = 0;
  let redrawPipes;
  const practice = () => db.extract.mode === 'study';
  const runKey = i => '2-' + i;
  const context = () => db.extract;
  const getRun = i => practice() ? context().practice[i] : db.runs[runKey(i)];
  const modeName = () => practice() ? '学习模式' : '测试模式';
  function pause() {
    cancelAnimationFrame(timer);
    timer = 0;
    redrawPipes?.disconnect();
    redrawPipes = null;
  }
  window.addEventListener('pagehide', () => { if (timer) {pause(); save()} });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) draw();
  });
  function open(i) {
    db.extract ??= {mode:'study',practice:{},desk:true};
    b = db.active[2] = i;
    const shelf = practice() ? context().practice : db.runs;
    const key = practice() ? i : runKey(i);
    R = shelf[key] ??= {steps:[],live:{},ready:true};
    j = R.pos ?? R.steps.length;
    R.steps.forEach((step,n)=>{
      if(step.products) return;
      step.products=n===5?[forms[b]]:inventories[b][n];
      step.used=R.steps.slice(0,n).flatMap(t=>t.products).filter(name=>
        (n===2 && b===3 && name==='合煎滤液') ||
        (n===3 && name!=='蒸馏液') ||
        (n===4 && (name==='蒸馏液'||b>=2)) || n===5);
    });
    // Preserve old grades and reports, and reset only incompatible controls.
    if (!R.live.version && !R.live.stage && !R.live.fill) {
      R.live = {version:1, log:R.live.log || [], wrong:R.live.wrong};
    }
    R.live.version = 1;
    draw();
  }
  function iconTile(index) {
    return '<i class="ex-tile" style="background-position:'+(index%4)*100/3+'% '+Math.floor(index/4)*100/3+'%" aria-hidden="true"></i>';
  }
  function chooseMode(mode) {
    context().mode = mode;
    context().desk = true;
    open(b);
  }
  function enter(i) {
    context().desk = false;
    open(i);
    scrollTo(0,0);
  }
  function modeSelector() {
    return '<div class="ex-switch">'+['study','exam'].map((m,i) => {
      const active = context().mode === m;
      return btn(i?'测试模式':'学习模式',()=>chooseMode(m),active?'on':'','aria-pressed="'+active+'"');
    }).join('')+'</div>';
  }
  function desk() {
    const intro = practice()
      ? '跟着秦老师分料、收液、判断浓缩终点。练习可重做，单独保存进度，不计入成绩。'
      : '独立分料、设定设备、控制终点和转移物料。六步共 20 分，首次验收计分，换工单沿用原分。';
    return '<section class="ex-desk"><div class="ex-hero"><small>第三幕　提取工艺研究</small><h2>接一份制备工单</h2>'+
      modeSelector()+'<p>'+intro+'</p></div><div class="ex-orders">'+forms.map((form,i)=>{
        const run = getRun(i);
        const status = run?.steps.length||0;
        const started = status || run?.live.zeroed || run?.live.stage || run?.live.fill || run?.live.device != null;
        return btn(iconTile(i+12)+'<strong>'+form+'</strong><span>'+orders[i]+'</span><b>'+
          (status===6?'查看批记录':started?'继续制备　'+status+'/6':'领取工单')+'　→</b>',()=>enter(i),'ex-order','data-order="'+i+'"');
      }).join('')+'</div></section>';
  }
  function navBar() {
    return '<div class="ex-meta"><h2>'+forms[b]+'</h2>'+modeSelector()+
      btn('换工单',()=>chooseMode(context().mode),'muted')+
      btn('批记录',batchRecord,'muted')+'</div><nav>'+names.map((name,i)=>
        btn('<b>'+(i<R.steps.length?'✓':i+1)+'</b>'+name,()=>jump(i),i===j?'at':'',i>R.steps.length?'disabled':'')
      ).join('')+'</nav>';
  }
  function stored(end=j) {
    return R.steps.slice(0,end).flatMap(step=>step.products||[]).filter(item=>
      !R.steps.slice(0,end).some(step=>step.used?.includes(item)));
  }
  function batchRecord() {
    modal(forms[b]+'　'+modeName(),()=>'<p>本批暂存　'+(stored(R.steps.length).join('、')||'空')+'</p>'+
      R.steps.map((step,i)=>'<h3>'+names[i]+'</h3><p>'+esc(step.log.join(' → '))+'</p><p>'+step.explain+'</p>').join('')+
      (S?.log?.length && !review() && j<6?'<h3>本段操作</h3><p>'+esc(S.log.join(' → '))+'</p>':''));
  }
  function replay() {
    modal('重新制备这份工单？',()=>'<p>本工单的操作记录将重新开始。首次测试成绩保留。</p>'+
      mbtn('重新制备',()=>{
        sheet.close();
        if(practice()) delete context().practice[b];
        else delete db.runs[runKey(b)];
        enter(b);
      },'primary'));
  }
  function completed() {
    const text=practice()?'六段练习完成。可切换到测试模式，独立完成工单。':'本章得分 '+earned(2)+' / 20　已送至质量标准台。';
    return '<section class="finish"><div class="ex-finished">'+iconTile(12+b)+'<div><h2>'+forms[b]+'已成型</h2><p>'+text+'</p></div></div>'+
      R.steps.map((step,i)=>btn('<b>'+num(i)+'　'+names[i]+'</b><span>'+step.explain+'</span><em>回看</em>',()=>jump(i),'recap')).join('')+
      '<div class="footbuttons">'+btn('重新制备',replay,'muted')+
      (practice()?btn('进入本工单测试',()=>{context().mode='exam';enter(b)},'primary'):btn('前往质量标准',()=>go(3),'primary'))+'</div></section>';
  }
  function render() {
    S=R.steps[j]||R.live;
    if(!review()) S.version=1;
    if(context().desk) return head()+desk();
    const body = j===6 ? completed() : review() ? reviewCard() : work();
    return head()+'<div class="ex-room">'+navBar()+body+'</div>';
  }
  function reviewCard() {
    const credit = practice()?'练习完成':('首次验收 '+(db.credit['2.'+j]??0)+' / '+score[j]+' 分');
    return '<section class="finish ex-review"><small>'+modeName()+'　'+credit+'</small><h2>✓ '+names[j]+'</h2><p class="ex-result">'+S.explain+'</p>'+
      S.log.map(line=>'<p class="'+(line.startsWith('×')?'ex-old':'')+'">'+esc(line)+'</p>').join('')+
      btn(j===5?'查看批记录':'下一步　'+names[j+1],nextStep,'primary')+'</section>';
  }

  // A sealed fraction is withdrawn once, at the next stage that actually uses it.
  function plan() {
    const expected = pipes[j][2][b];
    const setting = recipes[b][j];
    const density = setting?.[0].includes('相对密度') ? setting : null;
    const q = density ? null : setting;
    const weighing = q?.[0] === '干姜量';
    const bin = (label, ...items)=>({label,items});
    let bins;
    if(j===0) {
      if(b===0) bins=herbs.slice(0,4).map((name,i)=>bin('渗漉柱 '+(i+1),name));
      else if(b===1) bins=[bin('水蒸馏罐',...herbs.slice(0,3)),bin('醇回流罐',herbs[3])];
      else bins=[bin('醇提罐',...herbs.slice(0,4))];
    } else if(j===1) {
      bins=b<2?[bin('温浸罐',herbs[4]),bin('水煎罐',herbs[5])]:[bin('合煎罐',herbs[4],herbs[5])];
      if(b===2) bins.push(bin('浓缩后加入','甘草浸膏'));
    } else if(j===2) {
      bins=[bin('煎煮罐',herbs[6],herbs[7])];
      if(b===3) bins.push(bin('合并水相','合煎滤液'));
    } else if(j===3) {
      if(b===1) bins=[bin('水相精制','锅内滤液','茯苓温浸液','大腹皮煎液','半夏干姜滤液','甘草浸膏'),bin('醇沉滤液合并口','厚朴醇提液')];
      else if(b===3) bins=[bin('甘草精制','甘草浸膏'),bin('清膏合流','四味醇提清膏','水相精制清膏')];
      else bins=[bin('合并罐',...inventories[b].slice(0,3).flat(),...(b===0?['甘草浸膏']:[]))];
    } else if(j===4) {
      bins=[bin(['乙醇溶解','增溶罐','熔融混合','混合罐'][b],'广藿香油','紫苏叶油')];
      if(b===1) bins.push(bin('调配时接回','蒸馏液'));
      if(b>=2) bins[0].items.push(...inventories[b][3]);
      if(b===2) bins.push(bin('基质槽','PEG 6000'));
    } else {
      bins=[bin(b===3?'充填口':b===2?'滴制口':'调配罐',...inventories[b][4])];
      if(b<2) bins[0].items.push(...inventories[b][3]);
      if(b===3) bins.push(bin('囊壳工位','囊壳'));
    }
    const items=bins.flatMap(x=>x.items);
    const special=valves[b][0]===j;
    const products = j===5 ? [forms[b]] : inventories[b][j];
    return {bins,items,expected,q,density,special,products,weighing};
  }
  function material(name) {
    const idx=[...herbs,'广藿香油','紫苏叶油','PEG 6000','甘草浸膏'].indexOf(name);
    if(idx>=0) return iconTile(idx);
    if(name==='囊壳') return art('capsule');
    return '<i class="ex-jar"></i>';
  }
  function mistake(text) {
    if(!practice()) db.credit['2.'+j] ??= 0;
    (S.log??=[]).push('× '+text);
    S.wrong=text;
    draw();
  }
  function seal(config) {
    const {products,items,q,special}=config;
    const settings=config.density ? '，'+config.density[0]+' '+S.measured.toFixed(2) : q?'，'+q[0]+' '+(S.setting??q[4])+q[5]:'';
    const splits=special?valves[b][5].map((target,k)=>valves[b][2+k]+' → '+valves[b][4][target]).join('，'):'';
    S.used=items.filter(name=>stored().includes(name));
    S.products=products;
    const detail=config.bins.map((bin,k)=>bin.label+' ← '+items.filter((_,i)=>S.fill[i]===k).join('、')).join('，')+'。'+pipes[j][1][config.expected]+settings+'。'+splits;
    const why=pipes[j][3][b]+'　收得'+products.join('、')+'。';
    if(!practice()) return check(true,detail,why,'');
    (S.log??=[]).push('✓ '+detail);
    S.explain=why;
    R.steps.push(S);
    R.live={version:1};
    R.pos=j;
    draw();
  }
  function put(config,index,k) {
    if(index==null) return toast('先点选托盘上的物料。');
    let fill=(S.fill||[]).slice();
    fill[index]=k;
    update({fill,held:null});
  }
  function allocationIssue({bins,items}) {
    if(j===0&&b===0) return bins.every((_,k)=>S.fill.includes(k))?'':'四味需要分别渗漉。把同柱药材拆开，每柱一味。';
    for(const [i,item] of items.entries()){
      const right=bins.findIndex(bin=>bin.items.includes(item));
      if(S.fill[i]!==right) return item+'投到了'+bins[S.fill[i]].label+'。请移到'+bins[right].label+'。'+guide[b][j];
    }
    return '';
  }
  function start(config) {
    const issue=allocationIssue(config);
    if(issue) return mistake(issue);
    if(S.device!==config.expected) return mistake('当前接入“'+pipes[j][1][S.device]+'”。请改用“'+equipment[j][config.expected]+'”。'+guide[b][j]);
    const q=config.q;
    if(q){
      const val=S.setting??q[4];
      if(val<q[6]||val>q[7]) return mistake(q[0]+'当前为 '+val+q[5]+'，本工单要求 '+rangeText(q)+'。'+guide[b][j]);
    }
    if(config.density) return update({stage:'density', densityIndex:0, measured:null, samples:[]});
    update({stage:'run',progress:0});
  }
  function rangeText(q) {
    return (q[6]===q[7]?q[6]:q[6]+'～'+q[7])+' '+q[5];
  }
  function stepHint(config) {
    if(S.stage==='density'){
      const d=config.density;
      const target=practice()?'目标 '+rangeText(d)+'。':'';
      return '取样测定'+d[0]+'。'+target+'每次浓缩后自动暂停，核对读数再决定是否收膏。';
    }
    if(S.stage==='collect') {
      const v=valves[b];
      if(S.amounts.every(value=>value===100)) return '两路物料已收齐。点击“封存两路”完成本段。';
      return practice()?'已选“'+v[S.feed+2]+'”，接到“'+v[4][v[5][S.feed]]+'”后启动输送。'+v[6]:'分别接通两路出口，确认接收瓶后再开泵。启动输送时验收去向。';
    }
    if(S.stage==='run') return config.special||j===5?'观察设备内物料的变化，可暂停或快进。运行结束后检查产物，再移交下一步。':'观察设备内物料的变化，完成后即可封存出料。';
    const {items,bins,expected,q}=config;
    const next=items.findIndex((_,i)=>S.fill?.[i]==null);
    if(next>=0 && bins.length===1) return '点一下物料即可投入，再点一次可取回。'+(practice()?guide[b][j]:'');
    if(!practice()) return next>=0?'先点物料，再点容器。点已投物料可取回。':'核对设备和工艺参数。点击「启动并验收」提交本步设置。';
    if(next>=0) {
      const i=S.held??next;
      const k=j===0&&b===0?bins.findIndex((_,n)=>!S.fill?.includes(n)):bins.findIndex(bin=>bin.items.includes(items[i]));
      return (S.held==null?'点“'+items[i]+'”，再点':'已取“'+items[i]+'”，点')+'“'+bins[k]?.label+'”。'+guide[b][j];
    }
    return allocationIssue(config)||'选“'+equipment[j][expected]+'”。'+(q&&!config.weighing?q[0]+'调至 '+rangeText(q)+'。':'')+guide[b][j];
  }
  function setup(config) {
    const {bins,items}=config;
    const q=config.weighing?null:config.q;
    const all=items.every((_,i)=>S.fill?.[i]!=null);
    const shelf=order(items).map(i=>{
      const inUse=S.fill?.[i]!=null;
      const picture=material(items[i]);
      const origin=stored().includes(items[i])?'<small class="ex-chip">本批暂存</small>':'';
      const weight=config.weighing && items[i]==='干姜'?' '+S.setting.toFixed(1)+' g':'';
      const tile=picture+'<span>'+items[i]+weight+'</span>'+origin;
      if(inUse) return btn(tile,()=>put(config,i,null),'ex-item placed','title="点击取回"');
      if(bins.length===1) return btn(tile,()=>put(config,i,0),'object ex-item','data-from="'+i+'"');
      return sourceObj(i,tile,'ex-item');
    }).join('');
    const vessels=bins.map((bin,k)=>{
      const loaded=items.filter((_,i)=>S.fill?.[i]===k);
      const lit=practice() && S.held!=null && (j===0&&b===0?!loaded.length:bin.items.includes(items[S.held]));
      return sink('bin'+k,glass(loaded.length?Math.min(77,16+loaded.length*14):0,k)+
        '<strong>'+bin.label+'</strong><span>'+(loaded.join('、')||'＋ 投入物料')+'</span>',i=>{
          if(i==null && bins.length===1) return toast('点托盘上的物料即可投入或取回。');
          if(i==null && loaded.length) return put(config,items.indexOf(loaded.at(-1)),null);
          put(config,i,k);
        },'ex-vessel '+(lit?'lit ':'')+(S.wrong && loaded.some(name=>j===0&&b===0?loaded.length>1:!bin.items.includes(name))?'ex-mismatch':''));
    }).join('');
    if(q) handles.push(()=>{
      const slider=app.querySelector('#dialsetting');
      function increment(direction){
        if(direction>0) slider.stepUp(); else slider.stepDown();
        slider.dispatchEvent(new Event('input'));
        slider.dispatchEvent(new Event('change'));
      }
      app.querySelector('[data-minus]').onclick=()=>increment(-1);
      app.querySelector('[data-plus]').onclick=()=>increment(1);
    });
    const tools=order(pipes[j][1]).map(i=>btn(art(pipes[j][4][i])+equipment[j][i],
      ()=>update({device:i}),'ex-device '+(S.device===i?'chosen '+(S.wrong&&S.device!==config.expected?'ex-mismatch':''):''),'data-device="'+i+'" title="'+pipes[j][1][i]+'"')).join('');
    return '<div class="ex-surface"><div class="ex-tray">'+shelf+'</div><div class="ex-vessels">'+vessels+
      '</div></div><section class="ex-tools"><div class="ex-machines">'+tools+
      '</div><div class="ex-adjust"><strong>'+(S.device==null?'选择设备':pipes[j][1][S.device])+'</strong>'+
      (q?'<div class="ex-tune"><button data-minus aria-label="减小设定值">−</button>'+dial('setting',...q.slice(0,6))+'<button data-plus aria-label="增大设定值">＋</button></div>':'')+btn(!all?'还需投 '+items.filter((_,i)=>S.fill?.[i]==null).length+' 份':S.device==null?'请选择设备':practice()?'启动设备':'启动并验收',()=>start(config),'primary','data-start '+(!all||S.device==null?'disabled':''))+'</div></section>';
  }

  function glass(level,index=0) {
    return '<i class="ex-glass" style="--h:'+level+'%;--liquid:'+(index%2?'#ac5323':'#d99834')+
      '"><i></i><em></em></i>';
  }
  const states = [
    [['药材润湿','浸渍液形成','渗漉液待分收'],['蒸馏升温','冷凝液滴落','两路待分收'],['第一次回流','第二次回流','醇提液浓缩'],['第一次提取','第二次提取','清膏形成']],
    [['茯苓温浸','大腹皮水煎','两路滤液待收'],['茯苓温浸','大腹皮复煎','两路滤液待收'],['合煎过滤','浓缩','甘草并入'],['第一次合煎','第二次合煎','合煎液滤过']],
    [['煎煮','复煎','煎液汇入总池'],['煎煮','滤过','水相待合并'],['单路浓缩','醇沉静置','上清与沉淀分层'],['合并水相','浓缩醇沉','上清液浓缩']],
    [['水化与合并','过滤','浓缩完成'],['水相浓缩','醇沉过滤','合并回收乙醇'],['合并药液','浓缩','稠膏形成'],['甘草水化','醇沉静置','甘草分层待收']],
    [['芳香油加入','乙醇溶解','调配液形成'],['混合增溶','蒸馏液接回','调配液形成'],['基质熔融','稠膏与油加入','混合物形成'],['清膏调配','芳香油混入','内容物混匀']],
    [['调醇定容','静置过滤','完成灌装'],['定容调节','静置过滤','灌装灭菌完成'],['滴制','冷却','薄膜包衣完成'],['内容物充填','囊壳封合','软胶囊成型']]
  ];
  // Animated cutaways show path and phase changes, with no quantitative yield scale.
  function renderRig(canvas, fraction) {
    const ctx=canvas.getContext('2d');
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,390,220);
    ctx.lineCap='round';
    const ink='#264842', amber='#d68a28', blue='#388f9d';
    function block(x,y,w,h,r,fill,edge=ink) {
      ctx.beginPath();
      ctx.roundRect(x,y,w,h,r);
      ctx.fillStyle=fill;
      ctx.fill();
      if(edge){ctx.lineWidth=1.8;ctx.strokeStyle=edge;ctx.stroke()}
    }
    function pipe(x,y,x2,y2,color=ink,size=4){
      ctx.strokeStyle=color;
      ctx.lineWidth=size;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
    }
    function label(x,name){
      ctx.font='bold 14px "Microsoft YaHei", sans-serif';
      ctx.fillStyle=ink;ctx.textAlign='center';ctx.fillText(name,x,210);
    }
    function tank(x,w,h,level,color,phase=0){
      const top=173-h;
      block(x,top,w,h,13,'#ecf6f2c9');
      const depth=Math.max(0,(h-10)*level);
      if(depth>1)block(x+4,169-depth,w-8,depth,Math.min(9,depth/2),color,null);
      if(phase>0)block(x+4,169-phase,w-8,phase,6,'#774627',null);
      block(x-3,top-5,w+6,10,4,'#88a49b');
      pipe(x+12,top+10,x+12,156,'#ffffffa6',4);
      for(let line=top+17;line<164;line+=13)pipe(x+w-15,line,x+w-7,line,ink,1.3);
    }
    function heat(x,w) {
      block(x-5,174,w+10,12,4,'#38544f');
      for(let i=x+6;i<x+w-6;i+=12)pipe(i,180,i+5,180,'#ffbe72',3);
    }
    function droplets(x,y,height) {
      if(fraction===1)return;
      for(let i=0;i<3;i++){
        const pos=(fraction*7+i/3)%1;
        block(x-2,y+height*pos,4,6,2,blue,null);
      }
    }
    const f=fraction;
    if(j===5) {
      tank(27,88,117,.82-.71*f,amber);
      pipe(115,95,217,95);pipe(217,95,217,123);
      block(155,87,34,16,4,'#a6b9ad');
      droplets(217,124,22);
      block(139,172,227,13,4,'#8caca1');
      for(let i=0;i<Math.ceil(f*5);i++) {
        const x=192+i*34;
        if(b<2){
          block(x,130,14,14,3,'#835223');
          block(x-6,141,26,30,5,b?'#d38a3d':'#824320');
          block(x,128,14,6,1,'#bec7bd');
          block(x-4,149,22,12,2,'#f5edca',null);
        }else block(x,155,b===2?14:24,14,7,b===2?'#65371c':'#9a3d16');
      }
      label(70,'待成型物料'); label(250,['调醇灌装','灌装灭菌','滴制冷却','充填封合'][b]);
    } else if(j===0 && b===0) {
      for(let i=0;i<4;i++){
        const x=26+i*90;
        block(x,22,61,77,9,'#eff3e9');
        block(x+4,50,53,45,6,'#b17835',null);
        for(let n=0;n<5;n++)pipe(x+10,56+n*8,x+52,56+n*8,'#704e29',2);
        pipe(x+30,99,x+30,108);droplets(x+30,108,21);
        tank(x+3,55,42,.13+.75*f,amber);
        label(x+30,herbs[S.fill.indexOf(i)]);
      }
    } else if(j===0 && b===1) {
      tank(10,83,101,.9-.4*f,amber);heat(10,83);
      pipe(51,67,51,20);pipe(51,20,186,65);pipe(186,65,186,88);
      ctx.save();ctx.translate(79,29);ctx.rotate(.32);
      block(0,-9,90,18,5,'#b6e8ed');pipe(0,0,90,0,blue,3);ctx.restore();
      tank(145,82,65,f*.8,'#6ab3bf');droplets(186,86,15);
      tank(276,94,100,.66,amber);heat(276,94);
      block(310,8,26,60,5,'#bce4e4');pipe(323,8,323,69,blue,4);
      droplets(323,78,24);
      label(51,'水蒸馏');label(186,'冷凝收集');label(323,'厚朴回流');
    } else if((j===2&&b===2)||(j===3&&b===3)){
      tank(35,111,140,.86,'#c68a47');
      pipe(149,101,238,101);pipe(229,93,238,101);pipe(229,109,238,101);
      tank(244,111,140,.86,'#efc17c',Math.round(42*f));
      label(91,'醇沉前');label(300,'上清液与沉淀');
    } else {
      const mixing=j===4 || j===3;
      tank(28,119,116,.82-f*.54,amber);
      heat(28,119);
      if(mixing){
        block(68,12,39,24,5,'#52786c');
        pipe(88,34,88,143);
        const amplitude=36*Math.cos(20*f);
        pipe(88-amplitude,146,88+amplitude,140,ink,7);
      }else{
        for(let i=0;i<6;i++){
          block(50+14*i,146-((f*6+i/6)%1)*96*(.82-f*.54),5,5,2,'#ffe3ab',null);
        }
      }
      pipe(147,98,272,98);pipe(272,98,272,117);
      block(177,85,31,27,5,'#749b90');
      tank(220,104,48,.84*f,mixing?'#a46629':amber);
      label(87,states[j][b][0]);label(271,states[j][b][2]);
    }
  }

  function animate(fn) {
    let last=performance.now(), lastSave=last;
    function loop(now) {
      const delta=Math.min(100,now-last);
      last=now;
      if(now-lastSave>350){save();lastSave=now}
      if(fn(delta)) timer=requestAnimationFrame(loop);
      else {timer=0;save()}
    }
    timer=requestAnimationFrame(loop);
  }
  function paintRun() {
    const value=S.progress;
    const status=states[j][b][value>=100?2:value>=45?1:0];
    const tank=app.querySelector('.ex-cycle');
    tank.style.setProperty('--fill',value+'%');
    tank.classList.toggle('flowing',!!timer);
    tank.querySelector('output').textContent=Math.floor(value)+'%';
    tank.querySelector('.ex-read').textContent=status;
    renderRig(tank.querySelector('canvas'),value/100);
    if(value===100 && !app.querySelector('[data-sample]')){
      const release=app.querySelector('[data-release]');
      release.disabled=false;
      release.textContent='封存出料';
      app.querySelector('[data-reading]').textContent=status+'，可以出料。';
    } else if(value===100 && S.sample!==100){
      app.querySelector('[data-sample]').classList.add('ex-next');
      app.querySelector('[data-reading]').textContent='运行完成，请点「'+(j===5?'检查成品':'取样检查')+'」。';
    }
    const start=app.querySelector('[data-play]');
    start.textContent=value>=100?'运行完成':timer?'暂停':'继续运行';
    start.disabled=value>=100;
    app.querySelector('[data-fast]').disabled=value>=100;
  }
  function play() {
    if(timer) {pause();save();paintRun();return}
    animate(delta=>{
      S.progress=Math.min(100,S.progress+delta/60);
      if(S.progress>=100) {pause();paintRun();return false}
      paintRun();
      return true;
    });
    paintRun();
  }
  function cycle(config) {
    const q=config.q;
    const ready=S.progress>=100;
    const inspect=config.special||j===5;
    const sampled=inspect?S.sample===100:ready;
    const title=j===5?'检查成品':'取样检查';
    handles.push(()=>{
      if(!S.begun&&!ready){S.begun=true;play()}
      else paintRun();
    });
    const take=()=>{
      const active=!!timer;
      update({sample:S.progress});
      if(active && S.progress<100) play();
    };
    const result=!inspect?'可快进到本段结束。':S.sample==null?'过程示意，可快进后检查。':sampled?
      '检查通过　'+states[j][b][2]+'。'+(config.special?'准备分开接收。':'可移交下一工序。'):
      '取样时处于“'+states[j][b][S.sample<45?0:1]+'”阶段。完成后再检查。';
    const release=()=>{
      if(config.special) return update({stage:'collect',routes:[],amounts:[0,0],feed:0});
      seal(config);
    };
    return '<div class="ex-surface ex-cycle"><section class="ex-console"><div class="ex-monitor"><b>'+pipes[j][1][config.expected]+
      '</b><output></output><div class="ex-progress"><i></i></div><strong class="ex-read"></strong><span>'+
      (q?q[0]+'　'+(S.setting??q[4])+' '+q[5]:'工序进度示意')+'</span></div>'+
      '<div class="ex-reactor"><canvas width="780" height="440" aria-label="工艺设备运行示意"></canvas></div></section></div>'+
      '<div class="ex-controls">'+btn('暂停',play,'muted','data-play')+btn(inspect?'快进至终点':'快进并封存',()=>{if(inspect) update({progress:100});else {S.progress=100;seal(config)}},'muted','data-fast')+
      (inspect?btn(title,take,'muted','data-sample'):'')+'<span data-reading role="status">'+result+'</span>'+
      btn(config.special?'接收分流':j===5?'成型送检':ready?'封存出料':'运行中',release,'primary','data-release '+(sampled?'':'disabled'))+'</div>';
  }
  function collect(config) {
    const v=valves[b];
    const feed=S.feed;
    const active=S.routes[feed];
    const done=S.amounts.every(x=>x>=100);
    const outlets=[0,1].map(k=>btn(glass(100-S.amounts[k],k)+'<strong>'+v[k+2]+'</strong><span>'+
      (S.amounts[k]>=100?'已排空':S.routes[k]==null?'待接管':'接至 '+v[4][S.routes[k]])+'</span>',()=>update({feed:k}),
      'ex-vessel '+(feed===k?'lit':''),'data-port="'+k+'"')).join('');
    const jars=v[4].map((name,k)=>btn(glass(0,k)+'<strong>'+name+'</strong><span>0%</span>',()=>{
      if(S.amounts[feed]>0) return toast('该路已开始接收，请先完成输送或复位。');
      const routes=S.routes.slice();
      routes[feed]=k;
      update({routes});
    },'ex-vessel '+(active===k?'lit':''),'data-jar="'+k+'"')).join('');
    function paintPipes() {
      const panel=app.querySelector('.ex-flow');
      const canvas=panel.querySelector('canvas');
      const area=panel.getBoundingClientRect();
      const ctx=canvas.getContext('2d');
      canvas.width=area.width*2;
      canvas.height=area.height*2;
      ctx.scale(2,2);
      for(const k of [0,1]) {
        const target=S.routes[k];
        if(target==null) continue;
        const a=panel.querySelector('[data-port="'+k+'"]').getBoundingClientRect();
        const d=panel.querySelector('[data-jar="'+target+'"]').getBoundingClientRect();
        const x=a.right-area.left,y=a.top+a.height/2-area.top;
        const x2=d.left-area.left,y2=d.top+d.height/2-area.top;
        const color=k?'#a6541f':'#177e79';
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.bezierCurveTo((x+x2)/2,y,(x+x2)/2,y2,x2,y2);
        ctx.strokeStyle='#fff8e8';ctx.lineWidth=12;ctx.stroke();
        ctx.strokeStyle=color;ctx.lineWidth=7;ctx.stroke();
        if(timer&&k===feed){
          ctx.strokeStyle='#fff7bd';ctx.lineWidth=3;ctx.setLineDash([6,12]);
          ctx.lineDashOffset=-S.amounts[k];ctx.stroke();ctx.setLineDash([]);
        }
      }
    }
    function paint() {
      const panel=app.querySelector('.ex-flow');
      for(const k of [0,1]){
        panel.querySelector('[data-port="'+k+'"] .ex-glass').style.setProperty('--h',(100-S.amounts[k])+'%');
      }
      v[4].forEach((_,i)=>{
        const amount=sum(S.amounts.map((value,k)=>S.routes[k]===i?value:0));
        const dest=panel.querySelector('[data-jar="'+i+'"]');
        dest.querySelector('span').textContent=Math.floor(amount)+'%';
        dest.querySelector('.ex-glass').style.setProperty('--h',amount+'%');
        dest.querySelector('.ex-glass').style.setProperty('--liquid',S.routes[0]===i?'#348f85':'#b9682f');
      });
      paintPipes();
    }
    handles.push(()=>{
      redrawPipes=new ResizeObserver(paint);
      redrawPipes.observe(app.querySelector('.ex-flow'));
      paint();
    });
    function pump() {
      if(timer){draw();return}
      if(active!==v[5][feed]){
        const routes=S.routes.slice();
        routes[feed]=null;
        S.routes=routes;
        return mistake(v[feed+2]+'误接至“'+v[4][active]+'”，已停泵。'+v[6]);
      }
      app.querySelector('[data-pump]').textContent='暂停输送';
      animate(delta=>{
        S.amounts[feed]=Math.min(100,S.amounts[feed]+delta/20);
        if(S.amounts[feed]>=100) {
          update({feed:1-feed});
          return false;
        }
        paint();
        return true;
      });
    }
    return '<div class="ex-surface ex-flow"><canvas></canvas><div>'+outlets+'</div><div>'+jars+'</div></div>'+
      '<div class="ex-controls">'+btn('复位',()=>update({amounts:[0,0],routes:[],feed:0}),'muted')+
      '<span>'+(done?'两路已收齐，请封存。':S.amounts[feed]>=100?'已排空，点另一出口。':active==null?'已选 '+v[feed+2]+'，请点接收瓶。':v[feed+2]+' → '+v[4][active])+'</span>'+
      (done?btn('封存两路',()=>seal(config),'primary','data-seal'):btn(practice()?'启动输送':'启动输送并验收',pump,'primary','data-pump '+(active==null||S.amounts[feed]>=100?'disabled':'')))+'</div>';
  }
  function concentrate(config) {
    const d=config.density;
    const [label,,,,,,low,high]=d;
    const readings=b===1?[1.04,1.08,1.13,1.18,1.22]:
      j===1?[1.01,1.04,1.08,1.13,1.17]:[1.19,1.25,1.28,1.32,1.36];
    const n=S.densityIndex;
    const value=readings[n];
    const fresh=S.measured===value;
    const last=n===readings.length-1;
    const good=value>=low&&value<=high;
    const advice=good?'读数进入工单范围，可以结束浓缩。':last?
      '读数已高于工单范围。回到上一份留样，重新判断终点。':'当前读数偏低。继续一段后再取样。';
    const takeSample=()=>update({measured:value,samples:[...S.samples,value]});
    const advance=()=>update({densityIndex:n+1,measured:null});
    const rewind=()=>update({densityIndex:n-1,measured:null});
    const stop=()=>{
      if(!good) return mistake('测得 '+value.toFixed(2)+'，要求 '+rangeText(d)+'。'+advice);
      S.log??=[];
      S.log.push('模拟相对密度 '+S.samples.map(x=>x.toFixed(2)).join(' → '));
      seal(config);
    };
    const instruction=!fresh?'请点“取样测定”，查看本段的读数。':
      practice()?advice:'对照本品工艺要求，决定下一步。';
    const panel='<div class="ex-density"><div class="ex-monitor"><b>'+label+
      '</b><output>'+(fresh?value.toFixed(2):'待取样')+'</output><span>模拟读数　'+
      (S.samples.map(x=>x.toFixed(2)).join(' → ')||'暂无记录')+'</span></div>'+
      '<div class="ex-concentrator" style="--tone:'+['#db993c','#c18331','#a76523','#84441b','#683315'][n]+'">'+
      glass(85-n*13)+'<b>浓缩罐</b></div></div>';
    return '<div class="ex-surface">'+panel+'</div><div class="ex-controls">'+
      btn('取样测定',takeSample,'muted '+(!fresh?'ex-next':''),'data-weigh '+(fresh?'disabled':''))+
      (last?btn('回到上次留样',rewind,'muted','data-back'):btn('继续浓缩',advance,'muted','data-concentrate '+(fresh?'':'disabled')))+
      '<span role="status">'+instruction+'</span>'+btn(practice()?'结束浓缩':'结束并验收',stop,'primary','data-stop '+(fresh?'':'disabled'))+'</div>';
  }
  function balance(config) {
    const q=config.q;
    const mass=S.setting??0;
    const zeroed=!!S.zeroed;
    const message=!zeroed?'空称量皿已经放稳。先去皮，把显示值归零。':
      '用滑块加减干姜，微调键每次改变 0.1 g。'+(practice()?'本工单需要 '+rangeText(q)+'。':'称好后将干姜移入托盘。');
    const readout=zeroed?mass.toFixed(1):'18.0';
    const tare=()=>update({zeroed:true,setting:0});
    const confirm=()=>{
      const measured=S.setting??0;
      if(measured<q[6]||measured>q[7]){
        return mistake('本批干姜净重应为 '+rangeText(q)+'，当前为 '+measured.toFixed(1)+' g。调整称量后再移交。');
      }
      update({weighed:true,held:null});
    };
    handles.push(()=>{
      const slider=app.querySelector('#dialsetting');
      if(!slider) return;
      function trim(direction){
        direction>0?slider.stepUp():slider.stepDown();
        slider.dispatchEvent(new Event('input'));
        slider.dispatchEvent(new Event('change'));
      }
      app.querySelector('[data-minus]').onclick=()=>trim(-1);
      app.querySelector('[data-plus]').onclick=()=>trim(1);
    });
    const change=value=>{
      app.querySelector('[data-net]').textContent=value.toFixed(1);
      app.querySelector('[data-move]').disabled=value<=0;
      app.querySelector('.ex-load').style.setProperty('--portion',Math.sqrt(value/18));
    };
    const instrument='<div class="ex-balance"><div class="ex-load" style="--portion:'+Math.sqrt(mass/18)+'">'+iconTile(7)+'</div>'+
      '<div class="ex-pan"></div><div class="ex-scale"><span>'+(zeroed?'净重':'空皿')+'</span><output><b data-net>'+readout+
      '</b> g</output>'+btn('去皮',tare,'muted','data-tare '+(zeroed?'disabled':''))+'</div></div>';
    const adjust=zeroed?'<div class="ex-tune"><button data-minus aria-label="减去 0.1 克">−</button>'+
      dial('setting','干姜',0,18,.1,0,'g',change)+'<button data-plus aria-label="加上 0.1 克">＋</button></div>':'';
    return '<div class="ex-surface">'+instrument+'</div><div class="ex-controls ex-weight">'+adjust+
      '<span>'+message+'</span>'+btn(practice()?'移入托盘':'验收称量并移入托盘',confirm,'primary','data-move '+(mass<=0?'disabled':''))+'</div>';
  }

  function work() {
    const config=plan();
    const weigh=config.weighing&&!S.weighed&&!S.stage;
    const content=weigh?balance(config):S.stage==='density'?concentrate(config):S.stage==='collect'?collect(config):S.stage==='run'?cycle(config):setup(config);
    const title=weigh?'干姜称量':S.stage==='density'?'浓缩取样':S.stage==='run'?'运行与检查':S.stage==='collect'?'双路收集':'分料与装机';
    const value=db.credit['2.'+j];
    return '<section class="ex-bench"><div class="ex-guide '+(S.wrong?'error':'')+'" role="status"><b>'+
      (S.wrong?'请调整':practice()?'秦老师':title)+'</b><span>'+(S.wrong||(weigh?'用电子天平称取干姜。去皮后读净重，称量皿的质量不计入投料。':stepHint(config)))+'</span><small>'+
      (practice()?'练习 · 不计分':(value??'待验收')+' / '+score[j]+' 分')+'</small></div>'+content+'</section>';
  }
  return {open,render,pause};
})();


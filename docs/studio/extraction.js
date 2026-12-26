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
    halt();
    redrawPipes?.disconnect();
    redrawPipes = null;
  }
  window.addEventListener('pagehide', () => { if (timer) {pause(); save()} });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer && j<6) draw();
  });
  function open(i) {
    db.extract ??= {mode:'study',practice:{},desk:true};
    session().last = 2;
    b = session().active[2] = i;
    const shelf = practice() ? context().practice : db.runs;
    const key = practice() ? i : runKey(i);
    R = shelf[key] ??= {steps:[],live:{},ready:true};
    j = R.pos ?? R.steps.length;
    R.steps.forEach((step,n)=>{
      if(step.points==null){
        step.legacy=true;
        step.points=practice()?score[n]:(db.credit['2.'+n]??score[n]);
      }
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
    if(R.live.version!==2){
      if(!R.live.stage) {delete R.live.fill;delete R.live.held;delete R.live.wrong}
      R.live.version=2;
    }
    if(!practice()&&!context().best&&earned(2)>0){
      const previous=Object.entries(db.runs).find(([k,v])=>k.startsWith('2-')&&v.steps.length===6);
      if(previous)context().best={total:earned(2),form:+previous[0].slice(2),steps:structuredClone(previous[1].steps)};
    }
    draw();
  }
  function iconTile(index) {
    return '<i class="ex-tile" style="background-position:'+(index%4)*100/3+'% '+Math.floor(index/4)*100/3+'%" aria-hidden="true"></i>';
  }
  function chooseMode(mode) {
    setMode(mode);
    context().desk = true;
    open(session().active[2]);
  }
  function enter(i) {
    context().desk = false;
    open(i);
    scrollTo(0,0);
  }
  function modeSelector() {
    return '<div class="ex-switch" role="group" aria-label="研习模式">'+['study','exam'].map((m,i) => {
      const active = context().mode === m;
      return btn(i?'测试模式':'学习模式',()=>{if(!active)chooseMode(m)},active?'on':'','aria-pressed="'+active+'"');
    }).join('')+'</div>';
  }
  function compare(stage) {
    modal('四种剂型 · 工艺对照',()=>'<div class="brew-stages">'+
      names.map((label,i)=>mbtn(label,()=>compare(i),stage===i?'primary':'muted')).join('')+
      '</div><div class="brew-compare">'+forms.map((form,k)=>{
        const q=recipes[k][stage];
        const result=stage===5?form:inventories[k][stage].join('、');
        return '<article class="'+(!context().desk&&k===b?'current':'')+'">'+iconTile(12+k)+
          '<div><strong>'+form+' · '+equipment[stage][pipes[stage][2][k]]+'</strong>'+
          '<div>'+guide[k][stage]+'</div>'+(q?'<b>'+q[0]+' '+rangeText(q)+'</b>':'')+
          '<small>产物　'+result+'</small></div></article>';
      }).join('')+'</div>');
  }
  function compareButton(){
    return practice()?btn('工艺对照',()=>compare(context().desk?0:Math.min(j,5)),'muted brew-compare-btn','data-compare'):'';
  }
  function desk() {
    const intro = practice()
      ? '点设备投料，调好参数再开机。秦老师会带你分收药液、判断浓缩终点。练习单独存档。'
      : '独立制备一批样品。六段共 20 分，按操作分项计分，完整工单取最高分。';
    return '<section class="ex-desk"><div class="ex-hero"><small>第三幕　提取工艺研究</small><h2>本草制备工坊</h2>'+
      modeSelector()+'<p>'+intro+'</p>'+btn('查看计分与结局',rules,'brew-rules')+compareButton()+'</div><div class="ex-orders">'+forms.map((form,i)=>{
        const run = getRun(i);
        const status = run?.steps.length||0;
        const started = status || run?.live?.stage || run?.live?.zeroed || run?.live?.fill || run?.live?.device != null || run?.live?.setting!=null;
        return btn(iconTile(i+12)+'<strong>'+form+'</strong><span>'+orders[i]+'</span><b>'+
          (status===6?'查看结局':started?'继续制备　'+status+'/6':'领取工单')+'　→</b>',()=>enter(i),'ex-order','data-order="'+i+'"');
      }).join('')+'</div></section>';
  }
  function navBar() {
    return '<div class="ex-meta"><h2>'+forms[b]+'</h2>'+badge()+modeSelector()+
      btn('换工单',()=>chooseMode(context().mode),'muted')+
      compareButton()+btn('批记录',batchRecord,'muted')+(j<6?btn('重来',replay,'muted brew-reset','data-reset'):'')+'</div><nav>'+names.map((name,i)=>
        btn('<b>'+(i<R.steps.length?'✓':i+1)+'</b>'+name,()=>jump(i),i===j?'at':'',i>R.steps.length?'disabled':'')
      ).join('')+'</nav>';
  }
  function stored(end=j) {
    return R.steps.slice(0,end).flatMap(step=>step.products||[]).filter(item=>
      !R.steps.slice(0,end).some(step=>step.used?.includes(item)));
  }
  function batchRecord() {
    modal(forms[b]+'　'+modeName(),()=>'<p>本批暂存　'+(stored(R.steps.length).join('、')||'空')+'</p>'+
      R.steps.map((step,i)=>'<h3>'+names[i]+'</h3><p>'+esc((step.log||[]).join(' → '))+'</p><p>'+step.explain+'</p>').join('')+
      (S?.log?.length && !review() && j<6?'<h3>本段操作</h3><p>'+esc(S.log.join(' → '))+'</p>':''));
  }
  function replay(){
    const reset=()=>{
      if(sheet.open)sheet.close();
      if(practice())delete context().practice[b];
      else delete db.runs[runKey(b)];
      enter(b);
    };
    if(R.steps.length===6)return reset();
    modal('重新接这张工单？',()=>'<p>清空当前工单的本轮操作，保留已结算的最高成绩。</p>'+mbtn('重新制备',reset,'primary'));
  }
  function completed(){
    if(practice()&&R.steps.some(v=>v.legacy)) return '<section class="finish"><h2>上版练习已完成</h2><p>原操作记录已保留。再来一轮，体验新版计分与动画。</p>'+btn('查看批记录',batchRecord,'muted')+btn('再来一轮',replay,'primary','data-retry')+'</section>';
    const n=roundScore(),rank=grade(n);
    const ok=rank!=='retry',perfect=rank==='gold';
    const short=perfect?'完美交付':ok?'完成制备 · 有待改进':'工单退回 · 再试一轮';
    const summary=perfect?'六段操作均符合本次工单。':ok?'样品已装盒。查看标记的工序，下一轮试试满分。':'本轮未达 12 分，样品留在返工台。查看操作记录后重新制备。';
    const detail=R.steps.map((v,i)=>{
      const p=pointsFor(v,i);
      const reason=Object.values(v.faults||{}).map(f=>f.text).join(' ');
      return btn('<b>'+num(i)+' '+names[i]+'</b><span>'+esc(reason||v.explain)+'</span><em>'+p+' / '+score[i]+'　›</em>',()=>jump(i),'recap '+(p===score[i]?'':'miss'),'data-look="'+i+'"');
    }).join('');
    const next=ok?(practice()?btn('独立测试',()=>{setMode('exam');enter(b)},'muted'):'')+
      btn('送检 · 前往质量标准',()=>{session().product=b;session().active[3]=b;save();go(3)},'primary'):'';
    handles.push(()=>{finale(rank);cue('.brew-actions .primary')});
    return '<section class="brew-end '+rank+'" data-ending="'+rank+'"><div class="brew-film"><canvas width="1040" height="430" aria-label="'+short+'"></canvas><div><small>'+gift()+'成绩　'+(practice()?'本轮仅供练习':'课程已记 '+earned(2)+' / 20 分')+'</small><h2>'+short+'</h2><strong>'+n+' <i>/ 20</i></strong><p>'+summary+'</p></div></div>'+
      '<div class="brew-actions">'+btn('重播动画',()=>{halt();finale(rank)},'muted','data-rewatch')+btn('再来一轮',replay,ok?'muted':'primary','data-retry')+next+'</div>'+detail+'</section>';
  }
  function finale(rank){
    const canvas=app.querySelector('.brew-film canvas'),ctx=canvas.getContext('2d');
    const gold=rank==='gold',failed=rank==='retry';
    const limit=gold?3.35:2.65;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particles=Array.from({length:55},(_,i)=>kontra.Sprite({context:ctx,x:260,y:134,dx:Math.sin(i*2.4)*(2+i%8),dy:-3-i%9,ddy:.2,width:5+i%5,height:4+i%3,color:['#ffda73','#fff6bf','#f88952','#72e2c4'][i%4],rotation:i}));
    let t=0;
    function box(x,y,w,h,r,color,line){
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();
      if(line){ctx.lineWidth=2;ctx.strokeStyle=line;ctx.stroke()}
    }
    function star(x,y,r,on){
      ctx.beginPath();
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5-Math.PI/2,s=r*(i%2?.5:1);
        ctx.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);
      }
      ctx.closePath();ctx.fillStyle=on?'#ffcd57':'#28483f';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=on?'#fff4ac':'#89a497';ctx.stroke();
    }
    function text(str,x,y,size,color){
      ctx.fillStyle=color;ctx.font='bold '+size+'px Arial, "Microsoft YaHei", sans-serif';ctx.textAlign='center';ctx.fillText(str,x,y);
    }
    const sat=x=>Math.min(1,Math.max(0,x));
    function paint(){
      ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,520,215);
      const glow=ctx.createRadialGradient(260,107,12,260,107,218);
      glow.addColorStop(0,gold?'#ffdc8966':failed?'#ef806844':'#ffdb8a33');glow.addColorStop(1,'#ffffff00');
      ctx.fillStyle=glow;ctx.fillRect(0,0,520,215);
      box(22,169,476,25,12,'#18312f','#b29a70');
      for(let k=0;k<20;k++)box(29+k*23+((Math.min(t,1)*70)%23),174,10,14,5,'#80968a');
      const arrive=1-(1-sat(t/.95))**3;
      const out=failed?sat((t-1.23)/.87):0;
      const x=260-(1-arrive)*365-out*386;
      ctx.save();ctx.translate(x,168);
      box(-92,-43,184,42,4,'#946138','#f3c783');
      for(let i=-1;i<=1;i++){
        const shift=sat((t-.16*(i+1))/.55);
        ctx.save();ctx.translate(i*49,-20-(1-shift)*110);
        if(b<2){
          box(-11,-74,22,27,4,'#82451f');box(-15,-80,30,15,4,b?'#e8ece2':'#e2b350','#553f2f');
          box(-19,-56,38,61,9,b?'#c47329':'#663922','#563d28');box(-18,-41,36,27,3,'#fff3d5');
          box(-14,-48,4,35,2,'#ffffff68');text('正',0,-22,15,'#1c6351');
        }else{
          box(-21,-62,42,60,5,'#f1deb7','#90714a');
          for(let u=0;u<3;u++)for(let l=0;l<2;l++)box(-17+l*19,-56+u*16,b===3?15:11,11,5,b===3?'#ab3f1c':'#553621');
        }
        ctx.restore();
      }
      box(-99,-32,198,32,5,'#c48d4c','#f2c389');box(-81,-28,162,24,3,'#ffedc7');text(forms[b],0,-11,15,'#5a3923');
      ctx.restore();
      if(t>.75&&!failed){
        for(let i=0;i<3;i++){
          const d=sat((t-.76-i*.25)/.38);
          star(195+65*i,48-(i===1?10:0),21+7*Math.sin(d*Math.PI),d>0&&(gold||i<2));
        }
        if(gold&&t>1.28&&!reduced) for(const piece of particles){
          const elapsed=(t-1.28)*48;
          piece.x=260+elapsed*piece.dx;
          piece.y=134+elapsed*piece.dy+.1*elapsed*elapsed;
          piece.rotation=elapsed*.12;
          piece.render();
        }
        if(!gold){
          const height=sat((t-1.15)/.55);
          ctx.save();ctx.translate(367,102-(1-height)*143);ctx.rotate(.13);
          box(-16,-20,78,50,6,'#ffdd8e','#ad6823');text('复核',23,12,19,'#814317');ctx.restore();
        }
      }
      if(failed&&t>.84){
        ctx.save();ctx.translate(260,99);ctx.rotate(-.09);
        const scale=1+Math.max(0,1.16-t)*3;ctx.scale(scale,scale);
        box(-104,-33,208,66,9,'#fff1da','#a43d30');box(-99,-28,198,56,7,'#b54b39');
        text('↶  重新制备',0,9,24,'#fff4df');ctx.restore();
      }
    }
    if(reduced){t=limit;paint();return}
    paint();
    animate(ms=>{t+=ms/1000;paint();return t<limit});
  }

  function render() {
    S=R.steps[j]||R.live;
    if(!review()) S.version=2;
    if(context().desk) return head()+desk();
    const body = j===6 ? completed() : review() ? reviewCard() : work();
    return head()+'<div class="ex-room">'+navBar()+body+'</div>';
  }
  function reviewCard() {
    handles.push(()=>cue('.ex-review .primary'));
    const credit=S.legacy&&practice()?'上版练习记录':gift()+'得分 '+pointsFor(S,j)+' / '+score[j]+' 分';
    return '<section class="finish ex-review"><small>'+modeName()+'　'+credit+'</small><h2>✓ '+names[j]+'</h2><p class="ex-result">'+S.explain+'</p>'+
      (S.log||[]).map(line=>'<p class="'+(/^[×△]/.test(line)?'ex-old':'')+'">'+esc(line)+'</p>').join('')+
      btn(R.steps.length===6?'返回结局':'继续制备',()=>jump(R.steps.length),'primary')+'</section>';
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
  // One fixed-step engine loop for the bench, liquid transfer and the three finales.
  const sprites=[[0,1,2,3],[9,5,6,4],[8,3,4],[8,6,7,9],[10,2,11,3],[12,13,3,14]];
  const machine=i=>'<i aria-hidden="true" class="brew-art" style="background-position:'+(i%4)*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>';

  const gift=()=>practice()?'练习':'测试';
  const pointsFor=(v,i)=>v.points??(practice()?score[i]:(db.credit['2.'+i]??score[i]));
  const roundScore=()=>sum(R.steps.map(pointsFor));
  const grade=n=>n===20?'gold':n>=12?'silver':'retry';
  let loop,callback,clock=0,paintDue=0;
  function animate(fn){
    callback=fn;
    clock=0;
    timer=1;
    loop??=kontra.GameLoop({blur:true,clearCanvas:false,context:document.createElement('canvas').getContext('2d'),
      update:dt=>{if(callback)clock+=dt*1000},
      render:()=>{
        if(!callback||!clock)return;
        const delta=Math.min(clock,100);
        clock=0;
        const current=callback;
        if(!current(delta)&&current===callback) {halt();save()}
        else if(timer&&performance.now()>paintDue){paintDue=performance.now()+450;save()}
      }
    });
    loop.start();
  }
  function halt(){
    callback=null;timer=0;
    if(loop&&!loop.isStopped)loop.stop();
  }
  function rules(){
    modal('这张工单怎样计分',()=>'<p>每轮从 0 分开始，六段分别为 3、3、3、4、3、4 分。练习只展示本轮表现。测试交单后，整张工单的最高成绩计入课程。</p>'+
      '<h3>哪些操作影响得分</h3><p>开机前可以任意换机和微调。每段按设备和操作分项给分。设备一般占 2 分，同时考查参数、分流的 3 分段中，设备占 1 分。参数、称量、浓缩终点与分流分别占 1 分。其余分数在完成本段后取得。同类失误只记录一次。</p>'+
      '<p>时间按与工单目标的偏差分档。达到参考值可得 1 分，有偏差且在目标的四分之一以内得 0.5 分，超过该范围时保留其余操作分。其他参数需调回课程设定再启动。</p>'+
      '<h3>交单与重试</h3><p>20 分为完美交付，12 至 19.5 分为完成并复盘，低于 12 分重新制备。计时器显示模拟工艺时间，操作速度与成绩无关。</p><p>以上为课程游戏规则。分值、时钟和动画仅供教学，成品质量需另行检验。</p>');
  }
  function badge(){
    return btn('★ '+roundScore()+' / 20　'+gift(),rules,'brew-score','aria-label="本轮得分和规则"');
  }
  function note(kind,text,loss){
    const faults=S.faults??={};
    if(!faults[kind]){
      faults[kind]={text,loss};
      (S.log??=[]).push('△ '+text);
    }
  }
  function mistake(text,kind='parameter',loss=1){
    note(kind,text,loss);
    S.wrong=text;
    draw();
  }
  function seal(config){
    const {products,items,q,special}=config;
    const settings=config.density ? '，'+config.density[0]+' '+S.measured.toFixed(2) : q?'，'+q[0]+' '+(S.setting??q[4])+q[5]:'';
    const splits=special?valves[b][5].map((target,k)=>valves[b][2+k]+' → '+valves[b][4][target]).join('，'):'';
    S.used=items.filter(name=>stored().includes(name));
    S.products=products;
    const detail=config.bins.map(bin=>bin.label+' ← '+bin.items.join('、')).join('，')+'。'+pipes[j][1][config.expected]+settings+'。'+splits;
    S.explain=(S.faults?.time?'工单参考　':'')+pipes[j][3][b]+'　收得'+products.join('、')+'。';
    S.points=Math.max(0,score[j]-sum(Object.values(S.faults||{}).map(f=>f.loss)));
    (S.log??=[]).push('✓ '+detail+'　本段 '+S.points+' / '+score[j]+' 分');
    delete S.wrong;
    R.steps.push(S);
    R.live={version:2,prepared:!!S.prep};
    R.pos=++j;
    if(j===6&&practice()&&roundScore()>=12){
      session().delivered=true;
      session().product=b;
      session().active[3]=b;
    }
    if(j===6&&!practice()){
      const n=roundScore();
      const prior=context().best?.total??earned(2);
      if(n>=prior){
        context().best={total:n,form:b,steps:structuredClone(R.steps)};
        R.steps.forEach((v,i)=>db.credit['2.'+i]=pointsFor(v,i));
      }
      if(n>=12){session().product=b;session().active[3]=b}
    }
    draw();scrollTo(0,0);
    if(j<6){
      const last=R.steps[j-1];
      const line=app.querySelector('.brew-score');
      if(line){
        const gained=document.createElement('span');
        gained.className='brew-gained';
        gained.setAttribute('role','status');
        gained.textContent='收得 '+last.products.join('、')+'　+'+last.points+' / '+score[j-1];
        line.appendChild(gained);
        setTimeout(()=>gained.remove(),1850);
      }
    }
  }
  function start(config) {
    if(S.device!==config.expected) {
      return mistake('这台设备执行“'+pipes[j][1][S.device]+'”。本单需要“'+equipment[j][config.expected]+'”。换机后可继续。','machine',config.special&&config.q&&score[j]===3?1:2);
    }
    const q=config.q;
    if(q){
      const val=S.setting??q[4];
      if(val<q[6]||val>q[7]){
        if(['h','min'].includes(q[5])){
          const gap=Math.abs(val-q[6])/q[6];
          note('time',q[0]+' '+val+' '+q[5]+'，工单参考 '+rangeText(q)+'。本轮按设定时间模拟。',gap<=.25 ? .5 : 1);
        }else return mistake(q[0]+'为 '+val+q[5]+'，请调至 '+rangeText(q)+' 后启动。');
      }
    }
    S.fill=config.items.map(t=>config.bins.findIndex(group=>group.items.includes(t)));
    if(config.density) {
      const initial=b===1?1.04:j===1?1.01:1.19;
      return update({stage:'density',densityIndex:0,measured:initial,samples:[initial]});
    }
    update({stage:'run',progress:0,begun:false});
  }
  function rangeText(q) {
    return (q[6]===q[7]?q[6]:q[6]+'～'+q[7])+' '+q[5];
  }
  function stepHint(config) {
    if(S.stage==='density'){
      const d=config.density;
      return '取样测定'+d[0]+'。'+(practice()?'目标 '+rangeText(d)+'。':'')+'核对读数，决定是否收膏。';
    }
    if(S.stage==='collect') {
      const v=valves[b];
      if(S.amounts.every(value=>value===100)) return '两路已收齐，封存后可继续下一步。';
      if(S.amounts[S.feed]>=100)return '当前出口已排空。点另一出口，再点接收瓶。';
      if(S.routes[S.feed]!=null)return '当前管路已连接。点“继续输送”接着收液。';
      return practice()?'点“'+v[4][v[5][S.feed]]+'”接收'+v[S.feed+2]+'。'+v[6]:'已选中'+v[S.feed+2]+'，点接收瓶开泵。';
    }
    if(S.stage==='run')return S.faults?.time?.text|| (practice()?guide[b][j]:'留意设备状态，等出料后接收。');
    const q=config.weighing?null:config.q;
    if(S.device==null)return practice()?'点“'+equipment[j][config.expected]+'”整盘投料。'+guide[b][j]:'选择一台设备，整盘投料。开机前可更换设备。';
    if(practice()&&S.device!==config.expected)return '这台设备执行“'+pipes[j][1][S.device]+'”。本段应选“'+equipment[j][config.expected]+'”。'+guide[b][j];
    if(q&&practice()){
      const v=S.setting??q[4];
      const state=v<q[6]?'偏低 ↑':v>q[7]?'偏高 ↓':'符合要求 ✓';
      return q[0]+'参考 '+rangeText(q)+'，当前'+state+'。'+(v>=q[6]&&v<=q[7]?'可以开机。':'调整滑块或点选数值。');
    }
    if(q&&!S.settingChecked){
      const time=['h','min'].includes(q[5]);
      return (time?'点选时长，或拖动滑块微调。':'调节'+q[0]+'，可用加减键微调。')+'确认后点“开机”。';
    }
    return '已选“'+equipment[j][S.device]+'”。核对后点“开机”。';
  }
  // Move one shared cue between the controls. Only practice identifies the right answer.
  function cue(selector, reveal=false){
    const room=app.querySelector('.ex-room');
    if(!room)return;
    const targets=selector?[...room.querySelectorAll(selector)].filter(el=>!el.disabled):[];
    room.querySelectorAll('.brew-cue').forEach(el=>{
      if(!targets.includes(el))el.classList.remove('brew-cue');
    });
    targets.forEach(el=>el.classList.add('brew-cue'));
    if(!reveal||!targets.length)return;
    const dest=targets[0].closest('.brew-adjust,.ex-controls')||targets[0];
    requestAnimationFrame(()=>{
      if(!dest.isConnected||!targets[0].classList.contains('brew-cue'))return;
      const r=dest.getBoundingClientRect();
      if(r.bottom>innerHeight||r.top<0)dest.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  }
  function setupCue(config){
    if(practice()&&S.device!==config.expected){
      cue('[data-device="'+config.expected+'"]');
    }else if(S.device==null||(S.wrong&&S.device!==config.expected)){
      cue(S.wrong?'[data-device]:not(.fault)':'[data-device]');
    }else if(practice()&&config.q&&!config.weighing){
      const q=config.q,v=S.setting??q[4];
      const target=['h','min'].includes(q[5])?'[data-hours="'+q[6]+'"]':'.ex-tune';
      cue(v>=q[6]&&v<=q[7]?'[data-start]':target,true);
    }else if(config.q&&!config.weighing&&(!S.settingChecked||S.wrong)){
      cue('.brew-adjust .brew-time,.brew-adjust .ex-tune',true);
    }else cue('[data-start]',true);
  }
  // One example setting per range. Apply it through the same controls and checks.
  function preset(q) {
    if(!practice()||['h','min'].includes(q[5]))return '';
    const value=Number((q[6]+Math.round((q[7]-q[6])/2/q[3])*q[3]).toFixed(2));
    return btn('设为 '+value+' '+q[5],()=>{
      const input=app.querySelector('#dialsetting');
      input.value=value;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('change'));
    },'brew-preset','data-preset title="使用一组符合工单的参考设定，可继续调整"');
  }
  function setup(config){
    const q=config.weighing?null:config.q;
    const chosen=S.device!=null;
    const table=config.items.map((name,i)=>'<div class="brew-herb" style="--i:'+i+'">'+material(name)+'<b>'+name+
      (config.weighing&&name==='干姜'?' '+S.setting.toFixed(1)+'g':'')+'</b></div>').join('');
    const tray='<div class="brew-tray '+(chosen?'brew-loaded':'')+'"><div class="brew-caption">'+(chosen?'已选设备':S.prepared?'备料就绪':'本批物料')+
      ' · '+config.items.length+' 份</div><div class="brew-slots">'+table+'</div></div>';
    const devices=pipes[j][1].map((label,i)=>{
      const pick=S.device===i;
      const mark=S.wrong&&pick&&config.expected!==i?' fault':pick?' brew-picked':'';
      return btn(machine(sprites[j][i])+'<b>'+equipment[j][i]+'</b><small>'+label+'</small>',()=>{
        update({device:i,settingChecked:false});
        const dst=app.querySelector('[data-device="'+i+'"] .brew-art');
        if(!dst||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        const to=dst.getBoundingClientRect();
        app.querySelectorAll('.brew-herb>i,.brew-herb>svg').forEach((item,n)=>{
          const p=item.getBoundingClientRect(),dx=to.left+to.width/2-p.left-p.width/2,dy=to.top+to.height/2-p.top-p.height/2;
          const v=item.cloneNode(true);v.classList.add('brew-flight');
          Object.assign(v.style,{top:p.top+'px',left:p.left+'px',width:p.width+'px',height:p.height+'px'});
          app.querySelector('.brew-game').append(v);
          v.animate([{transform:'scale(1)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-49)+'px) scale(.93)',offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(.25)',opacity:0}],{delay:n*55,duration:370,fill:'both'}).onfinish=()=>v.remove();
        });
      },'brew-unit'+mark,'data-device="'+i+'" aria-pressed="'+pick+'"');
    }).join('');
    if(q) handles.push(()=>{
      const slider=app.querySelector('#dialsetting');
      function increment(direction){
        if(direction>0)slider.stepUp();else slider.stepDown();
        slider.dispatchEvent(new Event('input'));slider.dispatchEvent(new Event('change'));
      }
      app.querySelectorAll('[data-hours]').forEach(el=>el.onclick=()=>{
        slider.value=el.dataset.hours;
        slider.dispatchEvent(new Event('input'));
        slider.dispatchEvent(new Event('change'));
      });
      app.querySelector('[data-minus]').onclick=()=>increment(-1);
      app.querySelector('[data-plus]').onclick=()=>increment(1);
    });
    handles.push(()=>{
      setupCue(config);
      const slider=app.querySelector('#dialsetting');
      if(!slider)return;
      const syncTime=()=>app.querySelectorAll('[data-hours]').forEach(el=>{
        el.setAttribute('aria-pressed',String(Number(slider.value)===Number(el.dataset.hours)));
      });
      syncTime();
      const confirmSetting=()=>{
        syncTime();
        if(!chosen||(S.device!==config.expected&&S.wrong))return;
        S.settingChecked=true;
        const header=app.querySelector('.ex-guide span');
        if(!S.wrong)header.textContent=stepHint(config);
        setupCue(config);
        save();
      };
      slider.addEventListener('input',confirmSetting);
      slider.addEventListener('click',confirmSetting);
    });
    const allocation=practice()&&chosen&&S.device===config.expected?b===0&&j===0?'四味分入四根渗漉柱':config.bins.map(bin=>bin.items.join('、')+' → '+bin.label).join('　'):
      chosen?pipes[j][1][S.device]:'点设备　·　整盘投料';
    return '<div class="brew-game">'+tray+'<div class="brew-units">'+devices+'</div></div>'+
      '<section class="ex-adjust brew-adjust"><strong>'+allocation+'</strong>'+
      (q&&['h','min'].includes(q[5])?'<div class="brew-time">'+(q[5]==='h'?[12,18,24,30]:[30,45,60,90]).map(v=>'<button type="button" data-hours="'+v+'">'+v+' '+q[5]+'</button>').join('')+'</div>':'')+
      (q?'<div class="ex-tune"><button data-minus aria-label="减小设定值">−</button>'+dial('setting',...q.slice(0,6))+'<button data-plus aria-label="增大设定值">＋</button></div>':'')+
      (q?preset(q):'')+btn(chosen?(config.density?'开机并取样':'开机　▶'):'先点设备',()=>start(config),'primary','data-start '+(chosen?'':'disabled'))+'</section>';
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

  function paintRun(){
    const value=S.progress;
    const status=states[j][b][value>=100?2:value>=45?1:0];
    const tank=app.querySelector('.ex-cycle');
    const q=recipes[b][j],time=q&&['h','min'].includes(q[5]);
    tank.style.setProperty('--fill',value+'%');
    tank.querySelector('output').textContent=time?((S.setting??q[4])*value/100).toFixed(1)+' '+q[5]:Math.floor(value)+'%';
    tank.querySelector('.ex-read').textContent=status;
    renderRig(tank.querySelector('canvas'),value/100);
    const toggle=app.querySelector('[data-play]');
    toggle.textContent=value>=100?'运行完成':timer?'暂停':'继续';
    toggle.disabled=value>=100;
    const release=app.querySelector('[data-release]');
    release.textContent=(value>=100?'':'快进并')+(valves[b][0]===j?'分收':j===5?'交单':'出料');
    const next=value<100&&!timer?'[data-play]':'[data-release]';
    if(tank.dataset.next!==next){
      tank.dataset.next=next;
      cue(next,true);
    }
  }
  function play(release){
    if(timer){halt();save();paintRun();return}
    const q=recipes[b][j];
    const duration=(S.prepared ? .65 : 1)*(q&&['h','min'].includes(q[5])?1900+2500*(S.setting??q[4])/q[6]:3400);
    animate(delta=>{
      S.progress=Math.min(100,S.progress+100*delta/duration);
      if(S.progress>=100){
        halt();
        if(j<5&&context().autoRelease!==false&&!sheet.open&&!document.hidden)release();
        else {save();paintRun()}
        return false;
      }
      paintRun();return true;
    });
    paintRun();
  }
  function cycle(config){
    const q=config.q;
    const next=['茯苓与大腹皮','生半夏与干姜','合流器皿','两种芳香油','成型容器'][j];
    handles.push(()=>{
      if(!S.begun&&S.progress<100){S.begun=true;play(release)}
      else paintRun();
    });
    const release=()=>{
      S.progress=100;
      if(config.special)return update({stage:'collect',routes:[],amounts:[0,0],feed:0});
      seal(config);
    };
    function prep(){
      S.prep=true;
      (S.log??=[]).push('提前备好'+next+'，下一段模拟等待缩短');
      const button=app.querySelector('[data-prep]');
      button.disabled=true;
      button.classList.add('ready');
      button.querySelector('b').textContent='✓ 已备好';
      save();
    }
    const clock=q&&['h','min'].includes(q[5]);
    const auto=j<5?'<label class="brew-auto"><input type="checkbox" data-auto '+(context().autoRelease===false?'':'checked')+'>运行后自动出料</label>':'';
    if(auto)handles.push(()=>{
      app.querySelector('[data-auto]').onchange=e=>{context().autoRelease=e.target.checked;save()};
    });
    return '<div class="ex-surface ex-cycle"><section class="ex-console"><div class="ex-monitor"><b>'+equipment[j][config.expected]+
      '</b><output></output><div class="ex-progress"><i></i></div><strong class="ex-read"></strong><span>'+
      (q?q[0]+'　'+(S.setting??q[4])+' '+q[5]:'模拟进度')+(clock?' · 加速模拟':'')+'</span></div>'+
      '<div class="ex-reactor"><canvas width="780" height="440" aria-label="工艺设备运行示意"></canvas></div></section>'+
      (next?btn((j===0?iconTile(4):j===1?iconTile(7):j===3?iconTile(8):machine(j===2?6:13))+'<b>'+(S.prep?'✓ 已备好':'备料 · 下段加速')+'</b><span>'+next+'</span>',prep,'brew-prep '+(S.prep?'ready':''),'data-prep '+(S.prep?'disabled':'')):'')+
      '</div><div class="ex-controls">'+btn('暂停',()=>play(release),'muted','data-play')+auto+'<span role="status">'+(config.special?'接下来分两路收液。':j===5?'本批制备即将完成。':'备料可加速下一段。')+'</span>'+
      btn('出料',release,'primary','data-release')+'</div>';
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
      if(timer) return toast('输送中，可点暂停。');
      if(S.amounts[feed]>0)return toast('点继续输送，或切换出口。');
      const routes=S.routes.slice();
      routes[feed]=k;
      S.routes=routes;delete S.wrong;draw();app.querySelector('[data-pump]')?.click();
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
      const next=done?'[data-seal]':S.amounts[feed]>=100?'[data-port="'+(1-feed)+'"]':
        active!=null?'[data-pump]':practice()?'[data-jar="'+v[5][feed]+'"]':'[data-jar]';
      cue(next,true);
    });
    function pump() {
      if(timer){draw();return}
      if(active!==v[5][feed]){
        const routes=S.routes.slice();
        routes[feed]=null;
        S.routes=routes;
        return mistake(v[feed+2]+'误接至“'+v[4][active]+'”，已停泵。'+v[6],'route');
      }
      cue(null);
      app.querySelector('[data-pump]').textContent='暂停输送';
      app.querySelector('.ex-guide span').textContent='正在输送'+v[feed+2]+'，收齐后自动切换。';
      animate(delta=>{
        S.amounts[feed]=Math.min(100,S.amounts[feed]+delta/9);
        if(S.amounts[feed]>=100) {
          if(S.amounts.every(x=>x>=100))seal(config);else update({feed:1-feed});
          return false;
        }
        paint();
        return true;
      });
    }
    return '<div class="ex-surface ex-flow"><canvas></canvas><div>'+outlets+'</div><div>'+jars+'</div></div>'+
      '<div class="ex-controls">'+btn('复位',()=>update({amounts:[0,0],routes:[],feed:0}),'muted')+
      '<span>'+(done?'两路已收齐，请封存。':S.amounts[feed]>=100?'已排空，点另一出口。':active==null?'已选 '+v[feed+2]+'，请点接收瓶。':v[feed+2]+' → '+v[4][active])+'</span>'+
      (done?btn('封存两路',()=>seal(config),'primary','data-seal'):btn('继续输送',pump,'primary','data-pump '+(active==null||S.amounts[feed]>=100?'disabled':'')))+'</div>';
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
    const advance=()=>update({densityIndex:n+1,measured:readings[n+1],samples:[...S.samples,readings[n+1]]});
    const rewind=()=>update({densityIndex:n-1,measured:readings[n-1],samples:[...S.samples,readings[n-1]]});
    const stop=()=>{
      if(!good) return mistake('测得 '+value.toFixed(2)+'，要求 '+rangeText(d)+'。'+advice,'density');
      S.log??=[];
      S.log.push('模拟相对密度 '+S.samples.map(x=>x.toFixed(2)).join(' → '));
      seal(config);
    };
    handles.push(()=>{
      const more=last?'[data-back]':'[data-concentrate]';
      cue(!fresh?'[data-weigh]':practice()?(good?'[data-stop]':more):more+',[data-stop]',true);
    });
    const instruction=!fresh?'请点“取样测定”，查看本段的读数。':
      practice()?advice:'对照本品工艺要求，决定下一步。';
    const position=x=>(x-readings[0])/(readings.at(-1)-readings[0])*100;
    const scale=fresh&&practice()?'<div class="brew-density"><i style="left:'+position(low)+'%;width:'+(position(high)-position(low))+'%"></i><b style="left:'+position(value)+'%"></b></div><small>绿色区间　'+rangeText(d)+'</small>':'';
    const panel='<div class="ex-density"><div class="ex-monitor"><b>'+label+
      '</b><output>'+(fresh?value.toFixed(2):'待取样')+'</output>'+scale+'<span>模拟读数　'+
      (S.samples.map(x=>x.toFixed(2)).join(' → ')||'暂无记录')+'</span></div>'+
      '<div class="ex-concentrator" style="--tone:'+['#db993c','#c18331','#a76523','#84441b','#683315'][n]+'">'+
      glass(85-n*13)+'<b>浓缩罐</b></div></div>';
    return '<div class="ex-surface">'+panel+'</div><div class="ex-controls">'+
      (!fresh?btn('取样测定',takeSample,'muted','data-weigh'):'')+
      (last?btn('回到上次留样',rewind,'muted','data-back'):btn('浓缩并取样',advance,'muted','data-concentrate '+(fresh?'':'disabled')))+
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
        return mistake('本批干姜净重应为 '+rangeText(q)+'，当前为 '+measured.toFixed(1)+' g。调整称量后再移交。','mass');
      }
      update({weighed:true,held:null});
    };
    handles.push(()=>{
      const slider=app.querySelector('#dialsetting');
      if(!slider){cue('[data-tare]',true);return}
      showMassCue(mass);
      function trim(direction){
        direction>0?slider.stepUp():slider.stepDown();
        slider.dispatchEvent(new Event('input'));
        slider.dispatchEvent(new Event('change'));
      }
      app.querySelector('[data-minus]').onclick=()=>trim(-1);
      app.querySelector('[data-plus]').onclick=()=>trim(1);
    });
    function showMassCue(v){
      const ready=practice()?v>=q[6]&&v<=q[7]:v>0&&!S.wrong;
      if(practice()){
        const delta=Number((q[6]-v).toFixed(1));
        const guide=app.querySelector('.ex-weight > span');
        guide.textContent='目标 '+rangeText(q)+'　'+(ready?'✓ 净重符合工单':(delta>0?'还需加':'请减去')+Math.abs(delta).toFixed(1)+' g');
        guide.classList.toggle('brew-accurate',ready);
      }
      cue(ready?'[data-move]':'.ex-weight .ex-tune');
    }
    const change=value=>{
      app.querySelector('[data-net]').textContent=value.toFixed(1);
      app.querySelector('[data-move]').disabled=value<=0;
      showMassCue(value);
      app.querySelector('.ex-load').style.setProperty('--portion',Math.sqrt(value/18));
    };
    const instrument='<div class="ex-balance"><div class="ex-load" style="--portion:'+Math.sqrt(mass/18)+'">'+iconTile(7)+'</div>'+
      '<div class="ex-pan"></div><div class="ex-scale"><span>'+(zeroed?'净重':'空皿')+'</span><output><b data-net>'+readout+
      '</b> g</output>'+btn('去皮',tare,'muted','data-tare '+(zeroed?'disabled':''))+'</div></div>';
    const adjust=zeroed?'<div class="ex-tune"><button data-minus aria-label="减去 0.1 克">−</button>'+
      dial('setting','干姜',0,18,.1,0,'g',change)+'<button data-plus aria-label="加上 0.1 克">＋</button></div>':'';
    return '<div class="ex-surface">'+instrument+'</div><div class="ex-controls ex-weight">'+adjust+(zeroed?preset(q):'')+
      '<span>'+message+'</span>'+btn(practice()?'移入托盘':'验收称量并移入托盘',confirm,'primary','data-move '+(mass<=0?'disabled':''))+'</div>';
  }

  function work() {
    const config=plan();
    const weigh=config.weighing&&!S.weighed&&!S.stage;
    const content=weigh?balance(config):S.stage==='density'?concentrate(config):S.stage==='collect'?collect(config):S.stage==='run'?cycle(config):setup(config);
    const title=weigh?'干姜称量':S.stage==='density'?'浓缩取样':S.stage==='run'?'运行与检查':S.stage==='collect'?'双路收集':'分料与装机';
    const value=score[j];
    return '<section class="ex-bench"><div class="ex-guide '+(S.wrong?'error':'')+'" role="status"><b>'+
      (S.wrong?'请调整':practice()?'秦老师':title)+'</b><span>'+(S.wrong||(weigh?'用电子天平称取干姜。去皮后读净重，称量皿的质量不计入投料。':stepHint(config)))+'</span><small>'+
      ('第 '+(j+1)+' 段 · '+value+' 分')+'</small></div>'+content+'</section>';
  }
  return {open,render,pause};
})();


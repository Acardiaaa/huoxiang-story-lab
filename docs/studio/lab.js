'use strict';
const app=document.querySelector('#app'),sheet=document.querySelector('#sheet'),msg=document.querySelector('#msg');
const key='hx.studio.v2', empty=()=>({credit:{},runs:{},active:[0,0,1,1,0,0,0],person:[],notes:{},guide:false,product:null,last:0});
let db=empty(),storageOK=true;
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageOK=false}
const esc=x=>String(x??'').replace(/[&<>"']/g,y=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[y]));
const save=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{storageOK=false}};
const sum=a=>a.reduce((x,y)=>x+y,0), num=n=>String(n+1).padStart(2,'0');
const points=c=>sum(chapters[c][4]), earned=c=>sum(chapters[c][4].map((_,j)=>db.credit[c+'.'+j]||0)), total=()=>sum(chapters.map((_,i)=>earned(i)));
const finished=c=>c===2&&db.extract?.best?db.extract.best.total>=12:chapters[c][4].every((_,j)=>db.credit[c+'.'+j]!=null)&&Object.keys(db.runs).some(k=>k.startsWith(c+'-')&&db.runs[k].steps.length===chapters[c][4].length);
const count=()=>chapters.filter((_,i)=>finished(i)).length;
// The original runs, credits and product remain the assessment record.
// Keep the existing extraction practice orders, including partially prepared batches.
function initModes(){
 db.extract ??= {mode:Object.keys(db.runs).length?'exam':'study',practice:{},desk:true};
 db.study ??= {runs:{},active:[...db.active],last:null,product:null};
 if(db.last===2 && db.extract.mode==='study' && Object.keys(db.extract.practice).length) db.study.last??=2;
}
initModes();
const isStudy=()=>db.extract.mode==='study';
const session=()=>isStudy()?db.study:db;
function setMode(mode){
 db.extract.mode=mode;
 if(c>=0)session().last=c;
 save();
}
const stepCount=run=>run?.steps.filter(Boolean).length||0;
function practiceRuns(i){
 return i===2?Object.entries(db.extract.practice):
   Object.entries(db.study.runs).filter(([key])=>key.startsWith(i+'-')).map(([key,r])=>[+key.slice(2),r]);
}
function studied(i){
 if(i===2&&db.study.delivered)return true;
 return practiceRuns(i).some(([,r])=>stepCount(r)===chapters[i][4].length &&
   (i!==2 || sum(r.steps.map((s,n)=>s.points??chapters[i][4][n]))>=12));
}
const completedStation=i=>isStudy()?studied(i):finished(i);
const studyCount=()=>chapters.filter((_,i)=>studied(i)).length;
function switchMode(mode){
 if(db.extract.mode===mode)return;
 setMode(mode);
 route();
 toast(isStudy()?'学习进度已恢复，练习不计入测试。':'已切换至测试。提交前请核对，首次验收计分。');
}
function modes(){
 return '<div class="lab-modes" role="group" aria-label="研习模式">'+
  ['study','exam'].map((mode,i)=>btn(icon(i?'flask':'book',17)+(i?'测试':'学习')+'<span>模式</span>',
   ()=>switchMode(mode),'','aria-pressed="'+(db.extract.mode===mode)+'" aria-label="'+(i?'测试模式':'学习模式')+'"')).join('')+'</div>';
}
let c=-1,b=0,j=0,R,S,action=[],mAction=[],handles=[],dragId='',toastTimer,flash='';
function icon(type,size=20){
 const paths={
 leaf:'M12 22C12 13 15 8 21 4M12 17C7 13 10 3 22 2C22 11 21 15 12 17ZM11 20C4 20 2 16 2 10C8 10 12 14 11 20Z',
 book:'M12 6Q6 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q18 3 12 6V21M5 9L9 10M15 10L19 9',
 flask:'M8 3H16M10 3V10L4 19Q3 22 6 22H18Q21 22 20 19L14 10V3M7 15H17',
 arrow:'M3 12H21M14 5L21 12L14 19',back:'M21 12H3M10 5L3 12L10 19',
 close:'M5 5L19 19M19 5L5 19',ok:'M4 12L10 18L21 6',
 user:'M5 21V19Q5 14 12 14Q19 14 19 19V21M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7',
 info:'M12 11V17M12 7V7.3M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12',
 list:'M9 5H21M9 12H21M9 19H21M3 5H4M3 12H4M3 19H4',
 pen:'M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10',
 redo:'M4 4V10H10M4 10A9 9 0 1 1 6 18',
 download:'M12 2V16M7 11L12 16L17 11M3 17V21H21V17',
 pin:'M12 22S20 14 20 10A8 8 0 1 0 4 10Q4 14 12 22M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10'};
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[type]+'"/></svg>';
}
function btn(label,fn,cl='',attrs=''){return '<button type="button" class="'+cl+'" data-act="'+(action.push(fn)-1)+'" '+attrs+'>'+label+'</button>'}
function mbtn(label,fn,cl=''){return '<button type="button" class="'+cl+'" data-ma="'+(mAction.push(fn)-1)+'">'+label+'</button>'}
function toast(t){msg.textContent=t;msg.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>msg.classList.remove('show'),2800)}
function modal(title,render){
 mAction=[];sheet.innerHTML='<div class="mtitle"><h2 id="sheet-title">'+title+'</h2>'+mbtn(icon('close')+'关闭',()=>sheet.close(),'muted')+'</div><div class="mcontent">'+render()+'</div>';
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0
}
sheet.addEventListener('click',e=>{let n=e.target.closest('[data-ma]');if(n)mAction[n.dataset.ma]();else if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)sheet.close()});
app.addEventListener('click',e=>{let n=e.target.closest('[data-act]');if(n&&!n.disabled&&!frame)action[n.dataset.act]()});
function profile(exporting=false){
 modal(exporting?'登记后导出报告':'研习登记',()=>'<p>姓名和学号用于生成个人实验报告。可以先匿名体验，交报告前补填。</p><form id="person"><label>姓名<input maxlength="28" required value="'+esc(db.person[0])+'"></label><label>学号<input maxlength="32" required value="'+esc(db.person[1])+'"></label><button class="primary">保存登记</button></form><p class="sub">记录保存在当前浏览器。共用设备请先导出报告，再清空个人记录。</p>'+mbtn('清空本机研习记录',()=>modal('清空记录？',()=>'<p>本机登记、分数、笔记与全部实验进度将被清空。</p>'+mbtn('保留记录',()=>sheet.close(),'primary')+mbtn('确认清空',()=>{db=empty();initModes();save();sheet.close();go(-1);draw()},'red')),'muted'));
 sheet.querySelector('form').onsubmit=e=>{e.preventDefault();const a=[...e.target.querySelectorAll('input')].map(x=>x.value.trim());if(a.includes(''))return toast('请填写完整');db.person=a;save();sheet.close();draw();if(exporting)exportReport();else toast('已登记')};
}
function help(){
 modal('第一次来实验室',()=>'<p>藿香正气系列制剂源于《太平惠民和剂局方》藿香正气散。现代品种的药典功能为解表化湿、理气和中。不同剂型的制法、指标和证据各有侧重。</p><h3>今天的工作</h3><p>先到动物观察台，选一个可以测量的问题。把实验记录带到色谱台，再接通制备设备、抽检样品，最后核对机制、主治和安全报告。每个台位都能直接进入。</p><h3>学习模式</h3><p>先看操作提示，再动手。点「看原理」可查看判断依据。点「选练步骤」可以跳到指定任务。提取工艺需要使用上一步的产物，按顺序完成。学习时的试错不影响测试成绩。点「图鉴与记录」可以查看已收集的插画。工坊挑战支持拖动、点选和数字键分拣，连击单独记录。</p><h3>测试模式怎样计分</h3><p>自由试调、移动样品和预览都可以反复进行。提取工艺按操作分项计分，取完整测试工单的最高分。其他实验台按首次验收计分，纠正后继续。满分 100 分。</p><p>“依据与笔记”可记录自行检索的证据。“测试记录”可查看操作并导出报告。这里使用论文汇总数据与明确标识的教学情境，供教学研习。</p>'+mbtn('开始药效学评价 '+icon('arrow'),()=>go(0),'primary'))
}
const runLabel=(i,k)=>i===0?studies[k].tag:(i===2||i===3)?forms[k]:chapters[i][0];
function gradedRuns(i){
 const best=db.extract?.best;
 if(i===2&&best)return [['2-'+best.form,{steps:best.steps}]];
 return Object.entries(db.runs).filter(([key])=>key.startsWith(i+'-'));
}
function record(){
 modal('测试记录',()=>'<div class="reporthead"><b>'+esc(db.person.join(' · ')||'体验学员')+'</b><strong>'+total()+' / 100 分</strong></div><p>'+count()+' / 7 站完成 · 提取工艺保留最佳完整工单，其他实验台按首次验收计分。</p>'+mbtn(icon('download')+'导出实验报告',exportReport,'primary')+mbtn(icon('user')+'登记信息',profile,'muted')+chapters.map((a,i)=>'<section class="entry">'+mbtn(num(i)+'　'+a[0]+'<b>'+earned(i)+' / '+points(i)+' 分　→</b>',()=>go(i),'row')+a[5].map((k,l)=>'<div class="scoreline">'+k+'<span>'+(db.credit[i+'.'+l]??'待提交')+' / '+a[4][l]+'</span></div>').join('')+gradedRuns(i).map(([k,h])=>{return h.steps.length||h.live?.wrong?'<details><summary>'+runLabel(i,+k.split('-')[1])+' · 操作记录</summary>'+[...h.steps,...(h.live?.wrong?[h.live]:[])].map((v,l)=>'<p><b>'+a[5][l]+'</b><br>'+esc(v.log.join(' → '))+'<br>'+esc(v.explain||v.wrong)+'</p>').join('')+'</details>':''}).join('')+(db.notes[i]?'<p>'+esc(db.notes[i])+'</p>':'')+'</section>').join('')+'<p class="sub">成绩按本浏览器的操作记录生成，供课堂形成性评价。</p>')
}
function exportReport(){
 if(!db.person.length){profile(true);return}
 let out=['# 藿香正气虚拟实验室 · 研习报告',db.person.join('　'),new Date().toLocaleString('zh-CN'),'完成 '+count()+'/7　得分 '+total()+'/100','提取工艺按完整测试工单最高分计入，其余按各步首次提交计分。模拟记录限教学使用。'];
 chapters.forEach((a,i)=>{
 out.push('## '+num(i)+' '+a[0]+'　'+earned(i)+'/'+points(i),a[5].map((n,l)=>n+' '+(db.credit[i+'.'+l]??'待提交')+'/'+a[4][l]).join('　'));
 gradedRuns(i).forEach(([k,r])=>{let id=+k.split('-')[1];out.push('### '+runLabel(i,id));[...r.steps,...(r.live?.wrong?[r.live]:[])].forEach((v,l)=>out.push('**'+a[5][l]+'**　'+v.log.join(' → ')+'  \n'+(v.explain||v.wrong)));out.push('资料依据　'+sources(i,id).map(t=>refs[t][0]+'（'+refs[t][1]+'）').join(' / '))});
 if(db.notes[i])out.push('个人笔记　'+db.notes[i])
 });let url=URL.createObjectURL(new Blob(['\ufeff'+out.join('\n\n')],{type:'text/markdown;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='藿香正气研习报告.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
}
function sources(i,k){return [[studies[i===0?k:0].key],['s','x'],['p','t'],['p'],['h'],['p','r','h'],['v','a','d']][i]}
function references(){
 modal('研究依据与笔记',()=>'<h3>'+chapters[c][0]+([0,2,3].includes(c)?' · '+runLabel(c,b):'')+'</h3>'+sources(c,b).map(k=>{const [a,d,u]=refs[k];return '<p>'+(u?'<a target="_blank" rel="noreferrer" href="'+u+'">'+a+' ↗</a>':'<b>'+a+'</b>')+'<br>'+d+'</p>'}).join('')+'<label>个人笔记<textarea rows="5" maxlength="3000" placeholder="记录你检索的题名、对照设置或仍有疑问的结论…">'+esc(db.notes[c])+'</textarea></label><small>两种模式共用笔记，自动保存到本机，随测试报告导出。</small>');sheet.querySelector('textarea').oninput=e=>{db.notes[c]=e.target.value;save()}
}
function nav(){
 if(isStudy())return studyMap();
 modal('切换测试台',()=>chapters.map(([title],i)=>mbtn(num(i)+'　'+title+'<b>'+(finished(i)?'已完成':earned(i)+' / '+points(i)+' 分')+'</b>',()=>go(i),'row')).join(''))
}
function go(i){
 if(sheet.open)sheet.close();
 let h=i<0?'#lab':'#station-'+(i+1);if(location.hash===h)route();else location.hash=h
}
function route(){
 sheet.close();let n=location.hash.match(/^#station-([1-7])$/);c=n?+n[1]-1:-1;
 if(c>=0){session().last=c;openRun(session().active[c])}else draw();
 window.scrollTo(0,0)
}
function openRun(k){
 if(c===2) return extraction.open(k);
 b=k;session().active[c]=k;
 R=session().runs[c+'-'+b]??={steps:[],live:{},ready:c!==0};
 if(isStudy())R.drafts??={};
 j=R.pos??R.steps.length;draw()
}
function head(){
 const brand=c<0?'<span class="brandmark">'+icon('leaf',29)+'</span><h1>藿香正气 <span>虚拟实验室</span></h1>':
  btn(icon('back')+'实验室',()=>go(-1),'ghost','aria-label="返回实验室"')+'<i></i>'+
  btn(icon('list')+'<b>'+num(c)+' '+chapters[c][0]+'</b>',nav,'ghost','title="切换实验台"');
 const log=isStudy()?btn(icon('book')+'<span>图鉴与记录</span>',studyMap,'ghost','aria-label="学习记录"'):
  btn(icon('book')+'<span>测试记录</span><strong>'+total()+' 分</strong>',record,'ghost','aria-label="测试记录"');
 return '<header><div class="brand">'+brand+'</div>'+(c===2?'':modes())+
  '<div class="tools">'+(c<0?btn(icon('info')+'<span>研习说明</span>',help,'ghost','aria-label="研习说明"'):
  btn(icon('pen')+'<span>依据与笔记</span>',references,'ghost','aria-label="依据与笔记"'))+
  log+soundControl()+btn(icon('user')+'<span>'+esc(db.person[0]||'登记')+'</span>',profile,'user','aria-label="个人登记"')+'</div></header>'
}
function home(){
 const state=session(),study=isStudy();
 const fresh=study?state.last==null:!Object.keys(db.runs).length;
 const next=!fresh&&!completedStation(state.last)?state.last:chapters.findIndex((_,i)=>!completedStation(i));
 const done=next<0;
 const title=done?'七站完成，回看你的实验记录':fresh?(study?'收集七幅本草图鉴':'独立完成七站测试'):chapters[next][0]+([0,2,3].includes(next)?' · '+runLabel(next,state.active[next]):'');
 const subtitle=study?(fresh?'点仪器接任务，完成一站解锁一幅插画。学习不计入测试。':done?'翻开图鉴，查看七站收获。':relics[next][2]):
  '满分 100 分。制备取最佳完整工单，其余按每步首次验收计分。';
 const spots=chapters.map(([name,d,x,y],i)=>btn('<b>'+(completedStation(i)?icon('ok',16):num(i))+'</b>'+name+'<i></i>',()=>go(i),
  'spot '+(next===i?'now ':'')+(completedStation(i)?'done':''),'style="--x:'+x+'%;--y:'+y+'%" title="'+d+'"')).join('');
 const progress='<div><b>'+(study?studyCount():count())+' / 7 站</b><div class="meter">'+chapters.map((_,i)=>'<i class="'+(completedStation(i)?'lit':'')+'"></i>').join('')+'</div></div>';
 const start=btn((done?'查看记录':(fresh?'开始':'继续')+(study?'学习':'测试'))+icon('arrow'),()=>done?(study?studyMap():record()):go(next),'primary big');
 return '<div class="home">'+head()+'<div class="scene"><div class="room"><img src="lab.webp" alt="本草实验室，选择仪器开始研习" draggable="false">'+spots+
  (study?btn('<i class="ex-tile"></i><span><small>工坊挑战</small>分拣急件</span>'+icon('arrow',18),dispatchGame,'game-entry'):'')+
  '</div></div><div class="desk"><div class="task"><div class="stamp">'+(study?'<img src="../assets/teacher-qin.png" alt="">':icon('flask',33))+'</div><div><small>'+(study?'秦老师的委托 · 学习模式':'测试模式 · 独立操作')+
  '</small><h2>'+title+'</h2><p>'+subtitle+'</p></div></div><div class="next">'+progress+(study&&!done?btn('选练步骤',studyMap,'muted'):'')+start+
  '</div></div><footer><span><a href="../">课程首页</a>　仅供教学，实际用药请遵医嘱。'+(storageOK?'':' 当前浏览器无法存档，请及时导出。')+
  '</span><div><img alt="复旦大学" src="fudan-university-official.png"><img alt="上海医学院" src="shanghai-medical-college-official.png"></div></footer></div>'
}
// A practice step can be opened directly. Unattempted steps never receive credit.
function studyAt(i,k,l){
 const state=db.study;
 state.active[i]=k;
 if(i===2)db.extract.desk=l==null;
 else if(l!=null){
  const run=state.runs[i+'-'+k]??={steps:[],live:{}};
  run.ready=true;run.pos=l;
 }
 go(i);
}
const corrected=step=>step?.log?.some(line=>line.startsWith('×')||line.startsWith('△'));
function studyMap(){
 modal('学习记录 · 选练步骤',()=>{
  const rows=chapters.map(([title,, , ,scores,steps],i)=>{
   const k=db.study.active[i],run=practiceRuns(i).find(([id])=>+id===k)?.[1];
   const label=[0,2,3].includes(i)?' · '+runLabel(i,k):'';
   const status=studied(i)?'已完成':stepCount(run)+' / '+scores.length;
   const buttons=i===2?forms.map((form,f)=>mbtn(form.slice(4)+' '+stepCount(db.extract.practice[f])+'/6',()=>studyAt(i,f,0),'muted')).join(''):
    steps.map((step,l)=>{
     const v=run?.steps[l];
     return mbtn((corrected(v)?'↻ ':v?'✓ ':'')+step,()=>studyAt(i,k,l),corrected(v)?'revise':v?'passed':'muted');
    }).join('');
   return '<section class="study-entry">'+mbtn('<strong>'+num(i)+'　'+title+label+'</strong><b>'+status+icon('arrow',16)+'</b>',()=>studyAt(i,k),'row')+
     '<div>'+buttons+'</div></section>';
  }).join('');
  return collection()+'<p>完成 '+studyCount()+' / 7 站。点步骤直接练习，提取工艺按物料顺序制备。每站完成一条路线即可。</p><small>✓ 已完成　 ↻ 曾订正，可点开重练</small>'+rows+
    '<p class="sub">学习进度独立保存。切到测试模式可查看分数并导出测试报告。</p>';
 });
}
function review(){return !!R.steps[j] && !(isStudy()&&c!==2&&R.drafts?.[j])}
function update(v){if(review())return;Object.assign(S,v);delete S.wrong;draw()}
function check(ok,answer,explain,why){
 if(review())return;
 if(!isStudy()){
  const id=c+'.'+j;
  S.practice??=db.credit[id]!=null;
  db.credit[id]??=ok?chapters[c][4][j]:0;
 }
 (S.log??=[]).push((ok?'✓ ':'× ')+answer);
 if(!ok){S.wrong=why;cueSound('miss');draw();return}
 S.explain=explain;delete S.wrong;
 R.steps[j]=S;
 if(isStudy())delete R.drafts[j];else R.live={};
 R.pos=j;
 draw();cueSound('ok');celebrate()
}
function retryStep(){
 R.drafts[j]={};
 draw();scrollTo(0,0);
}
function followingStep(){
 const length=chapters[c][4].length;
 if(!isStudy())return j+1;
 for(let offset=1;offset<length;offset++){
  const l=(j+offset)%length;
  if(!R.steps[l]||R.drafts[l])return l;
 }
 return length;
}
function nextStep(){jump(followingStep())}
function jump(l){R.pos=j=l;draw();scrollTo(0,0)}
function finish(){
 const a=chapters[c],study=isStudy();
 const endings=[b===6?'继续追踪这 11 批样品。到谱效台看看哪些峰和活性一起变化。':'下一站切换到藿香正气水，分析 11 批样品的谱效数据。','组分筛选提供了体外活性线索。下一站回到完整处方，按目标剂型决定各路物料的去向。','','本次复核仅覆盖选定的含量项目。下一站观察动物组织中的信号变化。','这项机制研究来自运动性热射病动物模型。下一站核对能写入药典主治的内容。','药物警戒台收到一条用药后的皮疹记录。请判断还要追问哪些信息。','个例已整理成模拟报告。可回看操作记录，核对证据与结论。'];
 const recap=R.steps.map((v,i)=>btn('<b>'+num(i)+' '+a[5][i]+'</b><span>'+esc(v.explain)+'</span><em>'+
  (study?(corrected(v)?'订正':'✓'):db.credit[c+'.'+i]+' / '+a[4][i])+'</em>',()=>jump(i),'recap')).join('');
 const redo=study?btn('本站测试',()=>switchMode('exam'),'muted'):
  btn('复做本站',()=>modal('重新练习',()=>'<p>此路线的操作过程将由新记录替换，首次得分与个人笔记保留。</p>'+mbtn('开始复做',()=>{sheet.close();delete db.runs[c+'-'+b];openRun(b)},'primary')),'muted');
 return '<section class="finish">'+(study?award(c):'')+'<small>'+num(c)+'　·　'+(study?'学习回顾':earned(c)+' / '+points(c)+' 分')+'</small><h2>'+runLabel(c,b)+' · 已完成</h2><p>'+endings[c]+'</p>'+
  recap+'<div class="footbuttons">'+btn(study?'学习记录':'查看报告',study?studyMap:record,'muted')+redo+
  btn((c<6?'前往'+chapters[c+1][0]:'返回实验室')+icon('arrow'),()=>go(c===6?-1:c+1),'primary')+'</div></section>'
}
function switcher(){
 if(c===3)return '<select id="batch" aria-label="切换剂型">'+forms.map((n,i)=>'<option value="'+i+'" '+(i===b?'selected':'')+'>'+n+(i===session().product?' · 已送检':'')+'</option>').join('')+'</select>';
 if(c===0)return btn('换方向 ↗',()=>{R.ready=false;draw()},'muted');
 return ''
}
function station(){
 if(c===2)return extraction.render();
 const a=chapters[c];
 if(!R.ready)return head()+intro();
 const top='<nav aria-label="实验步骤">'+a[5].map((name,i)=>btn('<b>'+(R.steps[i]?icon('ok',14):num(i))+'</b>'+name,()=>jump(i),
  i===j?'at':R.steps[i]?'past':'',!isStudy()&&i>R.steps.length?'disabled':i===j?'aria-current="step"':'')).join('')+switcher()+'</nav>';
 const finishedRun=j>=a[4].length;
 if(!finishedRun){
  // Keep the saved result immutable while replaying an instrument or graph.
  S=review()?structuredClone(R.steps[j]):isStudy()?(R.drafts[j]??={}):R.live;
 }
 return head()+'<div class="workspace">'+top+(finishedRun?finish():[animal,spectrum,null,quality,mechanism,indications,safety][c]())+'</div>'
}
function draw(){
 extraction.pause();
 if(typeof stopMotion==="function")stopMotion();sinks={};app.style.removeProperty('--gain');
 action=[];handles=[];app.innerHTML=c<0?home():station();
 if(c===2&&isStudy()&&studied(2)){
  db.study.delivered=true;
  app.querySelector('.brew-end:not(.retry) .brew-actions')?.insertAdjacentHTML('afterend',award(2));
 }
 save();
 const batch=document.querySelector('#batch');if(batch)batch.onchange=e=>openRun(+e.target.value);
 let at=document.querySelector('nav .at');if(at)at.parentNode.scrollLeft=Math.max(0,at.offsetLeft-at.parentNode.offsetLeft-35);
 for(const h of handles)h();
 const feedback=document.querySelector('.feedback');if(feedback)feedback.closest('.bottomline')?.scrollIntoView({block:'nearest'});
}
window.addEventListener('hashchange',route);



'use strict';
const app=document.querySelector('#app'),sheet=document.querySelector('#sheet'),msg=document.querySelector('#msg');
const key='hx.studio.v1', empty=()=>({credit:{},runs:{},active:[0,0,1,1,0,0,0],person:[],notes:{},guide:true,product:null,last:0});
let db=empty(),storageOK=true;
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageOK=false}
const esc=x=>String(x??'').replace(/[&<>"']/g,y=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[y]));
const save=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{storageOK=false}};
const sum=a=>a.reduce((x,y)=>x+y,0), num=n=>String(n+1).padStart(2,'0');
const points=c=>sum(chapters[c][4]), earned=c=>sum(chapters[c][4].map((_,j)=>db.credit[c+'.'+j]||0)), total=()=>sum(chapters.map((_,i)=>earned(i)));
const finished=c=>chapters[c][4].every((_,j)=>db.credit[c+'.'+j]!=null)&&Object.keys(db.runs).some(k=>k.startsWith(c+'-')&&db.runs[k].steps.length===chapters[c][4].length);
const count=()=>chapters.filter((_,i)=>finished(i)).length;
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
 mAction=[];sheet.innerHTML='<div class="mtitle"><h2>'+title+'</h2>'+mbtn(icon('close')+'关闭',()=>sheet.close(),'muted')+'</div><div class="mcontent">'+render()+'</div>';
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0
}
sheet.addEventListener('click',e=>{let n=e.target.closest('[data-ma]');if(n)mAction[n.dataset.ma]();else if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)sheet.close()});
app.addEventListener('click',e=>{let n=e.target.closest('[data-act]');if(n&&!n.disabled)action[n.dataset.act]()});
function profile(exporting=false){
 modal(exporting?'登记后导出报告':'研习登记',()=>'<p>姓名和学号用于生成个人实验报告。可以先匿名体验，交报告前补填。</p><form id="person"><label>姓名<input maxlength="28" required value="'+esc(db.person[0])+'"></label><label>学号<input maxlength="32" required value="'+esc(db.person[1])+'"></label><button class="primary">保存登记</button></form><p class="sub">记录保存在当前浏览器。共用设备请先导出报告，再清空个人记录。</p>'+mbtn('清空本机研习记录',()=>modal('清空记录？',()=>'<p>本机登记、分数、笔记与全部实验进度将被清空。</p>'+mbtn('保留记录',()=>sheet.close(),'primary')+mbtn('确认清空',()=>{db=empty();save();sheet.close();go(-1);draw()},'red')),'muted'));
 sheet.querySelector('form').onsubmit=e=>{e.preventDefault();const a=[...e.target.querySelectorAll('input')].map(x=>x.value.trim());if(a.includes(''))return toast('请填写完整');db.person=a;save();sheet.close();draw();if(exporting)exportReport();else toast('已登记')};
}
function help(){
 modal('第一次来实验室',()=>'<p>藿香正气系列制剂源于《太平惠民和剂局方》藿香正气散。现代品种的药典功能为解表化湿、理气和中。不同剂型的制法、指标和证据各有侧重。</p><h3>今天的工作</h3><p>先到动物观察台，选一个可以测量的问题。把实验记录带到色谱台，再接通制备设备、抽检样品，最后核对机制、主治和安全报告。每个台位都能直接进入。</p><h3>怎样计分</h3><p>每一站按步骤首次提交计分。操作前可以反复调整，首次错误该步记 0 分，纠正后继续。换研究方向、换剂型和复盘都保留首次分数。满分 100 分。</p><p>“实验记录”里可以记下自己检索的证据，查看各步操作和出处，导出报告。这里使用论文汇总数据与明确标识的教学情境，供教学研习。</p>'+mbtn('开始药效学评价 '+icon('arrow'),()=>go(0),'primary'))
}
const runLabel=(i,k)=>i===0?studies[k].tag:(i===2||i===3)?forms[k]:chapters[i][0];
function record(){
 modal('实验记录',()=>'<div class="reporthead"><b>'+esc(db.person.join(' · ')||'体验学员')+'</b><strong>'+total()+' / 100 分</strong></div><p>'+count()+' / 7 站完成 · 每步首次提交计分，纠正和复做保留原分。</p>'+mbtn(icon('download')+'导出实验报告',exportReport,'primary')+mbtn(icon('user')+'登记信息',profile,'muted')+chapters.map((a,i)=>'<section class="entry">'+mbtn(num(i)+'　'+a[0]+'<b>'+earned(i)+' / '+points(i)+' 分　→</b>',()=>go(i),'row')+a[5].map((k,l)=>'<div class="scoreline">'+k+'<span>'+(db.credit[i+'.'+l]??'待提交')+' / '+a[4][l]+'</span></div>').join('')+Object.keys(db.runs).filter(k=>k.startsWith(i+'-')).map(k=>{let h=db.runs[k];return h.steps.length||h.live?.wrong?'<details><summary>'+runLabel(i,+k.split('-')[1])+' · 操作记录</summary>'+[...h.steps,...(h.live?.wrong?[h.live]:[])].map((v,l)=>'<p><b>'+a[5][l]+'</b><br>'+esc(v.log.join(' → '))+'<br>'+esc(v.explain||v.wrong)+'</p>').join('')+'</details>':''}).join('')+(db.notes[i]?'<p>'+esc(db.notes[i])+'</p>':'')+'</section>').join('')+'<p class="sub">成绩按本浏览器的操作记录生成，供课堂形成性评价。</p>')
}
function exportReport(){
 if(!db.person.length){profile(true);return}
 let out=['# 藿香正气虚拟实验室 · 研习报告',db.person.join('　'),new Date().toLocaleString('zh-CN'),'完成 '+count()+'/7　得分 '+total()+'/100','按各步骤首次提交计分。模拟记录限教学使用。'];
 chapters.forEach((a,i)=>{
 out.push('## '+num(i)+' '+a[0]+'　'+earned(i)+'/'+points(i),a[5].map((n,l)=>n+' '+(db.credit[i+'.'+l]??'待提交')+'/'+a[4][l]).join('　'));
 Object.entries(db.runs).filter(([k])=>k.startsWith(i+'-')).forEach(([k,r])=>{let id=+k.split('-')[1];out.push('### '+runLabel(i,id));[...r.steps,...(r.live?.wrong?[r.live]:[])].forEach((v,l)=>out.push('**'+a[5][l]+'**　'+v.log.join(' → ')+'  \n'+(v.explain||v.wrong)));out.push('资料依据　'+sources(i,id).map(t=>refs[t][0]+'（'+refs[t][1]+'）').join(' / '))});
 if(db.notes[i])out.push('个人笔记　'+db.notes[i])
 });let url=URL.createObjectURL(new Blob(['\ufeff'+out.join('\n\n')],{type:'text/markdown;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='藿香正气研习报告.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
}
function sources(i,k){return [[studies[i===0?k:0].key],['s','x'],['p','t'],['p'],['h'],['p','r','h'],['v','a','d']][i]}
function references(){
 modal('研究依据与笔记',()=>'<h3>'+chapters[c][0]+' · '+runLabel(c,b)+'</h3>'+sources(c,b).map(k=>{const [a,d,u]=refs[k];return '<p>'+(u?'<a target="_blank" rel="noreferrer" href="'+u+'">'+a+' ↗</a>':'<b>'+a+'</b>')+'<br>'+d+'</p>'}).join('')+'<label>个人笔记<textarea rows="5" maxlength="3000" placeholder="记录你检索的题名、对照设置或仍有疑问的结论…">'+esc(db.notes[c])+'</textarea></label><small>自动保存到本机，随报告导出。</small>');sheet.querySelector('textarea').oninput=e=>{db.notes[c]=e.target.value;save()}
}
function nav(){modal('切换实验台',()=>chapters.map((a,i)=>mbtn(num(i)+'　'+a[0]+'<b>'+(finished(i)?'已完成':earned(i)+' / '+points(i)+' 分')+'</b>',()=>go(i),'row')).join(''))}
function go(i){
 if(sheet.open)sheet.close();
 let h=i<0?'#lab':'#station-'+(i+1);if(location.hash===h)route();else location.hash=h
}
function route(){
 sheet.close();let n=location.hash.match(/^#station-([1-7])$/);c=n?+n[1]-1:-1;
 if(c>=0){db.last=c;openRun(db.active[c])}else draw();window.scrollTo(0,0)
}
function openRun(k){
 b=k;db.active[c]=k;
 R=db.runs[c+'-'+b]??={steps:[],live:{},ready:c!==0&&c!==2};
 j=R.pos??R.steps.length;draw()
}
function head(){
 return '<header><div class="brand">'+(c<0?'<span class="brandmark">'+icon('leaf',29)+'</span><h1>藿香正气 <span>虚拟实验室</span></h1>':btn(icon('back')+'实验室',()=>go(-1),'ghost')+'<i></i>'+btn(icon('list')+'<b>'+num(c)+' '+chapters[c][0]+'</b>',nav,'ghost'))+'</div><div class="tools">'+(c<0?btn(icon('info')+'<span>研习说明</span>',help,'ghost','aria-label="研习说明"'):btn(icon('pen')+'<span>依据与笔记</span>',references,'ghost','aria-label="依据与笔记"'))+btn(icon('book')+'<span>实验记录</span><strong>'+total()+' 分</strong>',record,'ghost','aria-label="实验记录"')+btn(icon('user')+'<span>'+esc(db.person[0]||'登记')+'</span>',profile,'user','aria-label="个人登记"')+'</div></header>'
}
function home(){
 let next=Object.keys(db.runs).length&&(!finished(db.last)||db.runs[db.last+'-'+db.active[db.last]]?.steps.length<chapters[db.last][4].length)?db.last:chapters.findIndex((_,i)=>!finished(i));
 let fresh=!Object.keys(db.runs).length;
 return '<div class="home">'+head()+'<div class="scene"><div class="room"><img src="lab.webp" alt="阳光下的本草实验室，选择仪器开始研习" draggable="false">'+chapters.map(([name,d,x,y],i)=>btn('<b>'+(finished(i)?icon('ok',16):num(i))+'</b>'+name+'<i></i>',()=>go(i),'spot '+(next===i?'now ':'')+(finished(i)?'done':''),'style="--x:'+x+'%;--y:'+y+'%" title="'+d+'"')).join('')+'</div></div><div class="desk"><div class="task"><div class="stamp">'+icon('flask',33)+'</div><div><small>'+(fresh?'来自秦老师的委托':next<0?'七站研习完成':'今日研习进度')+'</small><h2>'+(fresh?'从一张古方，到一份研究报告':next<0?'整理你的研究发现':chapters[next][0]+' · '+runLabel(next,db.active[next]))+'</h2><p>'+(fresh?'先选一个药效问题，看看实验结果能支持怎样的结论。':next<0?'打开实验记录，回看判断、订正和资料依据。':chapters[next][1])+'</p></div></div><div class="next"><div><b>'+count()+' / 7 站</b><div class="meter">'+chapters.map((_,i)=>'<i class="'+(finished(i)?'lit':'')+'"></i>').join('')+'</div></div>'+btn((fresh?'开始研习':next<0?'查看报告':'继续研习')+icon('arrow'),()=>next<0?record():go(next),'primary big')+'</div></div><footer><span>仅供教学模拟与科研思路训练，实际用药请遵医嘱。'+(storageOK?'':' 当前浏览器无法存档，请及时导出。')+'</span><div><img alt="复旦大学" src="fudan-university-official.png"><img alt="上海医学院" src="shanghai-medical-college-official.png"></div></footer></div>'
}
function review(){return j<R.steps.length}
function update(v){if(review())return;Object.assign(S,v);delete S.wrong;draw()}
function check(ok,answer,explain,why){
 if(review())return;let id=c+'.'+j;S.practice??=db.credit[id]!=null;db.credit[id]??=ok?chapters[c][4][j]:0;
 (S.log??=[]).push((ok?'✓ ':'× ')+answer);
 if(!ok){S.wrong=why;draw();return}
 S.explain=explain;delete S.wrong;R.steps.push(S);R.live={};R.pos=j;
 if(c===2&&R.steps.length===6){db.product=b;db.active[3]=b}
 draw()
}
function nextStep(){j++;R.pos=j;draw();scrollTo(0,0)}
function jump(l){R.pos=j=l;draw();scrollTo(0,0)}
function choose(label,id,field='pick',multi=0,attrs=''){
 let chosen=multi?(S[field]||[]).includes(id):S[field]===id;
 return btn('<span class="tick">'+(chosen?icon('ok',16):'')+'</span>'+label,()=>{
 if(multi){let v=S[field]||[];if(chosen)v=v.filter(a=>a!==id);else v=[...v,id].slice(-multi);update({[field]:v})}else update({[field]:id})
 },'option '+(chosen?'sel '+(review()?'right':S.wrong?'error':''):'')+(multi?' multi':''),'aria-pressed="'+chosen+'" '+(review()?'disabled ':'')+attrs)
}
function order(a){return a.map((_,i)=>i).sort((x,y)=>Math.sin(19*x+5*c+b*7+j*31+2)-Math.sin(19*y+5*c+b*7+j*31+2))}
function options(a,multi=0,field='pick',cls=''){return '<div class="opts '+cls+'">'+order(a).map(i=>choose(a[i],i,field,multi)).join('')+'</div>'}
const equal=(a,d)=>a?.length===d.length&&d.every(v=>a.includes(v));
function submit(label,ready,fn){
 if(review())return '';
 return btn(label+icon('arrow',17),fn,'primary submit',ready?'':'disabled')
}
function board(title,body,brief,controls,cta,tip=''){
 return '<div class="work"><section class="bench"><div class="heading"><div><small>'+runLabel(c,b)+'　/　'+chapters[c][5][j]+'</small><h2>'+title+'</h2></div>'+(c===2?switcher():'')+'<span class="marks">'+(db.credit[c+'.'+j]??'–')+' / '+chapters[c][4][j]+' 分</span></div>'+body+'</section><aside><div class="sideheading">'+icon('pen')+'<b>实验手记</b>'+(tip?btn(db.guide?'收起提示':'秦老师提示',()=>{db.guide=!db.guide;draw()},'link'):'')+'</div>'+(tip&&db.guide&&!review()?'<p class="tip">秦老师　'+tip+'</p>':'')+'<p class="brief">'+brief+'</p>'+controls+
 (review()?'<div class="feedback good">'+icon('ok')+'<div><b>'+(S.practice?'练习完成 · 首次得分保留':db.credit[c+'.'+j]?'已记录 · '+db.credit[c+'.'+j]+' 分':'已完成 · 首答 0 分')+'</b><p>'+S.explain+'</p></div></div>'+btn((j+1===chapters[c][4].length?'查看本站结果':'下一步')+icon('arrow'),nextStep,'primary submit'): (S.wrong?'<div role="alert" class="feedback bad">'+icon('redo')+'<div><b>请调整 · '+(S.practice?'练习保留原分':'本步首答 0 分')+'</b><p>'+S.wrong+'</p></div></div>':'')+cta)+'</aside></div>'
}
function finish(){
 const a=chapters[c],endings=[(b===6?'继续追踪这 11 批样品。到谱效台看看哪些峰和活性一起变化。':'研究记录已归档。下一站切换到藿香正气水，分析 11 批样品的谱效数据。'),'组分筛选提供了体外活性线索。下一站回到完整处方，按目标剂型决定各路物料的去向。','样品已送至质量台。接下来要用这一剂型的标准判读两个模拟批次。','本次复核覆盖选定的含量项目。接下来从质量指标转向动物组织中的信号变化。','这项机制研究来自运动性热射病动物模型。接下来核对能写入药典主治的内容。','适应证卡已经归档。药物警戒台收到一条用药后的皮疹记录。','个例已整理成模拟报告。可以导出整份实验记录，也可以回到任意一站练习。'];
 return '<section class="finish"><small>实验记录 '+num(c)+'　·　'+earned(c)+' / '+points(c)+' 分</small><h2>'+runLabel(c,b)+' · 已完成</h2><p>'+endings[c]+'</p>'+R.steps.map((v,i)=>btn('<b>'+num(i)+' '+a[5][i]+'</b><span>'+v.explain+'</span><em>'+db.credit[c+'.'+i]+' / '+a[4][i]+'</em>',()=>jump(i),'recap')).join('')+'<div class="footbuttons">'+btn('查看报告',record,'muted')+btn('复做本站',()=>modal('重新练习',()=>'<p>此路线的操作过程将由新记录替换，首次得分与个人笔记保留。</p>'+mbtn('开始复做',()=>{sheet.close();delete db.runs[c+'-'+b];openRun(b)},'primary')),'muted')+btn((c<6?'前往'+chapters[c+1][0]:'返回实验室')+icon('arrow'),()=>go(c===6?-1:c+1),'primary')+'</div></section>'
}
function switcher(){
 if(c===3)return '<select id="batch" aria-label="切换剂型">'+forms.map((n,i)=>'<option value="'+i+'" '+(i===b?'selected':'')+'>'+n+(i===db.product?' · 已送检':'')+'</option>').join('')+'</select>';
 if(c===2||c===0)return btn((c===2?'换工单':'换方向')+' ↗',()=>{R.ready=false;draw()},'muted');
 return ''
}
function station(){
 const a=chapters[c];
 S=R.steps[j]||R.live;
 if(!R.ready)return head()+intro();
 let top='<nav>'+a[5].map((name,i)=>btn('<b>'+(i<R.steps.length?icon('ok',14):num(i))+'</b>'+name,()=>jump(i),i===j?'at':i<R.steps.length?'past':'',i>R.steps.length?'disabled':'')).join('')+switcher()+'</nav>';
 return head()+'<div class="workspace '+(c===2?'pipeline':'')+'">'+(c===2&&j<a[4].length?'':top)+(j>=a[4].length?finish():[animal,spectrum,processLab,quality,mechanism,indications,safety][c]())+'</div>'
}
function draw(){
 action=[];handles=[];app.innerHTML=c<0?home():station();save();
 const batch=document.querySelector('#batch');if(batch)batch.onchange=e=>openRun(+e.target.value);
 let at=document.querySelector('nav .at');if(at)at.parentNode.scrollLeft=Math.max(0,at.offsetLeft-at.parentNode.offsetLeft-35);
 for(const h of handles)h();
 const feedback=document.querySelector('.feedback');if(feedback&&feedback.getBoundingClientRect().bottom>innerHeight)feedback.scrollIntoView({block:'nearest'});
}
window.addEventListener('hashchange',route);



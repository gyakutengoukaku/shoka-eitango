const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SZ=20,KEY='tangocho_v1';
const BN={sys:['システム英単語',''],t19:['ターゲット1900','6訂版'],t19v5:['ターゲット1900','5訂版'],t14:['ターゲット1400',''],t12:['ターゲット1200',''],leap:['必携英単語LEAP','改訂版'],leapo:['必携英単語LEAP','旧版'],leapb:['LEAP Basic',''],tep:['鉄壁',''],ou:['単語王2202',''],pass1:['パス単 準1級',''],ex1:['EX 準1級',''],all:['12冊まとめて','']};
let W=[],BY={},BK={},DR={},FN=[],U={},CHP=[],NO={},AO=new Map(),L=[],P={},D={},RST=0,S={book:'sys',dir:'mix',tl:3,op:1,se:'a',nt:.8,hide:true,voice:true,ex:'2027-02-12',fi:0,rt:.9,rl:60,sk:1,si:1,sc:1,sp:1,se2:0,so:1};
const pad=n=>String(n).padStart(2,'0'),fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>fmt(new Date());
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)},gap=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const left=()=>S.ex?gap(today(),S.ex):-1;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const first=m=>m.split('；')[0].replace(/^（[^）]*[A-Za-z~〜][^）]*）/,'')||m;
// 日→英の問題文: 答えの英語が混ざった部分を落とす
const jm=w=>{const c=w.m.split('；').map(x=>x.replace(/（[^）]*[A-Za-z][^）]*）/g,'').trim()).filter(x=>x&&!/[A-Za-z]/.test(x));return(c.length?c:[w.m.replace(/[A-Za-z~]+/g,'')]).slice(0,2).join('；')};
const name=b=>BN[b].filter(Boolean).join(' ');
function setBook(){if(!BK[S.book])S.book='sys';L=BK[S.book].map(id=>BY[id])}
const no=id=>NO[S.book]?.get(id);
const nst=()=>Math.ceil(L.length/SZ),sids=k=>L.slice(k*SZ,k*SZ+SZ).map(w=>w.id);
const cleared=k=>sids(k).every(id=>P[id]&&P[id].c>0);
/* ---------- 保存（端末＋クラウド）。覚えた記録は本ではなく語に付くので、12冊で共通 ---------- */
let db=null,uid=null,ready=false,busy=false;const dirty=new Set();
const setSync=t=>$('#sync').textContent=t;
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify({P,S,D,RST}))}catch(e){}}
function loadLocal(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o){P=o.P||{};Object.assign(S,o.S);D=o.D||{};RST=o.RST||0}}catch(e){}}
function save(id){if(id!=null)dirty.add('p'+(id%10));dirty.add('meta');saveLocal();flush()}
const setT=m=>{if(m.set&&(m.st||0)>(S.st||0)){Object.assign(S,m.set);S.st=m.st;if(W.length)setBook()}};
function mergeMeta(m){if(!m)return;setT(m);
  if((m.rst||0)>RST){RST=m.rst;for(const k in P)if((P[k].t||0)<RST)delete P[k];D={}}
  if((m.rst||0)<RST)return;for(const[d,v]of Object.entries(m.D||{}))if(!D[d]||v.n>D[d].n)D[d]=v}
function mergeP(p){for(const[k,v]of Object.entries(p||{}))if((v.t||0)>=RST&&(!P[k]||(v.t||0)>(P[k].t||0)))P[k]={...v}}
async function pull(){const q=await db.collection('data/users/'+uid).get();const m=q.docs.find(d=>d.id==='meta');mergeMeta(m&&m.data());
  const C={};q.docs.forEach(d=>{if(d.id!=='meta'){const p=d.data().p||{};Object.assign(C,p);mergeP(p)}});
  for(const k in P)if(!C[k]||(P[k].t||0)>(C[k].t||0))dirty.add('p'+(k%10));   // この端末にだけ残っている記録は上げ直す
  const c=m&&m.data()||{},cd=c.D||{};if(Object.keys(D).some(d=>D[d].n>((cd[d]||{}).n||0))||(S.st||0)>(c.st||0)||RST>(c.rst||0))dirty.add('meta');saveLocal()}
async function flush(){if(!db||!ready||busy)return;busy=true;let k;
  try{while(dirty.size){k=[...dirty][0];dirty.delete(k);const ref=db.doc('data/users/'+uid+'/'+k),sn=await ref.get();
      if(k==='meta'){if(sn.exists)mergeMeta(sn.data());const ds={};Object.keys(D).sort().slice(-90).forEach(d=>ds[d]=D[d]);await ref.set({D:ds,rst:RST,set:{book:S.book,dir:S.dir,ex:S.ex,fi:S.fi,...Object.fromEntries(SYN.map(k=>[k,S[k]]))},st:S.st||0})}
      else{if(sn.exists)mergeP(sn.data().p);const p={};for(const i in P)if('p'+(i%10)===k)p[i]=P[i];await ref.set({p})}}
    setSync('記録はクラウドに保存済み。ほかの端末でも続きから使えます。')}
  catch(e){if(k)dirty.add(k);setSync('クラウドに保存できませんでした。この端末には保存済みです。');setTimeout(flush,20000)}
  finally{busy=false}}
async function connect(){try{if(!window.claude)return;db=await claude.use('db');const u=await claude.use('user');if(!db||!u){db=null;return}
    uid=await u.id();await pull();ready=true;setSync('記録はクラウドに保存されます。ほかの端末でも続きから使えます。');home();flush()}
  catch(e){setSync('この端末にだけ保存しています。')}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)pull().then(()=>{if(!$('#study').classList.contains('on'))home();flush()}).catch(()=>{})});
const SYN=['rt','rl','so','sk','si','sc','sp','se2'];   // 端末をまたいで引き継ぐ設定
const pref=(k,v)=>{S[k]=v;S.st=Date.now();save()};
/*AUDIO*/
/* ---------- 復習の間隔（忘却曲線） ---------- */
// FSRS-5 の式と既定の係数(open-spaced-repetition/py-fsrs)。s=思い出せる見込みが90%まで下がる日数、d=その語の難しさ(1〜10)
const FW=[.40255,1.18385,3.173,15.69105,7.1949,.5345,1.4604,.0046,1.54575,.1192,1.01925,1.9395,.11,.29605,2.2698,.2315,2.9898,.51655,.6621];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rAt=(s,n)=>Math.pow(1+19/81*n/s,-.5);
const goal=()=>{const l=left();return l>=0&&l<=14?Math.max(S.rt,.95):S.rt};   // 入試前の2週間は、忘れかける前に見直す
const ivl=p=>clamp(Math.round((p.s||1)*81/19*(Math.pow(goal(),-2)-1)),1,180);
const recall=p=>rAt(p.s||1,Math.max(0,gap(p.l,today())));
const D0=g=>clamp(FW[4]-Math.exp(FW[5]*(g-1))+1,1,10);
function grade(p,g){   // g: 1=誤答 2=時間がかかった 3=正解 4=すぐ正解
  const n=p.l?gap(p.l,today()):0;
  if(!p.l){p.s=FW[g-1];p.d=D0(g);return}
  const s=Math.max(.1,p.s||1),d=p.d||5,R=rAt(s,Math.max(0,n));
  if(n<=0){if(g===1)p.s=Math.min(s,1);return}   // 同じ日の2回目の正解では間隔を伸ばさない
  p.d=clamp(FW[7]*D0(4)+(1-FW[7])*(d-FW[6]*(g-3)*(10-d)/9),1,10);
  p.s=g===1?clamp(FW[11]*Math.pow(d,-FW[12])*(Math.pow(s+1,FW[13])-1)*Math.exp((1-R)*FW[14]),.1,s)
    :Math.min(365,s*(1+Math.exp(FW[8])*(11-d)*Math.pow(s,-FW[9])*(Math.exp((1-R)*FW[10])-1)*(g===2?FW[15]:g===4?FW[16]:1)))}
const isDue=w=>{const p=P[w.id];return p&&p.l&&p.l!==today()&&gap(p.l,today())>=ivl(p)};
const dueAll=()=>L.filter(isDue).sort((a,b)=>recall(P[a.id])-recall(P[b.id])).map(w=>w.id);   // 忘れかけている語から
const revd=()=>{const t=today();let n=0;for(const k in P)if(P[k].rd===t)n++;return n};
const due=()=>{const a=dueAll();return S.rl?a.slice(0,Math.max(0,S.rl-revd())):a};
const lv=id=>{const p=P[id];return !p||!p.l?0:p.x?1:p.s>=21?3:2};
function count(ok){const t=today(),d=D[t]={...(D[t]||{n:0,c:0})};d.n++;if(ok)d.c++}
function record(id,ok,slow,fast){const t=today(),p={...(P[id]||{s:0,c:0,w:0})};if(p.l&&p.l!==t)p.rd=t;
  grade(p,!ok?1:slow?2:fast?4:3);if(ok){p.c++;p.x=0}else{p.w++;p.x=1}
  p.s=Math.round(p.s*100)/100;p.d=Math.round((p.d||5)*100)/100;p.l=t;p.t=Date.now();P[id]=p;count(ok);save(id)}
const md=d=>`${d.getMonth()+1}月${d.getDate()}日`;
// 1語の忘却曲線。左端=最後に答えた日、点=今日、横線=復習を出す高さ
function curve(id){const p=P[id];if(!p||!p.l)return'';const n=Math.max(0,gap(p.l,today())),v=ivl(p),mx=Math.max(7,Math.ceil(Math.max(v,n)*1.6)),X=x=>x/mx*320,Y=r=>4+(1-r)/.3*76,g=goal(),nx=pd(p.l);nx.setDate(nx.getDate()+v);
  const pt=[...Array(41)].map((_,i)=>{const x=i/40*mx;return`${X(x).toFixed(1)},${Y(Math.max(.7,rAt(p.s,x))).toFixed(1)}`}).join(' '),R=recall(p),w=n>=v?'今日の復習に出ます':`次の復習は${md(nx)}（${v-n}日後）`;
  return row('忘却曲線',`<p>いま思い出せる見込み <b class="pc">${Math.round(R*100)}%</b>　${w}</p><svg class="cv" viewBox="0 0 320 84" role="img" aria-label="思い出せる見込みの下がり方"><line x1="0" x2="320" y1="${Y(g)}" y2="${Y(g)}" class="gl"/><line x1="${X(v)}" x2="${X(v)}" y1="4" y2="80" class="gl"/><polyline points="${pt}"/><circle cx="${X(Math.min(n,mx))}" cy="${Y(Math.max(.7,R))}" r="4.5"/></svg><p class="cnt">点が今日。横の点線（${Math.round(g*100)}%）まで下がった日に復習が出ます。</p>`)}
/* ---------- 表示部品 ---------- */
const PF={名:'名詞',動:'動詞',形:'形容詞',副:'副詞',前:'前置詞',接:'接続詞',代:'代名詞',助:'助動詞',熟:'熟語',間:'間投詞'};
const posB=w=>`<span class="pos">${w.pos.split(/[・,、／/]/).filter(Boolean).slice(0,3).map(x=>`<i>${esc(PF[x]||x)}</i>`).join('')}</span>`;
const dots=id=>{const n=lv(id);return `<span class="dots" role="img" aria-label="${['未学習','苦手','覚えかけ','定着'][n]}">${[1,2,3].map(i=>`<i class="${i<=n?(n===1?'bad':'on'):''}"></i>`).join('')}</span>`};
const spk=(w,k='w')=>`<button class="spk" data-say="${w.id}" data-k="${k}">${k==='w'?'発音':'聞く'}</button>`;
const sz=w=>w.w.length>18?' xl':w.w.length>11?' l':'';
const head=w=>`${posB(w)}<div class="word${sz(w)}">${esc(w.w)}</div><div class="ipa">${w.ipa?`<span>/${esc(w.ipa)}/</span>`:''}${spk(w)}${dots(w.id)}</div>`;
const isForm=(m,w)=>{m=m.toLowerCase();const b=w.w.toLowerCase();return m===b||(b.length>2&&m.startsWith(b.slice(0,Math.max(3,b.length-1)))&&m.length<=b.length+4)||(IR[b]||'').split(' ').includes(m)};
const IR={be:'is are was were been am',become:'became',begin:'began begun',bear:'bore borne born',bind:'bound',break:'broke broken',bring:'brought',build:'built',buy:'bought',catch:'caught',choose:'chose chosen',deal:'dealt',draw:'drew drawn',drink:'drank drunk',drive:'drove driven',eat:'ate eaten',fall:'fell fallen',feed:'fed',feel:'felt',fight:'fought',find:'found',flee:'fled',fly:'flew flown',forbid:'forbade',forget:'forgot',forgive:'forgave',freeze:'froze frozen',get:'got gotten',give:'gave given',go:'went gone',grind:'ground',grow:'grew grown',hang:'hung',have:'had has',hear:'heard',hide:'hid hidden',hold:'held',keep:'kept',know:'knew known',lay:'laid',lead:'led',leave:'left',lend:'lent',lie:'lay lain lying',lose:'lost',make:'made',mean:'meant',meet:'met',overcome:'overcame',pay:'paid',prove:'proven',ride:'rode ridden',rise:'rose risen',run:'ran',say:'said',see:'saw seen',seek:'sought',sell:'sold',send:'sent',shake:'shook shaken',shine:'shone',shoot:'shot',shrink:'shrank shrunk',sing:'sang sung',sink:'sank sunk',sit:'sat',sleep:'slept',speak:'spoke spoken',spend:'spent',spin:'spun',stand:'stood',steal:'stole stolen',stick:'stuck',strike:'struck',strive:'strove striven',swear:'swore sworn',sweep:'swept',swell:'swollen',swim:'swam swum',swing:'swung',take:'took taken',teach:'taught',tear:'tore torn',tell:'told',think:'thought',throw:'threw thrown',undergo:'underwent undergone',understand:'understood',upset:'upset',wear:'wore worn',weave:'wove woven',win:'won',wind:'wound',withdraw:'withdrew withdrawn',write:'wrote written',arise:'arose arisen',awake:'awoke',breed:'bred',cling:'clung',creep:'crept',dig:'dug',weep:'wept',undertake:'undertook undertaken',foresee:'foresaw foreseen',mistake:'mistook mistaken'};
const hl=(t,w)=>{if(w.w.includes(' '))return esc(t);return esc(t).replace(/[A-Za-z]+/g,m=>isForm(m,w)?`<mark>${m}</mark>`:m)};
const TG={g:'語法',m:'別の意味',f:'形',d:'区別',n:'ポイント'};
const syns=w=>w.sy??=w.pa.split('／')[0].replace(/^\s*≒\s*/,'').split(/,\s*|≒/).map(x=>x.trim().toLowerCase()).filter(x=>/^[a-z][a-z' -]*$/.test(x));
// 答えたあとの解説。設定で選んだ項目だけを、覚え方から順に、固定の欄に収まるところまで出す
const SH=[['sk','覚え方'],['si','熟語'],['sc','使い方'],['sp','言い換え'],['se2','例文']];
function exH(w,k,ni,nc,pa,e){const r=[];
  if(S.sk&&k&&w.k)r.push(['覚え方',`<p>${esc(k===1?w.k.split('。')[0]:w.k)}</p>`]);
  if(S.si&&ni&&w.i.length)r.push(['熟語',w.i.slice(0,ni).map(([a,b])=>`<p><b>${esc(a)}</b>　${esc(b)}</p>`).join('')]);
  if(S.sc&&nc&&w.c.length)r.push(['使い方',w.c.slice(0,nc).map(x=>`<p>${esc(x.slice(2))}</p>`).join('')]);
  if(S.sp&&pa&&syns(w).length)r.push(['言い換え',`<p><b>${esc(syns(w).slice(0,3).join(', '))}</b></p>`]);
  if(S.se2&&e&&w.e)r.push(['例文',`<p><b>${hl(w.e,w)}</b></p>${e>1?`<p>${esc(w.ej)}</p>`:''}`]);
  return `<div class="ex">${r.map(([a,b])=>`<div><small>${a}</small><div>${b}</div></div>`).join('')}</div>`}
function fit(q,hs){for(const[h,lo]of hs){q.innerHTML=h;const b=q.firstElementChild;for(let f=17;f>=lo;f-=.5){b.style.fontSize=f+'px';if(b.offsetHeight<=q.clientHeight)return}}}
function showEx(w){const H=(...a)=>exH(w,...a);fit($('#ask'),[[H(2,3,3,1,2),15],[H(2,2,2,1,2),14.5],[H(2,2,1,1,2),14.5],[H(2,2,1,1,1),14],[H(2,1,1,1,1),14],[H(2,1,1,1,0),14],[H(2,1,1,0,0),14],[H(2,1,0,0,0),13.5],[H(1,1,0,0,0),13],[H(2,0,0,0,0),12],[H(1,0,0,0,0),10]])}
const row=(h,b)=>b?`<div class="row"><h4>${h}</h4>${b}</div>`:'';
const ORD=['sys','t19','t19v5','t14','t12','leap','leapo','leapb','tep','ou','pass1','ex1'];
function detail(w,all=true){const u=all&&U[w.id];return `<div class="mean">${esc(w.m)}</div>`+row('覚え方',(all||S.sk)&&w.k&&`<p>${esc(w.k)}</p>`)
  +row('熟語・決まった言い方',(all||S.si)&&w.i.length&&`<ul>${w.i.map((x,i)=>`<li class="pl"><div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>${preps(w).includes(x)?`<button class="spk sm" data-say="${w.id}" data-k="p" data-sub="${i}">聞く</button>`:''}</li>`).join('')}</ul>`)
  +row('使い方',(all||S.sc)&&w.c.length&&`<ul>${w.c.map(x=>`<li><span class="tg" style="display:inline">${TG[x[0]]}</span>${esc(x.slice(2))}</li>`).join('')}</ul>`)
  +row('例文',w.e&&`<div class="in"><p><span class="en">${hl(w.e,w)}</span><br><span class="ja">${esc(w.ej)}</span></p>${spk(w,'e')}</div>`)
  +row('言い換え',(all||S.sp)&&w.pa&&`<p>${esc(w.pa.replace(/^≒\s*/,''))}</p>`)+row('派生・関連語',all&&w.rel&&`<p>${esc(w.rel)}</p>`)
  +row('中央大 法学部の過去問（2022〜2026年度・10試験）',u&&`<p>${u[0]}試験に出題${u[1].length?`。学部別は ${u[1].join('・')}年度`:'（学部別では出ていません）'}</p>`)
  +(all?curve(w.id):'')
  +row('のっている本と番号',all&&`<p class="cnt">${ORD.filter(b=>NO[b].has(w.id)).map(b=>name(b)+' '+NO[b].get(w.id)).join('　')}</p>`)}
function openSheet(h){$('#sc').innerHTML=h;$('#sc').scrollTop=0;$('#sheet').classList.add('on')}
const closeSheet=()=>$('#sheet').classList.remove('on');
function wordSheet(id){const w=BY[id];openSheet(`<div style="text-align:center">${head(w)}</div>${detail(w)}<div class="btns"><button class="btn" data-close>閉じる</button></div>`);say(id)}
const li=(id,ok)=>{const w=BY[id];return `<button class="li" data-w="${id}">${ok==null?'':`<b style="color:var(--${ok?'ok':'ng'})">${ok?'○':'×'}</b>`}<b>${ok==null&&no(id)?`<small>${no(id)}</small>`:''}${esc(w.w)}</b><span>${esc(first(w.m))}</span>${ok==null?dots(id):''}</button>`};
/* ---------- ホーム・一覧・記録 ---------- */
const cur=()=>{for(let k=0;k<nst();k++)if(!cleared(k))return k;return -1};
const MODES=[['prep','前置詞・熟語'],['use','多義語・語法'],['fin','和訳・英作文'],['typ','つづり'],['syn','言い換え'],['fl','カード']];
const DN={mix:'おまかせ',ej:'英→日',je:'日→英'};
function home(){if(!L.length)return;const kn=L.filter(w=>lv(w.id)>=2).length,l=left(),c=cur(),du=due().length,n=nst(),rest=[...Array(n).keys()].filter(k=>!cleared(k)).length,td=(D[today()]||{n:0}).n;
  $('#bk').textContent=S.book==='all'?'12冊まとめて':BN[S.book][0];$('#days').innerHTML=l>0?`入試まで<b>${l}</b>日`:l===0?'入試当日':'入試の日を入れる';
  $('#hbar').style.width=kn/L.length*100+'%';$('#hk').innerHTML=`<b>${kn.toLocaleString()}</b> / ${L.length.toLocaleString()}語`;
  const pl=l-14;$('#hp').textContent=(!rest?'全ステージクリア':pl>0?`目安 1日${Math.ceil(rest/pl)}ステージ`:`残り${rest}ステージ`)+(td?`・今日${td}問`:'');
  $('#load').hidden=true;$('#seg').innerHTML=Object.entries(DN).map(([k,t])=>`<button data-dir="${k}" aria-pressed="${S.dir===k}">${t}</button>`).join('');
  const b=$('#goMain'),r=Math.min(30,du);b.hidden=!du&&c<0;
  b.innerHTML=du?`<span>復習 ${r}語から<small>${c>=0?`続けてステージ${c+1}へ`:'覚えた語の確認'}</small></span>`:c>=0?`<span>ステージ${c+1}<small>${c*SZ+1}〜${Math.min(L.length,c*SZ+SZ)}番・${(x=>x<sids(c).length?`あと${x}語`:'約4分')(sids(c).filter(id=>!(P[id]&&P[id].c>0)).length)}</small></span>`:'';
  $('#modes').innerHTML=MODES.map(([m,a])=>`<button data-m="${m}">${a}</button>`).join('')}
const chaps=()=>{if(S.book==='sys')return CHP.map((e,i)=>[`第${i+1}章`,(i?CHP[i-1]:0),e]);const r=[];for(let a=0;a<L.length;a+=500)r.push([`${a+1}〜${Math.min(L.length,a+500)}`,a,Math.min(L.length,a+500)]);return r};
function map(){const c=cur(),n=nst();$('#mb').innerHTML=name(S.book)+'<br>1ステージ20語、番号順';$('#mh').innerHTML=`<b>${[...Array(n).keys()].filter(cleared).length}</b> / ${n}`;
  $('#grid').innerHTML=chaps().map(([t,a,e])=>{const ks=[];for(let k=Math.ceil(a/SZ);k*SZ<e;k++)ks.push(k);return `<div class="chap"><b>${t}</b><span>${ks.filter(cleared).length} / ${ks.length}</span></div><div class="grid">${ks.map(k=>{const x=sids(k),q=x.filter(id=>lv(id)>=2).length/x.length,d=cleared(k);return `<button data-s="${k}" class="${d?'done':''}${k===c?' now':''}" style="--q:${Math.round(q*100)}%" aria-label="ステージ${k+1}${d?' クリア済み':''}">${k+1}</button>`}).join('')}</div>`}).join('');
  if(c>8)$('.grid .now')?.scrollIntoView({block:'center'})}
function bookSheet(){const q=b=>BK[b].filter(id=>lv(id)>=2).length;openSheet(`<h2>単語帳をえらぶ</h2><p class="cnt" style="margin:6px 0 10px">覚えた記録は12冊で共通です。重なっている語をもう一度覚え直す必要はありません。</p><div class="bks">${[...ORD,'all'].map(b=>{const k=q(b);return `<button data-b="${b}" aria-pressed="${S.book===b}">${name(b)}<span>${k?k.toLocaleString()+' / ':''}${BK[b].length.toLocaleString()}</span><i style="--q:${k/BK[b].length*100}%"></i></button>`}).join('')}</div><div class="btns"><button class="btn" data-close>閉じる</button></div>`)}
const LF={all:()=>1,weak:id=>lv(id)===1,new:id=>!lv(id),ok:id=>lv(id)>=2};let LN=80;
function list(){const q=$('#q').value.trim().toLowerCase(),f=LF[$('#f').value],num=/^\d+$/.test(q);const r=num?L.slice(q-1):L.filter(w=>f(w.id)&&(!q||w.w.toLowerCase().includes(q)||w.m.includes(q)||w.i.some(x=>x[0].toLowerCase().includes(q))));
  $('#lc').textContent=`${name(S.book)}　${num?q+'番から':r.length.toLocaleString()+'語'}`;$('#list').innerHTML=r.slice(0,LN).map(w=>li(w.id)).join('')+(r.length>LN?`<button id="more" style="width:100%;margin-top:14px;border:1px solid var(--line)">さらに表示</button>`:'')}
function sets(){const c=[0,0,0,0];BK.all.forEach(id=>c[lv(id)]++);$('#nums').innerHTML=[[c[3],'定着'],[c[2],'覚えかけ'],[c[1],'苦手']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');$('#exd').value=S.ex||'';
  const ds=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return d}),mx=Math.max(20,...ds.map(d=>(D[fmt(d)]||{n:0}).n));
  $('#week').innerHTML=ds.map(d=>{const n=(D[fmt(d)]||{n:0}).n;return `<div title="${fmt(d)} ${n}問"><i style="height:${n/mx*76}px"></i>${d.getDate()}</div>`}).join('');
  const ps=Object.values(P).filter(p=>p.l),fc=Array(8).fill(0);L.forEach(w=>{const p=P[w.id];if(p&&p.l)fc[clamp(ivl(p)-gap(p.l,today()),p.l===today()?1:0,8)]++});const td=due().length,wait=dueAll().length-td,f8=[td,...fc.slice(1,8)];if(S.rl)f8[1]+=wait;const fm=Math.max(10,...f8);
  $('#mem').innerHTML=ps.length?`<p>学んだ${ps.length.toLocaleString()}語のうち、いま思い出せる見込みは<b class="pc">${Math.round(ps.reduce((a,p)=>a+recall(p),0)).toLocaleString()}語</b></p>`:'<p>語を学ぶと、忘却曲線から計算した復習の予定がここに出ます。</p>';
  $('#fc').innerHTML=f8.map((n,i)=>{const d=new Date();d.setDate(d.getDate()+i);return `<div><em>${n||''}</em><i style="height:${n/fm*58}px"></i>${i?d.getDate():'今日'}</div>`}).join('');
  const o=(k,t,a)=>`<div class="opt"><span>${t}</span><div class="chips">${a.map(([v,l])=>`<button data-o="${k}" data-val='${JSON.stringify(v)}' aria-pressed="${S[k]===v}">${l}</button>`).join('')}</div></div>`;
  $('#opts').innerHTML=`<h3 class="sh3">解説</h3><div class="opt"><span>答えたあとに出すもの（いくつでも）</span><div class="chips">${SH.map(([k,l])=>`<button data-o="${k}" data-val="${S[k]?0:1}" aria-pressed="${!!S[k]}">${l}</button>`).join('')}</div></div>`+o('so','正解したとき',[[1,'解説を出す'],[0,'出さない']])
    +'<h3 class="sh3">復習</h3>'+o('rt','どこまで忘れたら復習するか（思い出せる見込み）',[[.8,'80%'],[.85,'85%'],[.9,'90%'],[.95,'95%']])+'<p class="cnt" style="margin-top:-10px">数字が大きいほど早めに出て、復習の数が増えます。入試前の2週間は、自動で95%になります。</p>'+o('rl','1日の復習の上限',[[30,'30語'],[60,'60語'],[100,'100語'],[0,'なし']])
    +'<h3 class="sh3">出題と音</h3>'+o('tl','4択の制限時間',[[2,'2秒'],[3,'3秒'],[5,'5秒'],[0,'なし']])+o('hide','選択肢を出すタイミング',[[true,'1.5秒考えてから'],[false,'すぐ']])+o('nt','正解のあと次へ進むまで',[[.5,'0.5秒'],[.8,'0.8秒'],[1.2,'1.2秒'],[2,'2秒']])+o('se','正解・不正解の音',[['a','きらめき'],['b','やわらか'],['c','レトロ'],[0,'なし']])+o('voice','単語の発音',[[true,'自動で流す'],[false,'押したときだけ']])+o('op','起動の演出',[[1,'あり'],[0,'なし']])}
function go(v){$$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));$$('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v));$('#v-'+v).scrollTop=0;if(L.length)({home,map,list,set:sets})[v]()}
/* ---------- 範囲えらび ---------- */
const RG={sel:'all',n:20,a:'',b:'',o:0},MN={num:'番号から出題',...Object.fromEntries(MODES),ej:'英→日',je:'日→英',mix:'おまかせ'};
const HV={num:()=>1,prep:w=>preps(w).length,use:w=>DR[w.id],syn:w=>syns(w).length,typ:w=>typable(w),fl:()=>1};
function pool(m){const s=RG.sel,a=+RG.a||1,b=+RG.b||L.length;return L.slice(Math.max(0,a-1),b).filter(w=>(s==='all'||(s==='new'?!lv(w.id):s==='weak'?lv(w.id)===1:lv(w.id)>0))&&HV[m](w)).map(w=>w.id)}
function rangeSheet(m){if(m==='fin')return finSheet();const chip=(k,a)=>`<div class="chips">${a.map(([v,l])=>`<button data-rg="${k}" data-val='${JSON.stringify(v)}' data-mode="${m}" aria-pressed="${RG[k]===v}">${l}</button>`).join('')}</div>`;
  openSheet(`<h2>${MN[m]}</h2><p class="cnt">${name(S.book)}</p>${m==='num'?`<div class="opt"><span>出し方</span><div class="chips">${Object.entries(DN).map(([k,l])=>`<button data-dir="${k}" data-in="num" aria-pressed="${S.dir===k}">${l}</button>`).join('')}</div></div>`:''}<div class="opt"><span>番号</span><div class="rng"><input id="ra" inputmode="numeric" placeholder="1" value="${RG.a}" aria-label="はじめの番号"><span>〜</span><input id="rb" inputmode="numeric" placeholder="${L.length}" value="${RG.b}" aria-label="おわりの番号"></div></div><div class="opt"><span>範囲</span>${chip('sel',[['all','全部'],['new','未学習'],['seen','学習した語'],['weak','苦手']])}</div><div class="opt"><span>数</span>${chip('n',[[10,'10'],[20,'20'],[50,'50'],[100,'100'],...(m==='num'?[[9999,'範囲ぜんぶ']]:[])])}</div>${m==='num'?`<div class="opt"><span>順番</span>${chip('o',[[0,'ばらばら'],[1,'番号順']])}</div>`:''}<p class="cnt" id="rc"></p><div class="btns"><button class="btn" data-close>閉じる</button><button class="btn pri" data-start="${m}" id="rs">はじめる</button></div>`);rcount(m)}
function rcount(m){const c=pool(m).length;$('#rc').textContent=c?(c>RG.n?`該当 ${c.toLocaleString()}語から${RG.n}語`:`${c.toLocaleString()}語`):'この範囲には問題がありません';$('#rs').disabled=!c;$('#rs').style.opacity=c?1:.4}
const FT={trn:['和訳','英文を日本語に訳す'],wri:['英作文','日本語を英文にする'],thr:['3語で英作文','決められた3語を使って書く'],rol:['同じ働きの語','that や to 不定詞の使い方を見分ける'],ref:['指すもの','it や this の中身を選ぶ'],nom:['合わない文','短い文章と違う内容を選ぶ'],clz:['空所に戻す','短い文章に熟語を入れる']};
function finSheet(){openSheet(`<h2>和訳・英作文</h2><p class="cnt" style="margin:4px 0 8px">シス単の語を使った文と短い文章。3題ずつ出ます。</p><div class="bks">${Object.entries(FT).map(([k,[a,b]])=>`<button data-fin="${k}">${a}<span>${FN.filter(x=>x.t===k).length}題</span><small class="cnt" style="font-family:var(--ja);font-weight:400">${b}</small></button>`).join('')}</div><div class="btns"><button class="btn" data-close>閉じる</button></div>`)}
/* ---------- 学習画面 ---------- */
let R=null,C=null,ph='',qNo=0,shown=0,acts=[],flow=0,Q=null;
const openStudy=()=>$('#study').classList.add('on');
function closeStudy(){qNo++;flow++;ph='';R=C=null;$('#study').classList.remove('on');sayNo++;if(SRC)try{SRC.stop()}catch(e){}go($('#nav [aria-current=true]').dataset.v)}
function prog(l,i,n){$('#lab').textContent=l;$('#pn').textContent=n?`${Math.min(i+1,n)}/${n}`:'';$('#pb').style.width=(n?i/n*100:100)+'%'}
function setActs(a){acts=a.map(x=>x[2]);$('#acts').innerHTML=a.map((x,i)=>`<button class="${x[1]}" data-a="${i}">${x[0]}</button>`).join('')||'<button class="idk" disabled aria-hidden="true">　</button>'}
const stage=h=>{$('#stage').innerHTML=h;$('#stage').scrollTop=0};
function screen(h,b){ph='res';prog('結果',1,0);stage(`<div class="res">${h}</div>`);setActs(b)}
/* まぎらわしい選択肢 */
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
const bg=s=>new Set([...s].slice(0,-1).map((c,i)=>c+s[i+1]));
const dice=(a,b)=>{const A=bg(a),B=bg(b);if(!A.size||!B.size)return a===b?1:0;return 2*[...A].filter(x=>B.has(x)).length/(A.size+B.size)};
const kan=s=>new Set(s.match(/[一-龥]/g)||[]);
const famOf=w=>w.fo??=new Set([w.w.toLowerCase(),...(w.rel.split('類')[0].match(/[a-z-]{4,}/gi)||[]).map(x=>x.toLowerCase())]);
function near(a,b){const A=syns(a),B=syns(b),x=a.w.toLowerCase(),y=b.w.toLowerCase();if(A.includes(y)||B.includes(x)||A.some(k=>B.includes(k)))return true;
  const fa=famOf(a),fb=famOf(b);if([...fa].some(k=>fb.has(k)))return true;
  for(const p of a.m.split('；'))for(const q of b.m.split('；')){if(p===q||dice(p,q)>=.5)return true;const X=kan(p),Y=kan(q),c=[...X].filter(k=>Y.has(k)).length;if(c&&c>=Math.min(X.size,Y.size))return true}
  return false}
const pre=(a,b)=>{let i=0;while(i<5&&a[i]&&a[i]===b[i])i++;return i};
function wrongs(w,ok=()=>1){const c=[];for(const x of W)if(x!==w&&x.pos[0]===w.pos[0]&&x.w.includes(' ')===w.w.includes(' ')&&ok(x)){const d=Math.abs(x.w.length-w.w.length);if(d<7)c.push([dice(x.w,w.w)*6+pre(x.w,w.w)*1.2-d*.15+Math.random()*1.6,x])}
  c.sort((a,b)=>b[0]-a[0]);const out=[],top=[...shuffle(c.slice(0,12)),...c.slice(12,400)];
  for(const[,x]of top){if(out.length===3)break;if(lev(x.w,w.w)>1&&!near(w,x)&&!out.some(o=>near(o,x)))out.push(x)}
  if(out.length<3)for(const x of shuffle(W)){if(out.length===3)break;if(x!==w&&!near(w,x)&&!out.includes(x)&&ok(x))out.push(x)}
  return out}
/* 前置詞・熟語。その語の熟語から前置詞を抜く。同じ語で始まる熟語が多いときは熟語どうしの4択 */
const PRE=['of','to','for','with','in','on','at','from','by','into','about','against'],PAR=['up','out','off','over','down','away','back','on','in'];
const EXC={of:'about from',about:'of on',with:'by to',by:'with at',from:'of',to:'for with',for:'to',in:'at on into',on:'in about',at:'in by on',into:'in',against:'to with',up:'',out:'off',off:'out',over:'down',down:'over',away:'off',back:''};
const slots=p=>{const t=p.split(' ');return t.map((x,i)=>i).filter(i=>(PRE.includes(t[i])||PAR.includes(t[i]))&&t.length>1&&!(t[i]==='to'&&(/^(do|be)$/.test(t[i+1]||'')||i===t.length-1&&!/〜/.test(p)&&/^(be able|used|want|have|need)/.test(p))))};
const preps=w=>w.pr??=w.i.filter(x=>slots(x[0]).length&&!x[0].includes('/'));
function mkPrep(w){const c=preps(w),x=c[(P[w.id]?.c||0)%c.length]||c[0],t=x[0].split(' '),h=t[0]==='be'?t[0]+' '+t[1]:t[0];
  const same=w.i.filter(y=>y[0]!==x[0]&&y[0].split(' ')[0]===t[0]&&t[0]!=='be'&&slots(y[0]).length&&dice(y[1],x[1])<.4);
  if(same.length>=3&&Math.random()<.5)return{t:'idm',w,q:x[1],c:shuffle([x[0],...shuffle(same).slice(0,3).map(y=>y[0])]),a:x[0],pi:w.i.indexOf(x),full:x};
  const s=slots(x[0]),i=s[Math.floor(Math.random()*s.length)],a=t[i],bank=PRE.includes(a)&&!(PAR.includes(a)&&i===1&&t.length===2)?PRE:PAR,ex=(EXC[a]||'').split(' ');
  return{t:'prep',w,q:x[1],p:t.map((y,j)=>j===i?'<span class="bl">　</span>':esc(y)).join(' '),c:shuffle([a,...shuffle(bank.filter(y=>y!==a&&!ex.includes(y)&&!w.i.some(z=>z[0]===t.map((k,j)=>j===i?y:k).join(' ')))).slice(0,3)]),a,pi:w.i.indexOf(x),full:x}}
const typable=w=>w.e&&(w.w.includes(' ')?w.e.toLowerCase().includes(w.w.toLowerCase()):(w.e.match(/[A-Za-z]+/g)||[]).some(m=>isForm(m,w)));
/* おまかせ: 初めての語は英→日。2回目からは、その語で入試に問われる形を順に回す。シス単1〜1200番は書けるまで */
function mixKind(w){const p=P[w.id];if(!p||!p.c||p.x)return'ej';const a=[];if(DR[w.id])a.push('use');if(preps(w).length)a.push('prep');a.push('je');if(DR[w.id]&&DR[w.id].length>1)a.push('use');if((NO.sys.get(w.id)||9e9)<=CHP[1]&&typable(w)&&!w.w.includes(' '))a.push('typ');a.push('ej');return a[(p.c-1)%a.length]}
const TM={ej:1,je:1.35,syn:1.7,prep:2,idm:2.4,ctx:5,sim:5,con:5,err:8,rol:9,ref:11,nom:22};
function quiz(ids,kind,label,done,opt={}){ids.forEach(id=>{if(typeof id==='number'){pack('w',id);if(kind==='prep'||kind==='mix')pack('p',id)}});R={ids:opt.seq?[...ids]:shuffle(ids),i:0,kind,label,done,log:[],bad:[],again:new Set(),...opt};openStudy();ask()}
function ask(){if(R.i>=R.ids.length){const r=R;r.done(r);return}
  const x=R.ids[R.i];let k,w=null,it=null;Q=null;
  if(typeof x==='object'){it=x;k=it.t}
  else{w=BY[x];k=R.pickKind?R.pickKind(x):R.kind==='mix'?mixKind(w):R.kind;if(R.again.has(x)&&R.kind==='mix')k='ej';if(k==='use'){const d=DR[w.id];it=d[(P[w.id]?.c||0)%d.length];k=it.t}if(k==='prep')it=mkPrep(w),k=it.t}
  Q={k,w,it};ph='q';const my=++qNo;prog(R.label,R.i,R.ids.length);
  ({ej:qWord,je:qWord,syn:qWord,typ:qTyp,poly:qTyp,frm:qTyp,ord:qOrd,clz:qOrd,trn:qSelf,wri:qSelf,thr:qSelf}[k]||qUse)(my)}
const panel=(cls,btns)=>`<div class="low"><div class="tb"><i></i></div><div class="ch ${cls}">${btns}</div></div>`;
const idk=()=>setActs([['わからない','idk',()=>pick(-1)]]);
function qWord(my){const{k,w}=Q,je=k==='je',syn=k==='syn',os=shuffle([w,...wrongs(w,syn?x=>syns(x).length:()=>1)]),lab=x=>je?x.w:syn?syns(x)[0]:first(x.m);Q.c=os.map(o=>o.id);Q.a=w.id;
  stage(`<div class="qz">${je?`${posB(w)}<div class="word jp">${esc(jm(w))}</div>`:head(w)}<div id="ask">${syn?'いちばん近い意味の語は？':''}</div></div>${panel((je||syn?'enc ':'')+(S.hide&&!0?'hid':''),os.map((o,i)=>`<button data-c="${i}">${esc(lab(o))}</button>`).join(''))}`);
  idk();if(S.voice&&!je)say(w.id);shown=performance.now();if(S.hide)setTimeout(()=>{if(my===qNo&&ph==='q')reveal(my)},1500);else reveal(my)}
const EN=s=>esc(s).replace(/\( \)/g,'<span class="bl">　</span>');
const QT={prep:'空所に入る語は？',idm:'この意味の熟語は？',ctx:'下線の語の、ここでの意味は？',sim:'空所に入る語は？',con:'空所に入る語は？',err:'間違っている下線部は？',rol:'下線の語が、同じ働きをしている文は？',ref:'下線の語が指すものは？',nom:'本文と合わないものは？'};
function qUse(my){const{k,it}=Q;let h,c=it.c,a=it.a,cls='enc';
  if(k==='prep')h=`<p class="big">${esc(it.q)}</p><p class="ph">${it.p}</p>`;
  else if(k==='idm')h=`<p class="big">${esc(it.q)}</p>`;
  else if(k==='err'){let n=0;h=`<p class="s">${esc(it.s).replace(/\{(.*?)\}/g,(m,x)=>`<u><sup>${++n}</sup>${x}</u>`)}</p>`;c=[...it.s.matchAll(/\{(.*?)\}/g)].map((m,i)=>`${i+1}　${m[1]}`);a=c[it.n]}
  else{a=c[0];c=shuffle(c);h=`<p class="s">${EN(it.s).replace(/\[(.*?)\]/g,'<u>$1</u>')}</p>`;if(k==='ctx')cls='';if(k==='rol'||k==='nom')cls='enc lng';if(k==='ref')cls='lng'}
  Q.c=c;Q.a=a;const long=/rol|nom|ref/.test(k);
  stage(`<div class="qz"><div class="uq"><p class="t">${QT[k]}</p>${h}</div><div id="ask"></div></div>${panel(cls+(S.hide&&(k==='prep'||k==='idm')?' hid':''),c.map((o,i)=>`<button data-c="${i}">${esc(o).replace(/\[(.*?)\]/g,'<b>$1</b>')}</button>`).join(''))}`);
  fitQ(long?.78:.62);idk();shown=performance.now();if(S.hide&&(k==='prep'||k==='idm'))setTimeout(()=>{if(my===qNo&&ph==='q')reveal(my)},1200);else reveal(my)}
function fitQ(r){const u=$('.uq'),b=$('.qz');for(let f=22;f>=13;f-=.5){u.style.fontSize=f+'px';if(u.scrollHeight<=b.clientHeight*r)return}u.style.maxHeight=r*100+'%'}
function reveal(my){const c=$('.ch');if(!c)return;c.classList.remove('hid');shown=performance.now();const b=$('.tb i');if(!S.tl){b.parentNode.style.visibility='hidden';return}
  const lim=S.tl*(TM[Q.k]||1);Q.lim=lim;void b.offsetWidth;b.style.transition=`width ${lim}s linear`;b.style.width='0%';setTimeout(()=>{if(my===qNo&&ph==='q')pick(-1)},lim*1000)}
function mark(ok,slow,fast){const w=Q.w;if(!w){count(ok);save();R.n=(R.n||0)+1;R.g=(R.g||0)+!!ok;return}
  record(w.id,ok,slow,fast);R.log.push([w.id,ok]);if(!ok){if(!R.bad.includes(w.id))R.bad.push(w.id);if(R.redo&&!R.again.has(w.id)){R.again.add(w.id);R.ids.push(w.id)}}}
const next=()=>{R.i++;ask()};
const after=()=>setActs([...(Q.w?[['くわしく','',()=>wordSheet(Q.w.id)]]:[]),['次へ','pri',next]]);
const note=(...r)=>`<div class="ex">${r.filter(x=>x&&x[1]).map(([a,b])=>`<div><small>${a}</small><div>${b}</div></div>`).join('')}</div>`;
function pick(i){if(ph!=='q'||!Q.c)return;const{k,w,it}=Q,ok=i>=0&&Q.c[i]===Q.a,word=k==='ej'||k==='je'||k==='syn';ph='a';$('.ch').classList.remove('hid');
  const b=$('.tb i');b.style.width=getComputedStyle(b).width;b.style.transition='none';
  $$('.ch button').forEach((x,j)=>{x.disabled=true;if(Q.c[j]===Q.a)x.classList.add('ok');else if(j===i)x.classList.add('ng')});ding(ok);
  if(k==='nom'&&innerHeight<760)$$('.ch button:not(.ok):not(.ng)').forEach(x=>x.hidden=true);
  if(ok&&!S.so)$('#ask').innerHTML='';else if(word)showEx(w);
  else if(k==='prep'||k==='idm'){if(k==='prep'){const s=$('.bl');s.textContent=it.a;s.classList.add('f')}
    const o=w.i.filter(x=>x!==it.full).slice(0,3),f=n=>note(['正解',`<p><b>${esc(it.full[0])}</b>　${esc(it.full[1])} <button class="spk sm" data-say="${w.id}" data-k="p" data-sub="${it.pi}">聞く</button></p>`],n&&o.length&&[esc(w.w),o.slice(0,n).map(([a,b])=>`<p><b>${esc(a)}</b>　${esc(b)}</p>`).join('')],w.c.length&&n>1&&['使い方',`<p>${esc(w.c[0].slice(2))}</p>`]);fit($('#ask'),[[f(3),14.5],[f(2),14],[f(1),13],[f(0),12]])}
  else{const f=j=>note(['解説',`<p>${esc(it.x)}</p>`],k==='err'&&['正しくは',`<p><b>${esc(it.r)}</b></p>`],j&&it.j&&['訳',`<p>${esc(it.j)}</p>`]);const s=$('.uq .bl');if(s){s.textContent=Q.a;s.classList.add('f')}fit($('#ask'),[[f(1),13.5],[f(0),11],[f(0),9]])}
  const ms=performance.now()-shown;mark(ok,ms>(Q.lim||9e9)*800,word&&ms<(Q.lim||3)*330);if(S.voice){if(it&&it.pi>=0)say(w.id,'p',null,it.pi);else if(k==='je')say(w.id)}
  const my=qNo;if(ok&&(word||k==='prep'||k==='idm')){setTimeout(()=>{if(my===qNo&&ph==='a'&&!$('#sheet').classList.contains('on'))next()},S.nt*(word?1000:1600));setActs([])}else after()}
/* 書く問題 */
const norm=s=>s.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.?!]$/,'');
function qTyp(){const{k,w,it}=Q;let h,hint;
  if(k==='poly'){Q.ans=[it.a];h=`<p class="t">2つの文に共通して入る1語</p>${it.s.map((s,i)=>`<p class="s">${EN(s)}</p><p class="j">${esc(it.j[i])}</p>`).join('')}`;hint=`${it.a[0]} で始まる${it.a.length}文字`}
  else if(k==='frm'){Q.ans=it.a;h=`<p class="t">正しい形にして入れる</p><p class="s">${EN(it.s)}</p><p class="j">${esc(it.j)}</p>`;hint=it.b}
  else{const ph=w.w.includes(' '),m=ph?w.w:(w.e.match(/[A-Za-z]+/g)||[]).find(x=>isForm(x,w));Q.ans=ph?[w.w]:[m,w.w];
    h=`<p class="t">空所に入る語</p><p class="s">${ph?esc(w.e).replace(new RegExp(w.w.replace(/[^A-Za-z ]/g,'.'),'i'),'<span class="bl">　</span>'):esc(w.e).replace(new RegExp('\\b'+m+'\\b'),`${m[0]}<span class="bl">　</span>`)}</p><p class="j">${esc(w.ej)}</p>`;hint=`${esc(first(w.m))}　${ph?'':m[0]+' で始まる'+m.length+'文字'}`}
  stage(`<div class="qz" style="justify-content:start;padding-top:6px"><div class="uq">${h}</div><input id="typ" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="答え" placeholder="${esc(hint)}" enterkeyhint="done"><p class="cnt" style="margin-top:8px">${esc(hint)}</p><div id="ask" style="border:0"></div></div>`);
  $('.uq').style.fontSize=(innerHeight<700?16:18)+'px';setActs([['わからない','idk',()=>typed('')],['答える','pri',()=>typed($('#typ').value)]]);$('#typ').focus()}
function typed(v){if(ph!=='q')return;const{k,w,it}=Q,ok=Q.ans.some(a=>norm(a)===norm(v));ph='a';ding(ok);const i=$('#typ');i.blur();i.readOnly=true;i.value=Q.ans[0];i.style.color=`var(--${ok?'ok':'ng'})`;
  $$('.uq .bl').forEach(b=>{b.textContent=k==='typ'&&!w.w.includes(' ')?Q.ans[0].slice(1):Q.ans[0];b.classList.add('f')});
  const y=!ok&&v.trim()?['あなた',`<p><b>${esc(v)}</b></p>`]:null;
  if(it)fit($('#ask'),[[note(y,['解説',`<p>${esc(it.x)}</p>`],w&&w.i.length&&['熟語',w.i.slice(0,2).map(([a,b])=>`<p><b>${esc(a)}</b>　${esc(b)}</p>`).join('')]),14],[note(y,['解説',`<p>${esc(it.x)}</p>`]),11]]);else{showEx(w)}
  mark(ok);if(S.voice&&w)say(w.id);after()}
/* 並べ替え・空所に戻す。語句を押すと前から入り、入った語句を押すと戻る */
function qOrd(){const{k,it}=Q;if(k==='ord'){const m=it.s.match(/^(.*?)\[(.*)\](.*)$/);Q.ans=m[2].split(' / ');Q.tk=shuffle(Q.ans);h=`<p class="t">語句を並べ替える</p><p class="j" style="margin-bottom:8px;color:var(--ink)">${esc(it.j)}</p><p class="s">${esc(m[1])}${Q.ans.map((_,i)=>`<span class="bl" data-z="${i}">　</span>`).join(' ')}${esc(m[3])}</p>`}
  else{Q.ans=it.a;Q.tk=shuffle([...it.a,it.z]);let n=0;h=`<p class="t">${esc(it.h)}　空所に語句を戻す（1つ余る）</p><p class="s">${esc(it.s).replace(/\( \)/g,()=>`<span class="bl" data-z="${n++}">　</span>`)}</p>`}
  Q.got=Q.ans.map(()=>-1);stage(`<div class="qz"><div class="uq">${h}</div><div id="ask"></div></div><div class="low"><div class="tb" style="visibility:hidden"></div><div class="tk">${Q.tk.map((t,i)=>`<button data-tk="${i}">${esc(k==='ord'&&/^(No|It|There|Not)$/.test(t)?t.toLowerCase():t)}</button>`).join('')}</div></div>`);
  fitQ(k==='ord'?.62:.8);setActs([['わからない','idk',()=>ordEnd()]])}
let h='';
function tok(i){if(ph!=='q')return;const z=Q.got.indexOf(-1);if(z<0)return;Q.got[z]=i;ordDraw();if(!Q.got.includes(-1))setActs([['わからない','idk',()=>ordEnd()],['答える','pri',()=>ordEnd()]])}
function ordDraw(){$$('[data-z]').forEach(b=>{const g=Q.got[b.dataset.z];b.textContent=g<0?'　':Q.tk[g];b.classList.toggle('f',g>=0)});$$('.tk button').forEach((b,i)=>b.disabled=Q.got.includes(i))}
function ordEnd(){if(ph!=='q')return;ph='a';const{it,k}=Q,g=Q.got.map(i=>i<0?'':Q.tk[i]),ok=g.every((x,i)=>x===Q.ans[i]);ding(ok);$$('[data-z]').forEach(b=>{const i=b.dataset.z,r=g[i]===Q.ans[i];b.textContent=Q.ans[i];b.classList.add('f');b.classList.toggle('x',!r)});$$('.tk button').forEach(b=>b.disabled=true);
  if(k==='clz'){$('.low').hidden=true;const u=$('.uq');u.style.maxHeight='';fitQ(.6)}const j=k==='clz'?it.j:'';fit($('#ask'),[[note(it.x&&['ポイント',`<p>${esc(it.x)}</p>`],j&&['訳',`<p>${esc(j)}</p>`]),k==='clz'?11:13]]);mark(ok);after()}
/* 和訳・英作文は、紙に書いてから模範と比べて自分で判定する */
function qSelf(){const{k,it}=Q;h=k==='trn'?`<p class="t">日本語に訳す（紙に書いてから答えを見る）</p><p class="s">${esc(it.s)}</p>`:k==='wri'?`<p class="t">英文にする（紙に書いてから答えを見る）</p><p class="s" style="font-family:var(--ja)">${esc(it.s)}</p>`:`<p class="t">次の3語を、形を変えずに1回ずつ使って1文を書く</p><p class="ph">${it.w.map(esc).join('　')}</p><p class="big" style="margin-top:.8em">${esc(it.s)}</p>`;
  stage(`<div class="qz"><div class="uq">${h}</div><div id="ask"></div></div>`);fitQ(.5);setActs([['答えを見る','pri',()=>{ph='a';fit($('#ask'),[[note([k==='trn'?'訳の例':'答えの例',`<p>${k==='trn'?esc(it.j):`<b>${esc(it.j)}</b>`}</p>`],['ポイント',`<p>${esc(it.x)}</p>`]),12]]);const e=ok=>()=>{ding(ok);mark(ok);next()};setActs([['まだ','',e(false)],['書けた','pri',e(true)]])}]])}
/* ---------- カード ---------- */
function cards(ids,label,done,rec){ids.forEach(id=>{pack('w',id);pack('e',id)});C={q:[...ids],i:0,ng:[],label,done,rec,no:[],h:[]};openStudy();card()}
function card(){if(C.i>=C.q.length){if(C.ng.length&&!C.rec){C.q=C.ng;C.ng=[];C.i=0;C.h=[]}else{C.done(C);return}}
  const w=BY[C.q[C.i]];ph='c';qNo++;prog(C.label,C.i,C.q.length);stage(`<div class="swt"><span class="l">← わからない</span>${C.h.length?'<button id="undo">1枚もどす</button>':''}<span class="r">わかる →</span></div><div class="card" id="cd"><b class="stp no">わからない</b><b class="stp yes">わかる</b><div class="hdw">${head(w)}</div><div class="back">${detail(w,false)}</div><p class="tip">タップで意味。左右に払って分ける</p></div>`);
  setActs([['わからない','',()=>fly(false)],['意味を見る','pri',flip],['わかる','',()=>fly(true)]]);if(S.voice)say(w.id)}
function flip(){if(ph!=='c')return;ph='cb';$('#cd').classList.add('flip');setActs([['わからない','',()=>fly(false)],['わかる','pri',()=>fly(true)]])}
function cans(ok){const id=C.q[C.i];C.h.push([id,ok,P[id]?{...P[id]}:null]);if(C.rec)record(id,ok);if(!ok){C.ng.push(id);C.no.push(id)}C.i++;card()}
// カードを払った方向へ飛ばしてから次へ
function fly(ok){if(ph!=='c'&&ph!=='cb')return;ph='fly';const e=$('#cd'),my=C;e.classList.add('go2',ok?'yes':'no');e.style.setProperty('--k',1);e.style.transform=`translateX(${ok?115:-115}%) rotate(${ok?9:-9}deg)`;setTimeout(()=>{if(C===my&&C)cans(ok)},matchMedia('(prefers-reduced-motion:reduce)').matches?0:190)}
function undo(){const h=C&&C.h.pop();if(!h||ph==='fly')return;const[id,ok,p]=h;C.i--;if(!ok){C.ng.pop();C.no.pop()}
  if(C.rec){if(p)P[id]={...p,t:Date.now()};else P[id]={s:1,c:0,w:0,l:'',t:Date.now()};const d=D[today()];if(d&&d.n>0){d.n--;if(ok&&d.c>0)d.c--}save(id)}card()}

/* ---------- 流れ ---------- */
const logH=log=>{const m=new Map();log.forEach(([id,ok])=>m.set(id,(m.get(id)??true)&&ok));return `<div class="lg">${[...m].sort((a,b)=>a[1]-b[1]).map(([id,ok])=>li(id,ok)).join('')}</div>`};
function result(r){const n=new Set(r.log.map(x=>x[0])).size,ok=n-r.bad.length,more=r.redo?due().length:0,c=cur();
  screen(`<h3>正解<b>${ok}<small> / ${n}</small></b></h3><p class="cnt">${r.bad.length?`間違えた${r.bad.length}語は、忘れる前の明日にもう一度出します。`:'全問正解です。'}</p>${logH(r.log)}`,
    [...(r.redo&&!r.bad.length?[['今日はここまで','',closeStudy]]:[]),...(r.bad.length?[['苦手をカードで','',()=>cards(r.bad,'確認',closeStudy)]]:[]),...(more?[[`続けて復習（${more}）`,'pri',review]]:r.redo&&c>=0?[[`ステージ${c+1}へ`,'pri',()=>play(c)]]:[['閉じる','pri',closeStudy]])])}
function review(){const d=due().slice(0,30);if(!d.length)return closeStudy();quiz(d,S.dir,'復習',result,{redo:true})}
// ステージ: 20語のテスト → わからなかった語だけカード → 確認 → 仕上げ(その20語の使い方と、文を1題)
function play(k){const ids=sids(k);++flow;let n0=0;const kd=S.dir==='je'?'je':'ej',lab=`ステージ${k+1}`;
  const clear=()=>{const c=cur();screen(`<h3>${lab} クリア<b>${n0}<small> / ${ids.length}</small></b></h3><p class="cnt">最初のテストでわかった語</p>${logH(ids.map(i=>[i,lv(i)>1]))}`,[['今日はここまで','',closeStudy],...(c>=0?[[`ステージ${c+1}へ`,'pri',()=>play(c)]]:[])])};
  const fin=()=>{if(S.dir!=='mix')return clear();ids.forEach(id=>pack('p',id));const a=shuffle(ids.filter(id=>DR[id])).slice(0,4),b=shuffle(ids.filter(id=>!a.includes(id)&&preps(BY[id]).length)).slice(0,6-a.length);
    if(!a.length&&!b.length)return clear();const one=S.book==='sys'?[FN[S.fi%FN.length]]:[];if(one.length)pref('fi',S.fi+1);
    R={ids:[...a,...b,...one],i:0,label:lab+' 仕上げ',done:clear,log:[],bad:[],again:new Set(),pickKind:id=>a.includes(id)?'use':'prep'};openStudy();ask()};
  const learn=bad=>cards(bad,lab+' 覚える',()=>quiz(bad,kd,lab+' 確認',r=>{if(!r.bad.length)return fin();screen(`<h3>クリアまで<b>${r.bad.length}<small> 語</small></b></h3><p class="cnt">もう一度カードで見て、確認テストを通ればクリアです。</p>${logH(r.log)}`,[['カードで覚える','pri',()=>learn(r.bad)]])}));
  quiz(ids,kd,lab,r=>{n0=ids.length-r.bad.length;if(!r.bad.length)return fin();
    screen(`<h3>わかった語<b>${n0}<small> / ${ids.length}</small></b></h3><p class="cnt">わからなかった${r.bad.length}語だけ覚えます。</p>${logH(r.log)}`,[[`${r.bad.length}語をカードで覚える`,'pri',()=>learn(r.bad)]])})}
function start(m){const num=m==='num',a=pool(m),ids=(num&&RG.o?a:shuffle(a)).slice(0,RG.n);if(!ids.length)return;closeSheet();
  if(m==='fl')cardGo(ids);else if(num)quiz(ids,S.dir,RG.a||RG.b?`${RG.a||1}〜${RG.b||L.length}番`:name(S.book),result,{seq:!!RG.o});else quiz(ids,m,MN[m],result)}
const cardGo=ids=>cards(ids,'カード',c=>{const no=[...new Set(c.no)];screen(`<h3>わかる<b>${ids.length-no.length}<small> / ${ids.length}</small></b></h3><p class="cnt">${no.length?`わからない${no.length}語は、明日の復習にも出します。`:'全部わかりました。'}</p>${logH(ids.map(i=>[i,!no.includes(i)]))}`,[['閉じる',no.length?'':'pri',closeStudy],...(no.length?[[`わからない${no.length}語をもう一度`,'pri',()=>cardGo(no)]]:[])])},true);
function finGo(t){closeSheet();const a=shuffle(FN.filter(x=>x.t===t)).slice(0,3);quiz(a.map(x=>x),'fin',FT[t][0],r=>screen(`<h3>${FT[t][0]}<b>${r.g||0}<small> / ${r.n||0}</small></b></h3>`,[['閉じる','',closeStudy],['もう3題','pri',()=>finGo(t)]]))}
/* ---------- 起動 ---------- */
let OPR=0,OPT=0;
function opening(force){const o=$('#op');if(!force&&(!S.op||matchMedia('(prefers-reduced-motion:reduce)').matches)){o.remove();return}const l=left();
  o.innerHTML=`<div class="im"><img src="op/a.webp" alt=""><img class="b" src="op/b.webp" alt=""></div><div class="tx"><h2>書架 英単語</h2>${l>0?`<p>入試まで<br><b>${l}</b>日</p>`:''}</div>`;o.onclick=()=>openUp(true);
  const g=()=>{if(OPR||!o.isConnected)return;OPR=performance.now();o.classList.add('g');plan()};Promise.allSettled([...o.querySelectorAll('img')].map(i=>i.decode())).then(g);setTimeout(g,1200)}
function plan(){clearTimeout(OPT);if(OPR&&L.length&&$('#op'))OPT=setTimeout(openUp,Math.max(0,2100-performance.now()+OPR))}
function openUp(now){const o=$('#op');if(!o||o.classList.contains('o')||(!L.length&&now!==true))return;clearTimeout(OPT);o.classList.add('o');setTimeout(()=>o.remove(),750)}
/* ---------- ホーム画面に追加・記録の引っ越し ---------- */
const solo=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches,web=()=>!window.claude;let INS=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INS=e});addEventListener('appinstalled',()=>{INS=null;addBtn()});
const addBtn=()=>{$('#add').hidden=!web()||solo();$('#mv').hidden=!web()};
function addSheet(){if(INS){INS.prompt();return}
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),li=a=>`<ol class="how">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`,ic='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.5 12 2.8l4 3.7M8 10H5v11h14V10h-3"/></svg>';
  openSheet(`<h2>ホーム画面に追加</h2>${ios?`<p class="cnt" style="margin-top:4px">iPhoneでは、最後の操作だけSafariで行います。</p>${li([`画面の下の <b class="kb">…</b> を押す<small>下に ${ic} が出ているときは、それを押して3へ</small>`,`<b class="kb">${ic} 共有</b> を押す`,'<b class="kb">ホーム画面に追加</b> を押す<small>見えないときは、一覧を下へ送るか「もっと見る」を押す</small>','右上の <b class="kb">追加</b> を押す'])}<p class="cnt">Safari以外（LINEやGitHubアプリの中など）で開いているときは、先にSafariで開いてください。</p>`:li(['ブラウザのメニューを開く','<b class="kb">ホーム画面に追加</b> または <b class="kb">インストール</b> を押す'])}<p class="cnt" style="margin-top:8px">${Object.keys(P).length?'iPhoneでは、Safariの学習記録はホーム画面のアプリに引き継がれません。先に「記録」の画面の「記録をコピー」を押し、アプリを開いて「記録を読み込む」に貼り付けてください。':'学習記録は、ホーム画面のアプリとSafariで別々に残ります。追加してから始めるのがおすすめです。'}</p><div class="btns"><button class="btn pri" data-close>閉じる</button></div>`)}
const pack64=s=>{const u=new TextEncoder().encode(s);let o='';for(const x of u)o+=String.fromCharCode(x);return'SHOKA1.'+btoa(o)},unpack64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'').replace(/^SHOKA1\./,'')),c=>c.charCodeAt(0)));
async function copyRec(){const c=pack64(JSON.stringify({P,D,S:{book:S.book,dir:S.dir,ex:S.ex,fi:S.fi,...Object.fromEntries(SYN.map(k=>[k,S[k]]))},st:S.st||0}));let ok=true;try{await navigator.clipboard.writeText(c)}catch(e){ok=false}
  openSheet(`<h2>${ok?'記録をコピーしました':'記録のコピー'}</h2><p style="margin:8px 0">${ok?'移したい先のアプリを開き、「記録」の画面の「記録を読み込む」に貼り付けてください。':'下の文字をすべて選んでコピーしてください。'}</p>${ok?'':`<textarea id="rcb" rows="5" readonly>${c}</textarea>`}<div class="btns"><button class="btn pri" data-close>閉じる</button></div>`)}
function loadSheet(m=''){openSheet(`<h2>記録を読み込む</h2><p class="cnt" style="margin:4px 0 10px">「記録をコピー」で取った文字を貼り付けます。今ある記録は消えず、同じ語は新しい方が残ります。</p><textarea id="rcb" rows="5" aria-label="記録の文字"></textarea><p class="cnt err">${m}</p><div class="btns"><button class="btn" data-close>やめる</button><button class="btn pri" id="loadGo">読み込む</button></div>`)}
function loadRec(){let o;try{o=JSON.parse(unpack64($('#rcb').value));if(!o.P)throw 0}catch(e){return loadSheet('読み込めませんでした。コピーした文字がすべて貼られているか確かめてください。')}
  const n=Object.keys(o.P).length;for(const[k,v]of Object.entries(o.P))if(BY[k]&&v&&(!P[k]||(v.t||0)>(P[k].t||0))){P[k]=v;dirty.add('p'+(k%10))}for(const[d,v]of Object.entries(o.D||{}))if(!D[d]||v.n>D[d].n)D[d]=v;setT({set:o.S,st:o.st});save();sets();openSheet(`<h2>読み込みました</h2><p style="margin-top:8px">${n.toLocaleString()}語の記録を合わせました。</p><div class="btns"><button class="btn pri" data-close>閉じる</button></div>`)}
/* ---------- 操作 ---------- */
function daySheet(){openSheet(`<h2>入試の日</h2><p class="cnt" style="margin:4px 0 12px">復習の間隔と1日の目安を、この日に合わせます。最初は中央大 法学部の学部別選抜（2027年2月12日）にしてあります。</p><input type="date" id="exd2" value="${S.ex||''}" aria-label="入試の日"><div class="btns"><button class="btn pri" data-close>決める</button></div>`)}
document.addEventListener('click',e=>{const t=e.target,z=t.closest('[data-z]');if(z&&ph==='q'&&Q.got){Q.got[z.dataset.z]=-1;ordDraw();setActs([['わからない','idk',()=>ordEnd()]]);return}
  const b=t.closest('button');if(!b){if(t.id==='sheet')closeSheet();else if(t.closest('#cd')){if(Date.now()-SW>120)flip()}else if(ph==='a'&&t.closest('#stage')&&$('.ch .ok'))next();return}const d=b.dataset;
  if(d.say){say(+d.say,d.k,b,d.sub);return}if('close'in d)closeSheet();
  else if(d.v)go(d.v);else if(d.s)stageSheet(+d.s);else if(d.m)rangeSheet(d.m);else if(d.rg){RG[d.rg]=JSON.parse(d.val);rangeSheet(d.mode)}else if(d.dir){pref('dir',d.dir);home();if(d.in)rangeSheet('num')}
  else if(d.b){pref('book',d.b);setBook();closeSheet();LN=80;RG.a=RG.b='';go($('#nav [aria-current=true]').dataset.v)}else if(d.fin)finGo(d.fin);else if(d.tk)tok(+d.tk);
  else if(d.start)start(d.start);else if(d.play){closeSheet();play(+d.play)}else if(d.w)wordSheet(+d.w);else if(d.c)pick(+d.c);else if(d.a)acts[+d.a]?.();
  else if(d.o){const v=JSON.parse(d.val);if(SYN.includes(d.o))pref(d.o,v);else{S[d.o]=v;saveLocal()}sets();if(d.o==='se'){ding();ding(false,.7)}}
  else if(b.id==='bk'){if(L.length)bookSheet()}else if(b.id==='days')daySheet();
  else if(b.id==='goMain')due().length?review():play(cur());else if(b.id==='x')closeStudy();else if(b.id==='undo')undo();else if(b.id==='add')addSheet();else if(b.id==='cpR')copyRec();else if(b.id==='ldR')loadSheet();else if(b.id==='loadGo')loadRec();else if(b.id==='more'){LN+=200;list()}
  else if(b.id==='reset')openSheet('<h2>記録をすべて消しますか？</h2><p style="margin-top:8px">12冊すべての覚えた語と日ごとの記録が消えます。ほかの端末の記録も消え、元に戻せません。</p><div class="btns"><button class="btn" data-close>やめる</button><button class="btn" id="resetGo" style="color:var(--ng)">消す</button></div>');
  else if(b.id==='resetGo'){P={};D={};RST=Date.now();for(let i=0;i<10;i++)dirty.add('p'+i);save();closeSheet();go('set')}});
function stageSheet(k){openSheet(`<h2>ステージ${k+1}</h2><p class="cnt">${name(S.book)}　${k*SZ+1}〜${Math.min(L.length,k*SZ+SZ)}番${cleared(k)?'・クリア済み':''}</p><div>${sids(k).map(id=>li(id)).join('')}</div><div class="btns"><button class="btn" data-close>閉じる</button><button class="btn pri" data-play="${k}">${cleared(k)?'もう一度':'はじめる'}</button></div>`)}
let SX=0,SY=0,SW=0,DX=0,DR0=0;const st=$('#stage'),cardOn=()=>ph==='c'||ph==='cb';
st.addEventListener('pointerdown',e=>{DR0=0;if(!cardOn()||!e.target.closest('#cd')||e.target.closest('button'))return;SX=e.clientX;SY=e.clientY;DX=0;DR0=1});
document.addEventListener('pointermove',e=>{if(!DR0||!cardOn())return;const x=e.clientX-SX,y=e.clientY-SY;if(DR0===1){if(Math.abs(y)>12&&Math.abs(y)>Math.abs(x)){DR0=0;return}if(Math.abs(x)<8)return;DR0=2}
  DX=x;const c=$('#cd');c.classList.add('drag');c.classList.toggle('yes',x>0);c.classList.toggle('no',x<0);c.style.setProperty('--k',Math.min(1,Math.abs(x)/90));c.style.transform=`translateX(${x}px) rotate(${x/28}deg)`});
const drop=e=>{if(DR0!==2){DR0=0;return}DR0=0;SW=Date.now();const c=$('#cd');if(!c)return;c.classList.remove('drag');if(e.type==='pointerup'&&Math.abs(DX)>=70)return fly(DX>0);c.style.transform='';c.classList.remove('yes','no')};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
document.addEventListener('touchstart',()=>{},{passive:true});
document.addEventListener('input',e=>{const i=e.target;if(i.id==='q'){LN=80;list()}else if(i.id==='ra'||i.id==='rb'){RG[i.id[1]]=i.value.replace(/\D/g,'');rcount($('#rs').dataset.start)}});
document.addEventListener('change',e=>{const i=e.target;if(i.id==='f'){LN=80;list()}else if(i.id==='exd'||i.id==='exd2'){pref('ex',i.value);home()}});
document.addEventListener('keydown',e=>{if($('#sheet').classList.contains('on')){if(e.key==='Escape')closeSheet();return}if(!$('#study').classList.contains('on')||e.isComposing)return;
  if(e.key==='Escape')return closeStudy();if(e.target.id==='typ'&&ph==='q'){if(e.key==='Enter'){e.preventDefault();typed(e.target.value)}return}
  if(ph==='q'&&/^[1-4]$/.test(e.key)){const b=$$('.ch:not(.hid) button')[e.key-1];if(b)pick(+b.dataset.c)}
  else if(ph==='c'&&(e.key===' '||e.key==='Enter')){e.preventDefault();flip()}else if(cardOn()&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))fly(e.key==='ArrowRight');
  else if((ph==='a'||ph==='res')&&e.key==='Enter'&&acts.length){e.preventDefault();acts[acts.length-1]()}});
loadLocal();opening();addBtn();
fetch('words.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{W=j.w.map((r,i)=>({id:i+1,w:r[0],ipa:r[1],pos:r[2],m:r[3],e:r[4],ej:r[5],k:r[6],pa:r[7],rel:r[8],i:r[9],c:r[10]}));W.forEach(w=>BY[w.id]=w);BK={...j.b,all:W.map(w=>w.id)};for(const b in BK)NO[b]=new Map(BK[b].map((id,i)=>[id,i+1]));DR=j.d;FN=j.f;U=j.u;CHP=j.ch;j.o.forEach((id,i)=>AO.set(id,i));setBook();go('home');plan();connect()}).catch(e=>{console.error(e);$('#load').className='cnt err';$('#load').textContent='単語を読み込めませんでした。通信を確認して、ページを開き直してください。'});

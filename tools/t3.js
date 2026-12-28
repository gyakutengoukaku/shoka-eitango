const T=require('./t.js');(async()=>{const{b,c,p}=await T.open();
const cloud={};await c.exposeFunction('_g',k=>cloud[k]||null);await c.exposeFunction('_s',(k,v)=>{cloud[k]=v});await c.exposeFunction('_l',()=>Object.entries(cloud));
await c.addInitScript(()=>{const snap=(k,v)=>({id:k.split('/').pop(),exists:!!v,data:()=>v});window.claude={use:async n=>n==='user'?{id:async()=>'u1'}:{collection:x=>({get:async()=>({docs:(await _l()).map(([k,v])=>snap(k,v))})}),doc:k=>({get:async()=>snap(k,await _g(k)),set:async v=>_s(k,JSON.parse(JSON.stringify(v)))})}}});
await p.goto('http://localhost:'+(process.env.PT||8123)+'/');await p.waitForFunction(()=>window.T&&T.L.length);await p.evaluate(()=>document.querySelector('#op')?.remove());
console.log(await p.evaluate(()=>{const o={n:0,bad:[],jm:[],slow:0};const ws=Object.values(T.BY);
 for(const w of ws){if(T.preps(w).length)for(let i=0;i<3;i++){const q=T.mkPrep(w);o.n++;if(new Set(q.c).size!==4||!q.c.includes(q.a)||(q.t==='prep'&&!q.p.includes('class="bl"')))o.bad.push(w.w+':'+q.c+'|'+q.a)}}
 const t=performance.now();for(let i=0;i<100;i++){const w=ws[i*59],x=T.wrongs(w);if(x.length!==3)o.bad.push('W '+w.w)}o.slow=(performance.now()-t)/100;
 o.typ=ws.filter(w=>T.typable(w)).length;o.nt=ws.filter(w=>!T.typable(w)&&!w.w.includes(' ')).map(w=>w.w).slice(0,60);o.bad=[o.bad.length,...o.bad.slice(0,15)];return o}));
// ステージ1を通す(3語まちがえる)
await p.evaluate(()=>{T.S.hide=false;T.S.nt=.05;T.S.voice=false;T.S.tl=0});await p.click('#goMain');let n=0,seen={};
for(let g=0;g<400;g++){const r=await p.evaluate(({n})=>{const Q=T.Q,ph=T.ph;if(ph==='q'){const k=Q.k;const ok=n%7!==0;if(document.querySelector('#typ'))T.typed(ok?Q.ans[0]:'x');else if(Q.ans){if(Q.tk){const u=[];Q.ans.forEach(a=>{const i=Q.tk.findIndex((t,i)=>t===a&&!u.includes(i));u.push(i);T.tok(i)})}T.ordEnd()}else if(Q.c)T.pick(Q.c.indexOf(Q.a)+(ok?0:Q.c.indexOf(Q.a)?-1:1));else T.acts()[0]();return 'q:'+k}
  if(ph==='a'||ph==='c'||ph==='cb'){const a=document.querySelector('#acts .pri');if(a)a.click();return ph}if(ph==='res'){const t=document.querySelector('.res h3').innerText.replace(/\n/g,' ');if(t.includes('クリア')&&!t.includes('まで'))return 'END '+t;document.querySelector('#acts .pri').click();return 'res '+t}return ph},{n:n++});seen[r]=(seen[r]||0)+1;if(r.startsWith('END'))break;await p.waitForTimeout(r.startsWith('q')?75:5)}
console.log(seen);await p.screenshot({path:'/tmp/s1.png'});await p.evaluate(()=>T.closeStudy());await p.waitForTimeout(500);await p.screenshot({path:'/tmp/s2.png'});
// 8日後の復習で、語ごとに形が変わるか
const c2=await b.newContext({viewport:{width:320,height:568}});await c2.exposeFunction('_g',k=>cloud[k]||null);await c2.exposeFunction('_s',(k,v)=>{cloud[k]=v});await c2.exposeFunction('_l',()=>Object.entries(cloud));
const p2=await c2.newPage();p2.errs=[];p2.on('pageerror',e=>p2.errs.push(e.message));
await p2.addInitScript(()=>{const snap=(k,v)=>({id:k.split('/').pop(),exists:!!v,data:()=>v});window.claude={use:async n=>n==='user'?{id:async()=>'u1'}:{collection:x=>({get:async()=>({docs:(await _l()).map(([k,v])=>snap(k,v))})}),doc:k=>({get:async()=>snap(k,await _g(k)),set:async v=>_s(k,JSON.parse(JSON.stringify(v)))})}};const D=Date;const off=8*864e5;window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}}});
await p2.goto('http://localhost:'+(process.env.PT||8123)+'/');await p2.waitForFunction(()=>window.T&&T.L.length);await p2.waitForTimeout(600);await p2.evaluate(()=>document.querySelector('#op')?.remove());await p2.waitForTimeout(100);await p2.screenshot({path:'/tmp/s3.png'});
console.log('別の端末に届いた語',await p2.evaluate(()=>Object.keys(T.P).length),'8日後の復習',await p2.evaluate(()=>{const o={};T.due().forEach(i=>{const k=T.mixKind(T.BY[i]);o[k]=(o[k]||0)+1});return o}));
console.log(await p2.evaluate(()=>['#v-home','.dock','.hero'].map(s=>{const e=document.querySelector(s);return[s,e.scrollHeight,e.clientHeight]})));
await p2.click('[data-m=prep]');await p2.waitForTimeout(200);await p2.screenshot({path:'/tmp/s4.png'});
console.log(p.errs,p2.errs);await b.close();T.srv.close()})()

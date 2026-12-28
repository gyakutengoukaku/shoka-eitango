// スワイプのカード・句の発音・ホーム画面・記録の引っ越し
const T=require('./t.js'),U='http://localhost:'+(process.env.PT||8123)+'/';(async()=>{const{b,c,p}=await T.open({viewport:{width:390,height:844},deviceScaleFactor:1,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',permissions:['clipboard-read','clipboard-write']});
const go=async p=>{await p.goto(U);await p.waitForFunction(()=>window.T&&T.L.length);await p.evaluate(()=>{document.querySelector('#op')?.remove()});await p.waitForTimeout(200)};await go(p);
await p.screenshot({path:'/tmp/s_home.png'});await p.click('#add');await p.waitForTimeout(150);await p.screenshot({path:'/tmp/s_add.png'});await p.click('[data-close]');
await p.evaluate(()=>T.cardGo(T.L.slice(0,6).map(w=>w.id)));await p.waitForTimeout(150);
const sw=async(dx,shot)=>{await p.mouse.move(195,420);await p.mouse.down();for(let i=1;i<=6;i++)await p.mouse.move(195+dx*i/6,422);if(shot)await p.screenshot({path:shot});await p.mouse.up();await p.waitForTimeout(280)};
const s=()=>p.evaluate(()=>[T.C?.i,T.C?.no.length,Object.values(T.P).filter(x=>x.l).length,T.ph]);
await sw(120,'/tmp/s_sw.png');console.log('右',await s());await sw(-120);console.log('左',await s());await sw(30);console.log('短い',await s());
await p.click('#undo');console.log('もどす',await s());await p.click('#cd');console.log('タップ',await s());await p.screenshot({path:'/tmp/s_back.png'});await sw(-150);console.log('裏から左',await s());
for(let i=0;i<4;i++)await sw(130);console.log('終わり',await s(),(await p.innerText('.res')).slice(0,60).replace(/\n/g,' '),await p.innerText('#acts'));
await p.click('#acts .pri');await p.waitForTimeout(100);console.log('もう一度',await p.evaluate(()=>T.C.q.length));await p.evaluate(()=>T.closeStudy());
// 句の音声: 全部の問題に音があるか、読める長さか
console.log('音',await p.evaluate(async()=>{const ws=Object.values(T.BY).filter(w=>T.preps(w).length);let n=0,miss=0;const cache={};for(let k=0;k<75;k++){const j=await(await fetch(`ap/${String(k).padStart(3,'0')}.json`)).json();Object.assign(cache,j)}for(const w of ws)for(const x of T.preps(w)){n++;if(!cache[w.id+'_'+w.i.indexOf(x)])miss++}
 const ks=Object.keys(cache),ac=new AudioContext(),d=[];for(let i=0;i<20;i++){const k=ks[i*157%ks.length],u=Uint8Array.from(atob(cache[k]),c=>c.charCodeAt(0));const[a,b]=k.split('_');d.push(T.BY[a].i[b][0]+' '+(await ac.decodeAudioData(u.buffer)).duration.toFixed(1))}return{n,miss,d}}));
const req=[];p.on('request',r=>/a[wpe]\//.test(r.url())&&req.push(r.url().split('/').slice(-2).join('/')));
await p.evaluate(()=>{T.S.voice=true;T.S.nt=9;T.S.hide=false;const w=T.L.find(w=>T.preps(w).length);T.quiz([w.id],'prep','t',()=>{});T.pick(T.Q.c.indexOf(T.Q.a))});await p.waitForTimeout(300);console.log(await p.innerText('#ask'),req);await p.screenshot({path:'/tmp/s_prep.png'});await p.evaluate(()=>T.closeStudy());
// 記録の引っ越し
await p.click('nav [data-v=set]');await p.click('#cpR');const code=await p.evaluate(()=>navigator.clipboard.readText());console.log(code.length,await p.innerText('#sc h2'));
const c2=await b.newContext({viewport:{width:390,height:844}}),q=await c2.newPage();await go(q);await q.click('nav [data-v=set]');await q.click('#ldR');await q.fill('#rcb','abc');await q.click('#loadGo');console.log(await q.innerText('.err'));await q.fill('#rcb',code);await q.click('#loadGo');console.log(await q.innerText('#sc'),await q.evaluate(()=>Object.keys(T.P).length));
console.log(p.errs);await b.close();T.srv.close()})()

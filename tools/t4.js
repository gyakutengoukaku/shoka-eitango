// 忘却曲線・解説の設定の確認
const T=require('./t.js');(async()=>{const{b,p}=await T.open({viewport:{width:390,height:844},deviceScaleFactor:1});
await p.goto('http://localhost:'+(process.env.PT||8123)+'/');await p.waitForFunction(()=>window.T&&T.L.length);await p.evaluate(()=>{document.querySelector('#op')?.remove();T.S.voice=false});
// 60日ぶんの記録を作る
console.log(await p.evaluate(()=>{const day=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const o={};for(const[name,gs]of Object.entries({即答:[4,4,4],正解:[3,3,3,3,3],遅い:[2,2,2,2],誤答から:[1,3,3,3,3],途中で誤答:[3,3,1,3,3]})){const p={};let off=300;const iv=[];for(const g of gs){if(p.l){const v=T.ivl(p);iv.push(v);off-=v}const keep=p.l;p.l=keep&&day(off+iv.at(-1));T.grade(p,g);p.l=day(off);/* 今日との差で計算されるので下で直接確かめる */}o[name]=p.s}
 T.L.slice(0,200).forEach((w,i)=>{T.P[w.id]={s:[1,3,7,16,40][i%5],d:5,c:1,w:0,l:day(i%9),t:Date.now(),x:i%5===0?1:0}});return{due:T.due().length,all:T.dueAll().length}}));
for(const v of['home','set']){await p.click(`nav [data-v=${v}]`);await p.waitForTimeout(250);await p.screenshot({path:`/tmp/z_${v}.png`})}
await p.evaluate(()=>document.querySelector('#v-set').scrollTop=430);await p.waitForTimeout(100);await p.screenshot({path:'/tmp/z_set2.png'});
await p.evaluate(()=>T.wordSheet(T.L[3].id));await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('.cv').scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/z_curve.png'});await p.click('[data-close]');
// 項目の組み合わせ32通り×語で、はみ出しと最小の字
const r=await p.evaluate(async()=>{T.S.hide=false;T.S.tl=0;const out={};for(let m=0;m<32;m++){['sk','si','sc','sp','se2'].forEach((k,i)=>T.S[k]=m>>i&1);let min=99,over=0;for(const i of[0,3,40,300,900,1500]){T.quiz([T.L[i].id],'ej','t',()=>{});T.pick((T.Q.c.indexOf(T.Q.a)+1)%4);const a=document.querySelector('#ask'),e=a.firstElementChild;if(e.children.length){min=Math.min(min,parseFloat(e.style.fontSize));if(e.offsetHeight>a.clientHeight)over++}}out[m]=[min,over]}T.closeStudy();return out});
console.log('はみ出し',Object.values(r).reduce((a,x)=>a+x[1],0),'最小の字',Math.min(...Object.values(r).map(x=>x[0])));
await p.evaluate(()=>{['sk','si','sc','sp'].forEach(k=>T.S[k]=1);T.S.se2=0;T.S.nt=9;T.quiz([T.L[0].id],'ej','t',()=>{});T.pick(T.Q.c.indexOf(T.Q.a))});await p.screenshot({path:'/tmp/z_ex.png'});
console.log(p.errs);await b.close();T.srv.close()})()

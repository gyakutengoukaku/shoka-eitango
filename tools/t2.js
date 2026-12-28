// 出題の形ごとの見た目。引数: 幅 高さ 出力名 dark?
const T=require('./t.js');(async()=>{const[W,H,out,dk]=process.argv.slice(2);T.srv.close();T.srv.listen(8100+W%97+(dk?300:0)+H%50);const port=8100+W%97+(dk?300:0)+H%50;const{b,p}=await T.open({viewport:{width:+W,height:+H},colorScheme:dk?'dark':'light'});
await p.goto('http://localhost:'+port+'/');await p.waitForFunction(()=>window.T&&T.L.length);await p.evaluate(()=>{document.querySelector('#op')?.remove();T.S.hide=false;T.S.voice=false;T.S.tl=0});await p.waitForTimeout(300);
const kinds=['poly','ord','sim','err','frm','ctx','con'],f=['clz','trn','wri','thr','rol','ref','nom'];let i=0;
for(const k of['prep','idm','je','typ','syn',...kinds,...f]){
 await p.evaluate(k=>{const D=T.DR();const any=t=>{let b=null,m=0;for(const id in D)for(const x of D[id])if(x.t===t){const l=JSON.stringify(x).length;if(l>m)m=l,b=[+id,x]}return b};
  const F=T.FN().filter(x=>x.t===k).sort((a,b)=>JSON.stringify(b).length-JSON.stringify(a).length)[0];
  if(F)T.quiz([F],'fin','t',()=>{});else if(any(k)){const[id,x]=any(k);D[id]=[x];T.quiz([id],'use','t',()=>{})}
  else{const n={prep:'improve',idm:'take',je:'consider',typ:'consider',syn:'consider'}[k];const id=T.L.concat(Object.values(T.BY)).find(w=>w.w===n).id;const r=Math.random;if(k==='idm')Math.random=()=>.3;if(k==='prep')Math.random=()=>.6;T.quiz([id],k==='idm'?'prep':k,'t',()=>{});Math.random=r}},k);
 await p.waitForTimeout(120);await p.screenshot({path:`/tmp/q${out}_${i}a.png`});
 await p.evaluate(()=>{const Q=T.Q;if(Q.ans&&document.querySelector('#typ'))T.typed('zzz');else if(Q.ans)T.ordEnd();else if(Q.c)T.pick((Q.c.indexOf(Q.a)+1)%Q.c.length);else T.acts()[0]()});
 await p.waitForTimeout(200);const o=await p.evaluate(()=>{const a=document.querySelector('#ask'),e=a.firstElementChild,s=document.querySelector('#stage'),u=document.querySelector('.uq');return[a.clientHeight,e?.offsetHeight,e?.style.fontSize,s.scrollHeight-s.clientHeight,u?u.scrollHeight-u.clientHeight:0]});console.log(k,JSON.stringify(o));
 await p.screenshot({path:`/tmp/q${out}_${i}b.png`});i++}
console.log(p.errs);await b.close();T.srv.close()})()

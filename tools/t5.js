// 番号から出題
const T=require('./t.js');(async()=>{for(const[w,h]of[[390,844],[320,568]]){const{b,p}=await T.open({viewport:{width:w,height:h},deviceScaleFactor:1});
await p.goto('http://localhost:'+(process.env.PT||8123)+'/');await p.waitForFunction(()=>window.T&&T.L.length);await p.evaluate(()=>{document.querySelector('#op')?.remove();T.S.voice=false;T.S.hide=false;T.S.tl=0});
await p.waitForTimeout(200);await p.screenshot({path:`/tmp/n${w}a.png`});console.log(await p.evaluate(()=>['#v-home','.dock','.hero'].map(s=>{const e=document.querySelector(s);return[s,e.scrollHeight,e.clientHeight]})));
await p.click('#v-home .numb');await p.fill('#ra','101');await p.fill('#rb','150');await p.waitForTimeout(250);await p.screenshot({path:`/tmp/n${w}b.png`});
await p.click('[data-rg=n][data-val="9999"]');await p.click('[data-rg=o][data-val="1"]');console.log(await p.innerText('#rc'));await p.click('#rs');
console.log(await p.evaluate(()=>[T.R.ids.length,T.R.ids.every((id,i)=>id===T.L[100+i].id),document.querySelector('#lab').textContent]));
await p.evaluate(()=>T.closeStudy());await p.click('#v-home .numb');await p.click('[data-dir=je][data-in]');await p.click('#rs');console.log(await p.evaluate(()=>[T.Q.k,T.S.dir,T.R.ids.length]),p.errs);await b.close()}T.srv.close()})()

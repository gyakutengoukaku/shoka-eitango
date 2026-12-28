// 前置詞・熟語の問題に出る句を書き出す(語のid, w.i の中の番号, 句)
const T=require('./t.js');(async()=>{const{b,p}=await T.open();await p.goto('http://localhost:'+(process.env.PT||8123)+'/');await p.waitForFunction(()=>window.T&&T.L.length);
const r=await p.evaluate(()=>Object.values(T.BY).flatMap(w=>w.i.map((x,i)=>[w.id,i,x[0],T.preps(w).includes(x)]).filter(x=>x[3]).map(x=>x.slice(0,3))));require('fs').writeFileSync('phr.json',JSON.stringify(r));console.log(r.length,new Set(r.map(x=>x[2])).size);await b.close();T.srv.close()})()

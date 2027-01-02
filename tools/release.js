// 公開前の確認と、版の番号あげ。node tools/release.js [--check]
// 問題を全部かいてみて、こわれていたら止まる。通ったら、index.html と version.txt の番号を1つあげる
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8'),c=vm.createContext({});
for(const f of['art.js','world.js','king.js','stock.js','daily.js'])vm.runInContext(rd(f),c,{filename:f});
const S=vm.runInContext('STOCK',c),D=vm.runInContext('DAILY',c),err=[];
const test=(q,id)=>{try{const h=[q.f(false),q.f(true)];
 if(!['国語','算数','理科','社会'].includes(q.k))err.push(id+' 教科');if(q.c?.length!==3||![0,1,2].includes(q.a)||![0,1,2].includes(q.h?.[0])||!q.h[1]||!q.t||!q.e||!q.q)err.push(id+' 足りない項目');
 if(h.some(x=>!x.includes('<svg'))||/undefined|NaN|\[object/.test(h.join('')+q.t+q.e+q.q+q.c))err.push(id+' 図か文');if(q.d&&(q.d.length!==5||q.d[1].length!==2||![0,1].includes(q.d[2])))err.push(id+' 聞き返し')}catch(e){err.push(id+' '+e.message)}};
S.forEach((q,i)=>test(q,'x'+i));D.forEach((A,i)=>{if(A.length!==4||A.map(q=>q.k).join()!=='国語,算数,理科,社会')err.push(`d${i+1} は 国算理社の4問でない`);A.forEach((q,j)=>test(q,`d${i+1}-${j}`))});
const KQ=vm.runInContext('KQ',c),KG=vm.runInContext('KG',c);if(KQ.length!==KG.length)err.push('王様の数がちがう');KQ.forEach((A,i)=>{if(A.length<5)err.push('王様'+i+' の問題が足りない');A.forEach((q,j)=>{test(q,`王様${i}-${j}`);if(q.k!==KG[i][2])err.push(`王様${i}-${j} 科目`)})});
const old=JSON.parse(rd('tools/count.json')||'{}');if(S.length<old.stock||D.length<old.daily||KQ.flat().length<(old.king||0))err.push('問題が減っている');
if(err.length){console.log(err.join('\n'));process.exit(1)}
console.log(`OK おかわり${S.length}問、毎日${D.length}日分、王様${KQ.length}人`);
if(process.argv[2]!=='--check'){const v=+rd('version.txt')+1;fs.writeFileSync(R+'version.txt',''+v);fs.writeFileSync(R+'index.html',rd('index.html').replace(/\?v=\d+/g,'?v='+v).replace(/VER='\d+'/,`VER='${v}'`));fs.writeFileSync(R+'tools/count.json',JSON.stringify({stock:S.length,daily:D.length,king:KQ.flat().length}));console.log('版',v)}

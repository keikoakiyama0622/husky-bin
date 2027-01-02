// 王様とバトル。km だけ作りもの（答え・ほね・王冠は、試験の家族の本物の保存先）
const {open,begin,join,pick,next,T,shot,eq,rpc,main,id}=require('./lib.js');const vm=require('vm'),fs=require('fs');
const c=vm.createContext({});for(const f of['art.js','world.js','king.js'])vm.runInContext(fs.readFileSync('/home/user/husky-bin/'+f,'utf8'),c);const Q=vm.runInContext('KQ',c);
main(async()=>{const nm='王'+id(),s=await rpc('start',{p_name:nm,p_w:1790,p_bone:10,p_have:[]});let km=22236,extra={};const p=await open({days:0});
 await p.c.route(/hk_(me|answer|family)$/,async r=>{if(r.request().method()==='OPTIONS')return r.fallback();const o=await rpc(r.request().url().split('hk_')[1],JSON.parse(r.request().postData()));if(o.list)o.list.forEach(m=>{if(m.id===s.id)m.km=km});else{o.km=km;o.seen=km;Object.assign(o,extra)}r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)})});
 const re=async()=>{await p.reload();await p.waitForSelector('[data-go="kings"]')};const wide=async n=>eq(n+' 幅',await p.evaluate(()=>document.documentElement.scrollWidth),390);
 await p.evaluate(x=>{const m=JSON.parse(localStorage['husky-me']);m.id=x;localStorage['husky-me']=JSON.stringify(m)},s.id);await re();
 eq('まだ着いていない',await T(p,'[data-go="kings"]'),'👑 次の王様まで、当たり9つ');await p.tap('[data-go="kings"]');await shot(p,'k1');await wide('次の王様');
 km=22400;await re();eq('着いた',await T(p,'[data-go="kings"]'),'👑 国語の王が、まっている！');await shot(p,'k2');await p.tap('[data-go="kings"]');await shot(p,'k3');await p.tap('[data-kg]');
 const ans=async ok=>{const t=(await T(p,'.q')).trim(),x=Q[0].concat(Q[1]).find(q=>q.q===t);await pick(p,ok?x.a:(x.a+1)%3);return t};
 await p.waitForSelector('[data-p]');eq('見出し',await T(p,'#dots'),'👑 王様の難問　第1問');eq('はっちゃんの予想は出ない',await p.locator('.his').count(),0);eq('ハート',await T(p,'.hp'),'❤️❤️❤️');await shot(p,'k4');await wide('問題');
 const seen=[];seen.push(await ans(true));eq('1問当て',await T(p,'.hp'),'❤️❤️🤍');await shot(p,'k5');await next(p);seen.push(await ans(false));eq('まちがい',[await T(p,'.hp'),(await T(p,'.kb')).includes('はっはっは')],['❤️❤️🤍',true]);await next(p);
 await p.waitForSelector('[data-p]');await p.tap('.lk[data-go="kings"]');eq('休んでも続きから',(await T(p,'.kb')).includes('つづきをやるか'),true);await p.tap('[data-kg]');seen.push(await ans(true));await next(p);await p.waitForSelector('[data-p]');await shot(p,'k6');
 const b0=+(await T(p,'#pt')).slice(2);seen.push(await ans(true));eq('勝ち',(await T(p,'.kw')).includes('国語の王に勝った'),true);eq('ほね +1+20',+(await T(p,'#pt')).slice(2),b0+21);eq('同じ問題は出ない',new Set(seen).size,4);await shot(p,'k7');await next(p);
 eq('次の王様',(await T(p,'.kn')).includes('インド'),true);await shot(p,'k8');await wide('一覧');eq('保存先の王冠',(await rpc('family',{})).list.find(m=>m.id===s.id).crown,1);
 await p.tap('#rkb');await p.waitForSelector('.rk');eq('ランキングに王冠',(await T(p,'.mine.mc')).includes('👑1'),true);await p.tap('#tv');await p.waitForTimeout(500);await shot(p,'k9');
 // 3問まちがえる → 休けい → 次の日に、まちがえた問題
 km=23500;await re();await p.tap('[data-go="kings"]');await p.tap('[data-kg]');for(const o of[false,false,false,true,true]){await p.waitForSelector('[data-p]');await ans(o);await next(p)}
 eq('王様は休けい',(await T(p,'#card')).includes('また明日'),true);eq('たたかうボタンなし',await p.locator('[data-kg]').count(),0);await shot(p,'k10');eq('色がもどる',await p.evaluate(()=>document.body.className),'');await p.tap('.b[data-go="home"]');await p.waitForSelector('[data-x]');eq('もう1回チャレンジには、まざらない',(await T(p,'#card')).includes('もう1回チャレンジ'),false);
 const a=(await rpc('me',{p_id:s.id})).ans,w=Object.keys(a).filter(q=>/^x901/.test(q)&&a[q]!==Q[1][+q.slice(4)].a);extra={soon:w};await re();eq('次の日',await T(p,'[data-go="kings"]'),'👑 算数の王が、まっている！');eq('おかわりにも、まざらない',(await T(p,'#card')).includes('もう1回チャレンジ'),false);await p.tap('[data-go="kings"]');await p.tap('[data-kg]');await p.waitForSelector('[data-p]');eq('この前の問題',(await T(p,'.kb')).includes('この前の問題'),true);
 await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange',{bubbles:true})));await p.waitForTimeout(1200);eq('もどっても同じ',(await T(p,'#dots')).includes('王様の難問'),true);
 km=900;extra={};await p.reload();await p.waitForSelector('[data-x]');eq('日本の人には出ない',await p.locator('[data-go="kings"]').count(),0);
});

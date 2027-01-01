// ランキングに距離が出る（数字は作りもの）
const {open,join,begin,rpc,main,id,eq,T,shot,A}=require('./lib.js');
main(async()=>{const p=await open();await join(p,'き'+id(),1,4,0);await begin(p);const s=(await rpc('family',{})).list.at(-1),x=await rpc('start',{p_name:'よ'+id(),p_w:1138,p_bone:40,p_have:[]});
 await p.c.route(/hk_family$/,async r=>{if(r.request().method()==='OPTIONS')return r.fallback();const o=await rpc('family',{});o.list=o.list.filter(m=>m.id===s.id||m.id===x.id).map(m=>m.id===x.id?{...m,km:122328}:m);r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)})});
 await p.tap('#rkb');await p.waitForSelector('.mc');const L=await p.locator('.mc').allInnerTexts();console.log(L);eq('全員に距離',L.length===2&&L.every(t=>/🛷\d+km/.test(t)),true);eq('国の数も',L.some(t=>/か国）[\s　]*🛷122328km/.test(t)),true);eq('横はみ出し',await p.evaluate(()=>document.documentElement.scrollWidth),390);await shot(p,'rank6')});

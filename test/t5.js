const {open,T,shot,eq,main,rpc,id}=require('./lib.js');
main(async()=>{const nm='マ'+id();await rpc('start',{p_name:nm,p_w:289,p_bone:50,p_have:[]});const b=await open({days:0});const as=async(p,n)=>{await p.waitForSelector('[data-who]');await p.locator('[data-who]',{hasText:n}).tap();await p.tap('[data-yes]');await p.waitForSelector('#kg:not([hidden])')};await as(b,nm);eq('問題が0日分',(await T(b,'#ft')),'毎日の問題は、朝にとどくよ！');await shot(b,'14朝の前');
// おかわり3問、ごほうび、旅
for(const k of['国語','算数','社会']){await b.tap(`[data-x="${k}"]`);await b.waitForSelector('[data-p]');await b.tap('[data-p="0"]');await b.waitForSelector('[data-r],[data-w]');if(await b.locator('[data-w]').count())await b.tap('[data-w="0"]');await b.tap('[data-r="1"]');await b.waitForTimeout(150)}
eq('おかわりは3問まで',await b.locator('[data-x]').count(),0);await shot(b,'09おかわり後');
await b.tap('[data-go="shop"]');const p0=+(await T(b,'#pt')).slice(2);await b.tap('[data-g="4"]');await b.waitForFunction(()=>document.querySelector('[data-g="4"] em').textContent==='はずす');eq('リボンを買う',+(await T(b,'#pt')).slice(2),p0-20);await b.tap('[data-g="0"]');await b.waitForTimeout(1200);eq('ほねガム',+(await T(b,'#pt')).slice(2),p0-23);await shot(b,'10ごほうび');await b.tap('[data-g="4"]');await b.waitForFunction(()=>document.querySelector('[data-g="4"] em').textContent==='つける').catch(()=>{});eq('はずす',(await T(b,'[data-g="4"] em')),'つける');
await b.tap('#tv');await shot(b,'11旅');await b.tap('#rkb');await b.waitForSelector('.rk');await shot(b,'12ランキング');eq('横はみ出し',await b.evaluate(()=>document.documentElement.scrollWidth),390);
});

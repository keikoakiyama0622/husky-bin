const {open,join,begin,pick,next,T,shot,eq,rpc,main,A,U,id}=require('./lib.js');
main(async()=>{const nm='に'+id();
// 初めて：入力→確認→始まる
let a=await open({seed:{w:147,pe:60,ps:20,have:[4]}});await a.waitForSelector('[data-go="start"],#i-n');if(!await a.locator('#i-n').count())await a.tap('[data-go="start"]');eq('前の数字が入っている',[await a.inputValue('#i-k'),await a.inputValue('#i-b')],['16.7','40']);await shot(a,'01入力');
await a.fill('#i-n',nm);await a.fill('#i-k','20.5');await a.tap('[data-chk]');eq('20kg以上は止まる',(await T(a,'#er')).slice(0,6),'20kgにな');bad=0;await a.selectOption('#i-d','2');await a.fill('#i-k','１２．９');await a.fill('#i-b','55');await a.tap('[data-item="7"]');await a.tap('[data-chk]');await shot(a,'02確認');await begin(a);eq('始まり',[await T(a,'#kg'),await T(a,'#pt')],['家族2ひき 12.9kg','🦴55']);eq('アドレスに鍵が残らない',a.url(),U);await shot(a,'03問題');
await a.tap('[data-p="1"]');await a.waitForSelector('[data-r]');eq('答えた瞬間に増える',[await T(a,'#kg'),await T(a,'#pt'),await T(a,'.sub')],['家族2ひき 13.0kg','🦴56',`${nm}、当たり！ +100g 🦴+1 🛷+20km`]);await shot(a,'04答え');
await a.reload();await a.waitForSelector('[data-p]');eq('「へぇ」の前に閉じても残る',await T(a,'#kg'),'家族2ひき 13.0kg');eq('次の問題から',(await T(a,'.q')),'算数の問題');
await pick(a,0);eq('まちがいは増えない',await T(a,'#kg'),'家族2ひき 13.0kg');await shot(a,'05聞き返し');await next(a);await pick(a,1);await next(a);await pick(a,1);await next(a);await shot(a,'06終わり');eq('やりきりボーナス',[await T(a,'#kg'),await T(a,'#pt')],['家族2ひき 13.2kg','🦴59']);console.log((await T(a,'#card')).replace(/\n+/g,' | ').slice(0,260));
// 別のスマホ
const b=await open({ua:' Safari Line/14.5.0'});await b.waitForSelector('[data-who]');await shot(b,'07だれ');await b.locator('[data-who]',{hasText:nm}).tap();await shot(b,'08いい？');await b.tap('[data-yes]');await b.waitForSelector('#kg:not([hidden])');eq('別のスマホでも同じ',[await T(b,'#kg'),await T(b,'#pt')],['家族2ひき 13.2kg','🦴59']);
// もう一方の画面は、もどってきたら新しい数字になる
await a.evaluate(()=>document.dispatchEvent(new Event('visibilitychange',{bubbles:true})));await a.waitForTimeout(1500);eq('先の画面もそろう',await T(a,'#pt'),await T(b,'#pt'));
// リンクなし・ちがうリンク
const c=await open({url:U});eq('リンクなし',(await T(c,'#card')),'LINEにとどいた、新しいリンクから開いてね');await shot(c,'13リンクなし');const e=await open({url:U+'#f='+'a'.repeat(26)});eq('ちがうリンク',(await T(e,'#card')).slice(0,9),'リンクが古いみたい');});
let bad;

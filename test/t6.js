const {open,T,shot,eq,main,pick,next}=require('./lib.js');
main(async()=>{const as=async(p,n)=>{await p.waitForSelector('[data-who]');await p.locator('[data-who]').filter({hasText:n}).first().tap();await p.tap('[data-yes]');await p.waitForSelector('#kg:not([hidden])')};
await Promise.all([(async()=>{const p=await open();await as(p,'ゴール前');await pick(p,1);await p.tap('#tv');eq('那覇',[await T(p,'#ft'),(await T(p,'#dots'))],['那覇まで来ちゃった！ ゴール前、すごい！','犬ぞりで日本の旅（2周目）']);await shot(p,'30那覇');await p.tap('[data-go="home"]');eq('見たあと、問題へ',await T(p,'.q'),'算数の問題')})(),
(async()=>{const p=await open();await as(p,'とちゅう');await p.tap('#tv');await shot(p,'31途中');console.log(await T(p,'#ft'));await p.waitForTimeout(900);await p.reload();await p.waitForSelector('#kg:not([hidden])');await p.tap('#tv');eq('2回目は「いま」',(await T(p,'.ar b')).slice(0,3),'いま：')})(),
(async()=>{const p=await open();await as(p,'2しゅう');await p.tap('#tv');await shot(p,'32二周目');await p.tap('#pt');await shot(p,'33おみやげ')})(),
(async()=>{const p=await open();await as(p,'あかちゃん前');eq('旅ボタンはまだ',await p.locator('#tv').isHidden(),true);await pick(p,1);eq('赤ちゃん',[await T(p,'#kg'),await p.locator('#tv').isHidden()],['家族2ひき 2.0kg',false]);await shot(p,'34赤ちゃん')})(),
(async()=>{const p=await open();await as(p,'はじめて');await p.tap('[data-p="2"]');await p.waitForSelector('[data-r]');await shot(p,'35はじめて')})()])});

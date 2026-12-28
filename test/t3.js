const {open,join,begin,pick,next,T,shot,eq,rpc,main,A,U,id}=require('./lib.js');
main(async()=>{const nm='パ'+id(),a=await open();await join(a,nm,2,12.9,30);await begin(a);const b=await open();await b.waitForSelector('[data-who]');await b.locator('[data-who]',{hasText:nm}).tap();await b.tap('[data-yes]');await b.waitForSelector('[data-p]');
// 開きっぱなしの古い画面
await pick(a,1);await next(a);await pick(a,1);await next(a);await pick(a,1);eq('Aで3問当て',await T(a,'#kg'),'家族2ひき 13.2kg');
await pick(b,1);eq('古いままのBで同じ問題 → 増えも減りもしない',[await T(b,'#kg'),(await T(b,'.sub'))],['家族2ひき 13.2kg',`${nm}、当たり！（もう答えた問題）`]);await next(b);eq('Bは次のまだの問題へ',await T(b,'.q'),'社会の問題');
// 同時に押す
await next(a);await Promise.all([a.tap('[data-p="1"]'),b.tap('[data-p="1"]')]);await a.waitForSelector('[data-r]');await b.waitForSelector('[data-r]');await a.waitForTimeout(500);await next(a);await next(b);const S=(await rpc('family',{})).list.find(m=>m.name===nm);eq('同時に押しても1回分（w=289+4）',[S.w,S.bone],[293,35]);
// 電波が切れる
a.c.mode='off';await a.tap('[data-x="国語"]');await a.waitForSelector('[data-p]');await a.tap('[data-p="0"]');await a.waitForSelector('#net:not([hidden])');await shot(a,'20電波なし');const w0=(await rpc('family',{})).list.find(m=>m.name===nm).w;a.c.mode='';await a.tap('#nb');await a.waitForSelector('[data-r],[data-w]');eq('つながったら続きから',await a.locator('#net').isHidden(),true);
if(await a.locator('[data-w]').count())await a.tap('[data-w="0"]');await a.tap('[data-r="0"]');await a.waitForTimeout(200);
// 届いたのに返事だけ消える（ごほうび＝二重払いしやすい所）
await a.tap('[data-go="shop"]');const p=+(await T(a,'#pt')).slice(2);a.c.mode='lost';await a.tap('[data-g="1"]');await a.waitForSelector('#net:not([hidden])');a.c.mode='';await a.tap('#nb');await a.waitForTimeout(1500);eq('おにくは1回分だけ引く',+(await T(a,'#pt')).slice(2),p-6);
// 開いた時に電波なし
a.c.mode='sb';const c=a.c;c.mode='';await c.route(/supabase/,r=>r.abort());await a.reload();await a.waitForSelector('#net:not([hidden])');eq('開いた時に電波なし',await T(a,'#nt'),'電波がないよ。つながったら遊べるよ');
// 同じ名前
const d=await open();await join(d,nm,1,5,0);eq('同じ名前は止まる',(await T(d,'#er')).includes('もう使われている'),true);
// 新しい版
const e=await open();e.c.ver='99';const nav=e.waitForURL(/\?99/);await e.reload();await nav;eq('古い画面は新しい版へ',e.url().endsWith('?99'),true);await e.waitForSelector('#card button');await e.waitForTimeout(800);eq('くり返さない',(await e.locator('#card button').count())>0,true);});

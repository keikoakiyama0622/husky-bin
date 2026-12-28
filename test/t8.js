// 入力：前の記録より少なくはできない
const {open,T,eq,main,shot}=require('./lib.js');
main(async()=>{const go=async(p,d,k)=>{await p.selectOption('#i-d',''+d);await p.fill('#i-k',k);await p.tap('[data-chk]');await p.waitForTimeout(150);if(await p.locator('[data-begin]').count()){const w=await p.getAttribute('[data-begin]','data-begin');await p.tap('[data-go="start"]');return w}return T(p,'#er')};
const setup=async seed=>{const p=await open({seed});await p.waitForSelector('[data-go="start"],#i-n');if(!await p.locator('#i-n').count())await p.tap('[data-go="start"]');await p.fill('#i-n','下限');await p.fill('#i-b','5');return p};
const a=await setup({w:14,pe:10,ps:0,have:[]});eq('目安',await T(a,'#l-m'),'3.4〜19.9kg');eq('3.3は止まる',await go(a,1,'3.3'),'3.4kgより少なくはできないよ');eq('3.4はよい',await go(a,1,'3.4'),'14');eq('多いのはよい',await go(a,1,'5.0'),'30');eq('2ひきなら2.0から',await go(a,2,'2.0'),'180');
const b=await setup({w:289,pe:10,ps:0,have:[]});eq('犬を減らすのは止まる',await go(b,1,'19.0'),'家族2ひき 12.9kgより少なくはできないよ');
const c=await setup();eq('記録のない人も、最初から入っている',[await c.inputValue('#i-k'),await c.inputValue('#i-d')],['3.4','1']);eq('そのままでよい',await go(c,1,'3.4'),'14');eq('3.4より下は止まる',await go(c,1,'2.0'),'3.4kgより少なくはできないよ');await c.waitForTimeout(200);await shot(c,'60')});

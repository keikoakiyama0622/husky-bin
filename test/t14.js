// 庭と、同じ物の2こ目（本物の保存先・試験の家族）
const {rpc,open,T,eq,main,id}=require('./lib.js');
main(async()=>{const n='に'+id(),s=await rpc('start',{p_name:n,p_w:400,p_bone:400,p_have:[4,5]}),me={p_id:s.id},st=()=>rpc('me',me);
eq('古い画面の呼び方',(await rpc('wear',{...me,p_k:4,p_dog:0})).wear,{4:0,5:2});eq('古い画面は2こ目を買わない',(await rpc('gift',{...me,p_op:'old'+id()+'abcd',p_k:4,p_dog:1})).no,true);
const p=await open();await p.waitForSelector('[data-who]');await p.locator('[data-who]',{hasText:n}).tap();await p.tap('[data-yes]');await p.waitForSelector('#pt:not([hidden])');await p.tap('#pt');const em=k=>T(p,`[data-g="${k}"] em`),w=()=>p.waitForTimeout(1400);
eq('赤ちゃんを選んだ時',[await em(4),await em(5)],['もう1つ','はずす']);await p.tap('[data-g="4"]');await p.waitForSelector('[data-buy]');await p.tap('[data-buy]');await w();
let m=await st();eq('2こ目',[m.have,m.wear,m.bone],[[4,5,4],{4:[0,2],5:2},380]);eq('表示',await T(p,'[data-g="4"] b'),'リボン×2');
await p.tap('[data-g="4"]');await w();eq('この子だけはずす',(await st()).wear,{4:0,5:2});eq('余りがある',await em(4),'つける');await p.tap('[data-dog="1"]');await p.waitForTimeout(300);await p.tap('[data-g="4"]');await w();eq('余りをつける',(await st()).wear,{4:[0,1],5:2});
await p.tap('[data-g="5"]');await p.waitForSelector('[data-mv]');await p.tap('[data-mv]');await w();eq('うつす',(await st()).wear,{4:[0,1],5:1});
await p.tap('[data-go="yard"]');await p.waitForSelector('[data-y]');await p.tap('[data-y="5"]');await w();m=await st();eq('犬小屋',[m.yard,m.bone],[[105],230]);eq('上の絵',await p.locator('#yd svg').count(),1);eq('もう買えない',await p.locator('[data-y="5"]').isDisabled(),true);eq('足りない物',await p.locator('[data-y="8"]').isDisabled(),true);
await Promise.all([0,1].map(i=>rpc('gift',{...me,p_op:'dup'+i+id()+'abcd',p_k:100,p_dog:null,p_n:0})));m=await st();eq('同時に2回でも1こ',[m.yard,m.bone],[[105,100],180]);
await p.tap('#rkb');await p.waitForSelector('.rk');eq('ランキングの庭',await p.locator('.mc.mine .yd').count(),1);eq('はみ出し',await p.evaluate(()=>document.documentElement.scrollWidth),390)});

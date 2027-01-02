// まちがえた問題の出し直し（画面）。保存先の返事に again を足して試す
const {open,join,begin,pick,next,T,shot,eq,rpc,main,id}=require('./lib.js');const vm=require('vm'),fs=require('fs');
const c=vm.createContext({});for(const f of['art.js','stock.js'])vm.runInContext(fs.readFileSync('/home/user/husky-bin/'+f,'utf8'),c);const S=vm.runInContext('STOCK',c);
main(async()=>{const p=await open({days:1});await join(p,'出直'+id(),1,3.4,10);await begin(p);for(let i=0;i<4;i++){await pick(p,0);await next(p)}
 let ag=['x3'],so=[],full=false,sent=[];
 await p.c.route(/hk_(me|answer)$/,async r=>{if(r.request().method()==='OPTIONS')return r.fallback();const b=JSON.parse(r.request().postData());const q=b.p_q;const o=await rpc(r.request().url().split('hk_')[1],b);
  if(q){sent.push(q);if(ag.includes(q)&&b.p_ok){ag=[];o.new=true;o.gain=1;o.step=5;o.pick=b.p_pick}}
  o.again=ag;o.soon=so;if(full)for(let i=0;i<S.length;i++)o.ans['x'+i]??=1;r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)})});
 full=true;await p.reload();await p.waitForSelector('[data-x]');
 eq('終わりの画面',(await T(p,'#card')).match(/あと\d+問.*?）/)[0],'あと0問＋もう1回チャレンジ1問）');
 await p.tap('[data-x]');await p.waitForSelector('[data-p]');eq('見出し',await T(p,'#dots'),'もう1回チャレンジ！');eq('問題',(await T(p,'.q')).trim(),S[3].q);eq('前にまちがえた',(await T(p,'.sub')).includes('前に、まちがえた問題'),true);await shot(p,'again1');
 await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange',{bubbles:true})));await p.waitForTimeout(1500);eq('もどってきても、同じ問題',await T(p,'#dots'),'もう1回チャレンジ！');
 await pick(p,S[3].a);eq('ほめる',await T(p,'#ft'),'前はまちがえたのに、できた！ すごい！');eq('当たり',(await T(p,'.sub')).includes('当たり'),true);await shot(p,'again2');
 eq('横はみ出し',await p.evaluate(()=>document.documentElement.scrollWidth),390);await next(p);await p.waitForTimeout(500);eq('当てたら、もう出ない',await p.locator('[data-x]').count(),0);
 // 新しい問題がある時：3回に1回くらい
 full=false;ag=['x3'];await p.reload();await p.waitForSelector('[data-x]');const C=await p.evaluate(()=>{let i=0;const R=[.1,.9,.9];Math.random=()=>R[i++%3];return 1});
 await p.tap('[data-x]');await p.waitForSelector('[data-p]');eq('まぜて出る',['もう1回チャレンジ！','おかわり'].includes(await T(p,'#dots')),true);
 // 3日たたないまちがい：新しい問題がある間は出ず、0になったら出る
 ag=[];so=['x3'];full=false;await p.reload();await p.waitForSelector('[data-x]');eq('新しい問題がある間は、出ない',(await T(p,'#card')).includes('もう1回チャレンジ'),false);
 full=true;await p.reload();await p.waitForSelector('[data-x]');eq('0になったら、出る',(await T(p,'#card')).match(/あと\d+問.*?）/)[0],'あと0問＋もう1回チャレンジ1問）');await p.tap('[data-x]');await p.waitForSelector('[data-p]');eq('問題',(await T(p,'.q')).trim(),S[3].q);
});

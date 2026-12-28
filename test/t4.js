// 保存先だけの試験：不正な値、赤ちゃん、旅、ごほうび
const {rpc,eq,main,id,open,T,shot,A}=require('./lib.js');
main(async()=>{const n=id(),s=await rpc('start',{p_name:n,p_w:178,p_bone:5,p_have:[]}),me={p_id:s.id},an=(q,ok,set=null)=>rpc('answer',{...me,p_q:q,p_pick:1,p_ok:ok,p_set:set});
eq('1匹のとき旅は進まない',(({w,km})=>[w,km])(await an('x1',true)),[179,0]);eq('180で赤ちゃん',(({w,km})=>[w,km])(await an('x2',true)),[180,0]);eq('そのあと20km',(await an('d1-0',true,['d1-0','d1-1'])).km,20);
const r=await an('x3',true);eq('おかわり3問め',[r.n,r.gain],[3,1]);const f=await an('x4',true);eq('4問めは数えない',[f.full,f.w],[true,r.w]);eq('同じ問題',(({new:a,gain,w})=>[a,gain,w])(await an('x3',true)),[false,0,r.w]);
const z=await an('d1-1',false,['d1-0','d1-1']);eq('やりきり+1、れんぞく1日',[z.bonus,z.sk,z.gain],[1,1,0]);eq('足りない',(await rpc('gift',{...me,p_op:'abcdefgh1'+n,p_k:7})).no,true);eq('持っていない物は着けられない',(await rpc('wear',{...me,p_face:false,p_k:11})).no,true);
for(const[l,b]of Object.entries({'変な番号':{p_q:'z1',p_pick:1,p_ok:true,p_set:null},'変な答え':{p_q:'x9',p_pick:7,p_ok:true,p_set:null}}))eq(l,(await rpc('answer',{...me,...b})).error,'input');
eq('体重の上限',(await rpc('start',{p_name:id(),p_w:5000,p_bone:1,p_have:[]})).error,'input');eq('ほかの人のid',(await rpc('me',{p_token:'x',p_id:s.id})).error,'family');
// 旅：進んだ人の画面（kmは別に用意）
});

// ハスキー便の動き。記録の正本は保存先（db/schema.sql）だけ。スマホに残すのは「だれか」（husky-me）だけ
// 足し算は保存先でする。ここは、保存できてから結果を出す
(()=>{
const $=i=>document.getElementById(i),card=$('card'),dots=$('dots');
const API='https://naxlzhrrdqqwtyciwxpm.supabase.co/rest/v1/rpc/hk_',KEY='sb_publishable_GRzSqf_fRmXExbKM3XQfZQ_Cwz08VkS'; // 公開してよい鍵。家族のリンクがないと読み書きできない
const GOAL=TB.at(-1)[1];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),sleep=t=>new Promise(r=>setTimeout(r,t));

// ----- だれか -----
let me={};try{me=JSON.parse(localStorage.getItem('husky-me'))||{}}catch{}
const remember=()=>{try{localStorage.setItem('husky-me',JSON.stringify(me))}catch{}};
{const m=/[#?&]f=([a-z0-9]{20,})/.exec(location.search+location.hash);if(m){if(m[1]!==me.t)me={t:m[1]};remember();history.replaceState(null,'',location.pathname)}}

// おためし：#king=番号 で開くと、その王様と1回だけ戦える。保存先には何も送らず、何も残さない
const TRY=/^#king=(\d+)$/.exec(location.hash)?.[1],tryit=(f,b)=>{if(f!=='answer')return null;const n=!(b.p_q in S.ans),g=+(n&&b.p_ok);return{...S,w:S.w+g,bone:S.bone+g,ans:{...S.ans,[b.p_q]:b.p_pick},new:n,gain:g,step:0,pick:b.p_pick}};
// ----- 保存先とのやりとり -----
const once=async(f,b)=>{if(TRY)return tryit(f,b);const c=new AbortController,t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(API+f,{method:'POST',headers:{apikey:KEY,'content-type':'application/json'},body:JSON.stringify({p_token:me.t,...b}),signal:c.signal});if(!r.ok)throw Error(r.status);const x=await r.text();return x?JSON.parse(x):null}finally{clearTimeout(t)}};
// 保存できるまで先へ進まない。何度送っても1回だけ数える作りなので、そのまま送り直してよい
const call=async(f,b={},saving=true)=>{for(;;){try{const r=await once(f,b);if(!$('net').hidden){$('net').hidden=true;top()}return r}catch{$('nt').textContent=saving?'まだ保存できていないよ。電波がつながったら、もう一度押してね':'電波がないよ。つながったら遊べるよ';$('net').hidden=false;$('who').textContent='';await new Promise(ok=>{$('nb').onclick=()=>{$('nb').disabled=true;ok()};addEventListener('online',ok,{once:true})});await sleep(400);$('nb').disabled=false}}};
const mine=(f,b)=>call(f,{p_id:me.id,...b});

// ----- 今の状態 -----
let S=null,view='',cur=null,fin=null,busy=false,form='',tid=0,plan=null,people=[],pick=null;
const fam=w=>w/180|0,kg=w=>(2+w%180/10).toFixed(1),size=w=>(fam(w)?`家族${fam(w)+1}ひき `:'')+kg(w)+'kg',step=()=>fam(S.w)?9+fam(S.w):5;
const wat=km=>WD.findLastIndex(t=>GOAL+t[1]<=km),nat=i=>WD.slice(0,i+1).filter(t=>t[4]).length; // 世界の旅：いまの場所の番号、まわった国の数
const towns=km=>km>=GOAL?TB.length-1:TB.findLastIndex(t=>t[1]<=km),gifts=m=>[...m.have,...GH.map((g,k)=>k).filter(k=>GH[k].t!=null&&m.km>0&&towns(m.km)>=GH[k].t)],dogs=m=>fam(m.w)+1,at=(m,k)=>[].concat(m.wear?.[k]??[]),num=(m,k)=>gifts(m).filter(x=>x===k).length,on=(m,d)=>Object.keys(m.wear||{}).filter(k=>at(m,k).includes(d)).map(Number).filter(k=>GH[k]).sort((a,b)=>'nhf'.indexOf(GH[a].s)-'nhf'.indexOf(GH[b].s)),
 // 犬 d の絵（0がいちばん上の親、いちばん後ろが赤ちゃん）。見せる親＝物をつけている親
 pupOf=(m,d,e)=>pup(d<fam(m.w)?179:m.w%180,e,on(m,d)),oya=m=>{const f=fam(m.w);if(m===S&&pick!=null&&pick<f)return pick;for(let d=f-1;d>=0;d--)if(on(m,d).length)return d;return 0},star=m=>{const f=fam(m.w);return!f||on(m,f).length||!on(m,oya(m)).length?f:oya(m)};
const setIds=i=>DAILY[i].map((_,j)=>`d${i+1}-${j}`),left=i=>setIds(i).filter(q=>!(q in S.ans)),nextSet=()=>{for(let i=DAILY.length-1;i>=0;i--)if(left(i).length)return i;return-1};
const KX=/^x9(\d\d)(\d\d)$/; // 王様の問題の番号
const quiz=q=>{const z=KX.exec(q);if(z)return KQ[+z[1]]?.[+z[2]];const m=/^d(\d+)-(\d+)$/.exec(q);return m?DAILY[m[1]-1]?.[m[2]]:STOCK[q.slice(1)]};

// ----- はっちゃん -----
const say=t=>{$('ft').textContent=t.replaceAll('にぃに',S?S.name:'にぃに')};
const top=()=>{const w=S?S.w:0;$('kg').hidden=$('pt').hidden=$('rkb').hidden=!S;$('tv').hidden=!S;$('chg').hidden=!S||!!TRY;$('who').textContent=S?TRY?'おためし中（記録は残らないよ）':`${S.name}の記録：保存ずみ ✓`:'';if(S){$('kg').textContent=size(w);$('pt').textContent='🦴'+S.bone;$('pt').setAttribute('aria-label',`ほねポイント ${S.bone}。ごほうびを見る`)}
 const Y=S?.yard||[];if($('yd').dataset.k!==Y.join()){$('yd').dataset.k=Y.join();$('yd').innerHTML=Y.slice(-6).map(k=>YD[k-100]?ydPic(k-100):'').join('')}};
const dog=e=>{top();const w=S?S.w:0,M=S||{w:0},f=fam(w),k=[e,w,JSON.stringify(M.wear||0),oya(M)].join();if(k===form)return;form=k;$('me').innerHTML=f>1?crowd(M,e):f?`<div class="oya">${pupOf(M,0,e===2?0:e)}</div><div class="ko">${pupOf(M,1,e)}</div>`:pupOf(M,0,e)};
// 3びきからは、家族写真のようにならべる（後ろの列から順に。いちばん前の真ん中が赤ちゃん）。全員が入る、いちばん大きい大きさにする
const crowd=(m,e)=>{const n=dogs(m),H=.4,W=.6;let b={s:0};for(let c=1;c<=n;c++){const R=Math.ceil(n/c),s=Math.min(1.16/(1+(c-1+(R>1&&n%c===0?.5:0))*W),1/(1+(R-1)*H),.8);if(s>b.s)b={s,c,R}}
 const rows=[];let d=0;for(let i=0;i<b.R;i++){const k=Math.min(b.c,n-d-(b.R-1-i?1:0));rows.push(Array.from({length:k},()=>d++))}const L=rows.at(-1);if(L.length>2)L.splice(L.length>>1,0,L.pop());
 return rows.map((A,i)=>A.map((q,j)=>{const x=(j-(A.length-1)/2+(i%2&&A.length===b.c&&b.R>1?.5:0)-(n%b.c===0&&b.R>1?.25:0))*W*b.s+.5-b.s/2;return`<div class="cr" style="width:${(b.s*100).toFixed(1)}%;left:${(x*100).toFixed(1)}%;bottom:${((b.R-1-i)*H*b.s*100).toFixed(1)}%">${pupOf(m,q,e===2&&q<n-1?0:e)}</div>`}).join('')).join('')};
const hop=()=>{const a=$('a');a.classList.remove('hop');void a.offsetWidth;a.classList.add('hop')};
const show=(title,html)=>{dots.innerHTML=title?`<b>${title}</b>`:'';card.innerHTML=html};
const go=(v,...a)=>{clearTimeout(tid);view=v;document.body.className=cur?.kg!=null&&(v==='ask'||v==='ans')?'bt b'+'国算理社'.indexOf(KG[cur.kg][2][0]):'';V[v](...a);hop();scrollTo(0,0)};
const back='<button class="b go wide" data-go="home">問題にもどる</button>';
const face=m=>`<div class="mc${m.id===me.id?' mine':''}"><i>${pupOf(m,star(m),1)}</i><div><b>${m.top||''}${esc(m.name)}</b><p>${size(m.w)}</p><p>🦴${m.bone}　${m.km>=GOAL?`🌏${WD[wat(m.km)][0]}（${nat(wat(m.km))}か国）`:''}<span class="nb">🛷${m.km}km</span></p><p>${gifts(m).length?'持ちもの：'+[...new Set(gifts(m))].map(k=>GH[k].n+(num(m,k)>1?'×'+num(m,k):'')).join('・'):'持ちものは、まだないよ'}</p></div>${m.kings?.length?`<div class="md"><b>倒した王様 ${m.kings.length}人</b>${m.kings.filter(i=>KG[i]).map(medal).join('')}</div>`:''}${m.yard?.length?yard(m):fam(m.w)?all(m)+'</div>':''}</div>`;
// 庭の絵に、家族全員をのせる
const yard=m=>`<div class="yd">${ydMap(m.yard||[])}${all(m)}</div></div>`;
const nm=d=>{const n=dogs(S);return n<2?'はっちゃん':d===n-1?'赤ちゃん':d?`${d+1}番目`:'いちばん上'};
const pic=k=>GH[k].d?`<svg viewBox="-95 ${GH[k].s==='n'?-50:-138} 190 215" aria-hidden="true">${GH[k].s==='f'?'':'<path d="M0 -72C54 -72 82 -40 84 0 84 44 50 70 0 70 -50 70 -84 44 -84 0 -82 -40 -54 -72 0 -72Z" fill="#d5dee9"/>'}${GH[k].d}</svg>`:`<span>${GH[k].i}</span>`;

// 追い風：学校のある日の昼に、遊べなかった人が2倍になる（計算は保存先の hk.settle）
const wind=()=>S.tw?`<p class="wd">🌬️ ${S.from?esc(S.from)+'から、':''}追い風！ あと${S.tw}回、当たると2倍</p>`:'';
const sent=()=>S.sent?`<p class="wd">🌬️ 昼に遊べなかった人に、追い風を${S.sent}おくったよ！</p>`:S.noon?'<p class="wd">🌬️ 昼にいちばん当てた人の分が、4時に、遊べなかった人への追い風になるよ</p>':'';

const V={
// ----- 名前を選ぶ -----
stop(t){S=null;dog(0);say('はっちゃん、まってるね！');show('',`<p class="grow">${t}</p>`)},
who(){S=null;dog(1);say('だれが、あそんでくれるの？');show('',`<p class="grow">あなたは、だれ？</p><div class="wh">${people.map((m,i)=>`<button class="b" data-who="${i}">${esc(m.name)}<small>${size(m.w)}</small></button>`).join('')}</div><button class="b go wide" data-go="start">はじめての人</button>`)},
sure(i){const m=people[i];say(`${m.name}なの？`);show('',`<p class="grow">この人でいい？</p>${face(m)}<button class="b go wide" data-yes="${i}">はい、${esc(m.name)}です</button><button class="lk" data-go="who">ちがう人をえらぶ</button>`)},
// ----- はじめての1回だけ、自分で入れる -----
start(){dog(1);say('はっちゃんのこと、教えて！');let o=null;try{o=JSON.parse(localStorage.getItem('bin-3'))}catch{}
 const p=plan||(o?.w!=null?{old:1,min:o.w,dogs:fam(o.w)+1,kg:kg(o.w),bone:Math.max(0,(o.pe||0)-(o.ps||0)),have:(o.have||[]).filter(k=>k>3&&k<8)}:{min:14,dogs:1,kg:'3.4',bone:10,have:[]});plan=p;
 show('最初の1回だけ',`${p.old?'<p class="hint">このスマホに残っていた数字を入れてあるよ。<b>ちがっていたら、直してね</b></p>':'<p class="hint">はじめての人は、このままで大丈夫。<b>前に遊んだ人は、自分の数字に直してね</b></p>'}
 <label class="fl"><span>ニックネーム<small>本名は書かないでね</small></span><input id="i-n" maxlength="10" autocomplete="off" value="${esc(p.name||'')}" placeholder="例：にぃに"></label>
 <label class="fl"><span>犬の数</span><select id="i-d">${[1,2,3,4,5,6,7,8,9].map(n=>`<option value="${n}"${n==p.dogs?' selected':''}>${n}ひき</option>`).join('')}</select></label>
 <label class="fl"><span><span id="l-k"></span><small id="l-m"></small></span><input id="i-k" inputmode="decimal" autocomplete="off" value="${esc(p.kg)}" placeholder="例：12.9"></label>
 <label class="fl"><span>🦴の数</span><input id="i-b" inputmode="numeric" autocomplete="off" value="${esc(p.bone)}" placeholder="例：30"></label>
 <p class="ask">持っているものを、ぜんぶ押してね</p><div class="gd">${[4,5,6,7].map(k=>`<button class="b${p.have.includes(k)?' on':''}" data-item="${k}" aria-pressed="${p.have.includes(k)}">${pic(k)}<b>${GH[k].n}</b></button>`).join('')}</div>
 <p class="er" id="er" role="alert"></p><button class="b go wide" data-chk="1">つぎへ</button>${people.length?'<button class="lk" data-go="who">もどる</button>':''}`);
 const l=()=>{$('l-k').textContent=$('i-d').value>1?'赤ちゃんの体重':'体重';$('l-m').textContent=(p.min&&fam(p.min)==$('i-d').value-1?kg(p.min):'2.0')+'〜19.9kg'};l();$('i-d').onchange=l},
check(){say('これで合ってる？');const w=(plan.dogs-1)*180+plan.g;show('最初の1回だけ',`<p class="grow">これで始めていい？</p>${face({name:plan.name,w,bone:plan.bone,km:0,have:plan.have,wear:Object.fromEntries([plan.have.filter(k=>k!==5).sort().at(-1),plan.have.find(k=>k===5)].filter(k=>k).map(k=>[k,plan.dogs-1]))})}<p class="er" id="er" role="alert"></p><button class="b go wide" data-begin="${w}">これで始める</button><button class="lk" data-go="start">直す</button>`)},
// ----- 問題 -----
home(){const i=nextSet();if(i<0||lock()>=0)return go('end');cur={q:left(i)[0],set:i};go('ask')},
ask(){const x=quiz(cur.q),i=cur.set;dog(0);say(cur.kg!=null?['む、むずかしい…！ にぃに、おねがい！','これ、はっちゃんには、むり〜！','にぃに、よーく考えて！'][(cur.q.at(-1))%3]:x.h[1]);dots.innerHTML=i==null?`<b>${cur.kg!=null?(cur.re?'👑 王様の難問　もう1回':`👑 王様の難問　第${kof(cur.q).n+1}問`):cur.re?'もう1回チャレンジ！':'おかわり'}</b>`:setIds(i).map(q=>`<i class="${q in S.ans?'x':''}"></i>`).join('');
 card.innerHTML=`${cur.kg!=null?(k=>kbox(cur.kg,k.w>1?1:0,!cur.re&&!kof(cur.q).n&&KX.exec(cur.q)[2]>4?'また来たな。今度は、ちがう問題だぞ！':k.w>1?'ま、まずい…。あと1問だと？':k.l>1?'ふっふっふ。あと1問で、わしの勝ちだ！':k.w?'やるな！ だが、次はどうだ？':'わしの問題が、とけるかな？'))({w:kwin(cur.kg),l:cur.re?0:kof(cur.q).l}):''}${wind()}<p class="sub">${x.k}${cur.re?'（前に、まちがえた問題）':''}</p><p class="q">${x.q}</p><div class="pic">${x.f(false)}</div><p class="ask">${cur.kg!=null?{国語:'大人もまちがえる言葉！ よく考えて',社会:'時間はたっぷり。よく考えて！'}[x.k]||'時間はたっぷり。紙に書いて考えよう！':'はっちゃんは合ってる？ 教えてあげて'}</p><div class="three">${x.c.map((c,j)=>`<button class="b${j===x.h[0]&&cur.kg==null?' his':''}" data-p="${j}">${c}</button>`).join('')}</div>${cur.kg!=null&&!TRY?'<button class="lk" data-go="kings">ちょっと休む（続きからできるよ）</button>':''}`},
// 答えのあと。r＝保存先の返事。聞き返し(d)がある問題は、理由をえらんでから説明を出す
ans(){const x=quiz(cur.q),{r,why}=cur,p=r.pick,w=x.h[0],ok=p===x.a,wait=x.d&&why==null,kg=cur.kg,k=kg!=null?{w:kwin(kg),l:kof(cur.q).l}:{},won=ok&&k.w===3&&r.new,lost=!ok&&!cur.re&&k.l===3;
 dog(kg!=null?(ok?1:2):wait?0:x.d?(why===x.d[2]?1:2):ok||w===x.a?1:2);
 say(won?'勝ったー！ にぃに、つよい！':kg!=null?(ok?'やったー！ にぃに、すごい！':'うわあ、王様つよい…！'):wait?x.d[0]:x.d?x.d[why===x.d[2]?3:4]:ok&&cur.re?'前はまちがえたのに、できた！ すごい！':ok?(w===x.a?'やったー！ にぃにと当たり！':'そっか！ にぃに、ありがとう！'):w===x.a?'えへへ、はっちゃんが当たり！':p===w?'えーっ、いっしょにまちがえた！':'わあ、どっちもちがった！');
 if(cur.set!=null)dots.innerHTML=setIds(cur.set).map(q=>`<i class="${q in S.ans?'x':''}"></i>`).join('');
 card.innerHTML=`${kg!=null?kbox(kg,won?2:k.w>1&&!lost?1:0,won?'まいった！ 王様メダルは、きみのものだ！':ok?'うっ！ この難問を、とくとは…！':lost?`わしの勝ちだ！${k.w?` でも、あと${3-k.w}問だな…。`:''}また来なさい！`:'はっはっは！ 王様は強いのだ！',ok)+(won?yay(kg,r):''):''}<p class="sub">${ok?esc(S.name)+'、当たり！'+(r.gain?`${r.gain>1?' 🌬️2倍！':''} +${r.gain}00g 🦴+${r.gain}${r.step?` 🛷+${r.step}km`:''}`:''):'おしい！'}${r.new?'':'（もう答えた問題）'}</p><p class="q">${x.q}</p><div class="pic">${x.f(true)}</div><h2>${x.t}</h2>`+(wait?`<p class="ask">はっちゃんに教えてあげて</p><div class="why">${x.d[1].map((c,j)=>`<button class="b" data-w="${j}">${c}</button>`).join('')}</div>`:`<p class="e">${x.e}</p>${x.n?`<p class="n">${x.n}</p>`:''}<div class="two"><button class="b go" data-r="1">へぇ！</button><button class="b" data-r="0">知ってた</button></div>`)},
// ----- 終わりの画面 -----
end(){const lk=lock()>=0,i=lk?-1:nextSet(),d=fin??(DAILY.length&&!left(DAILY.length-1).length?DAILY.length-1:null),n=rest().length,R=redo().length,Q=d==null?[]:setIds(d),hit=Q.filter(q=>S.ans[q]===quiz(q).a),t=hit.filter(q=>quiz(q).h[0]!==quiz(q).a).length,w=S.w,new_=S.km>S.seen;
 dog(1);say(lk?'王様が、とおせんぼ！ にぃに、やっつけて！':cur?.okawari?(n+R>0?'おかわり、おいしかった！ もう1つ？':'ぜんぶ食べちゃった！ はっちゃん、びっくり！'):!DAILY.length?'毎日の問題は、朝にとどくよ！':['はっちゃん、今日はもう疲れた。勉強やだ！','もう頭パンパン。はっちゃん、おやつがいい！','こんなにやったよ？ はっちゃん、もうねる！','勉強やだー。にぃに、雪であそぼう！','はっちゃん、えらい？ もう今日はおしまい！'][(d??0)%5]);
 dots.innerHTML=Q.map(()=>'<i class="x"></i>').join('');
 card.innerHTML=`${wind()}${sent()}<p class="grow">${Q.length?`${Q.length}問中${hit.length}問 当たり！<br>${t?`${esc(S.name)}が${t}つ教えてくれた！<br>`:''}`:''}${fam(w)?(w%180<4?'赤ちゃんがうまれたよ！<br>':'')+'赤ちゃん':'はっちゃん'}は、いま${kg(w)}kg</p>${S.done&&!cur?.okawari&&Q.length?`<p class="ask">${S.sk}日れんぞく！ ボーナス🦴+${Math.min(S.sk,5)}</p>`:''}
 ${i>=0?`<button class="b go wide" data-go="home">まだの${left(i).length}問をやる</button>`:Q.length&&!lk?'<p class="ask">今日の分は、おしまい。また明日！</p>':''}
 ${kbtn()}${lk?'<p class="ask">王様に勝つと、つぎの問題が出るよ！</p>':n+R>0?`<button class="b go wide" data-x="1">おかわりする！</button><p class="n mid">科目は、出てからのお楽しみ（あと${n}問${R?`＋もう1回チャレンジ${R}問`:''}）</p>`:'<p class="ask">おかわりは、ぜんぶといたよ！ すごい！<br>新しい問題は、朝にとどくよ</p>'}
 <button class="b wide gb" data-go="shop">🦴${S.bone} はっちゃんに、ごほうび</button><button class="b wide tb" data-go="trip">🛷 ${new_&&news().length?(N=>(N.length>3?'…':'')+N.slice(-3).map(e=>(e[0]?WD:TB)[e[1]][0]).join('・'))(news())+'に着いた！ 見る':new_&&rests().length?snack(rests().at(-1))[0]+' おやつを見つけた！ 見る':S.km>=GOAL?`世界の旅${nextHit()?`（${nextRest()?'おやつ':WD[wat(S.km)+1][0]}まで、当たり${tu(nextHit())}）`:'（196か国）'}`:'旅の地図（'+S.km+'km）'}</button>${fam(w)?'':`<p class="n mid">あと${180-w}回当たると、赤ちゃんがうまれるよ</p>`}<button class="b wide tb" data-go="rank">🏆 家族ランキング</button>
 ${Q.map(q=>quiz(q)).map(c=>`<div class="mini">${c.f(true)}<p><b>${c.t}</b></p></div>`).join('')}`},
// ----- ごほうび -----
shop(t){pick=Math.min(pick??dogs(S)-1,dogs(S)-1);dog(1);say(t||(S.bone<3?'もっと当てて、ほねをためよう！':'わーい、なにくれるの？'));const H=gifts(S),n=dogs(S);const b=k=>{const g=GH[k],h=H.includes(k),no=!h&&S.bone<g.p,c=num(S,k),W=at(S,k);return`<button class="b" data-g="${k}"${no?' disabled':''}>${pic(k)}<b>${g.n}${c>1?'×'+c:''}</b><em>${h?W.includes(pick)?'はずす':W.length<c?'つける':more(k)?'もう1つ':'うつす':no?`あと🦴${g.p-S.bone}`:'🦴'+g.p}</em></button>`},L=f=>GH.map((_,k)=>k).filter(k=>!GH[k].s===f&&(GH[k].t==null||H.includes(k))).sort((x,y)=>f?0:(GH[x].p||999)-(GH[y].p||999)).map(b).join('');
 show('ごほうび',`<p class="grow">ほねポイント 🦴${S.bone}</p><button class="b wide tb" data-go="yard">🏡 はっちゃんの庭${S.yard?.length?`（${S.yard.length}／${YD.length}）`:'をつくる'}</button><p class="ask">あげる・あそぶ</p><div class="gd">${L(true)}</div><p class="ask">${n>1?'だれにつける？ 犬をえらんで、物を押してね':'身につける（ずっと使える）'}</p>${n>1?`<div class="gd dg">${Array.from({length:n},(_,d)=>`<button class="b${d===pick?' on':''}" data-dog="${d}" aria-pressed="${d===pick}">${pupOf(S,d,1)}<b>${nm(d)}</b></button>`).join('')}</div>`:''}<div class="gd">${L(false)}</div><p class="n">1ぴきに、頭・顔・首で1つずつ、いっしょにつけられるよ${n>1?'。同じ物を、ほかの子にも買えるよ':''}</p><p class="n">当たり1つで🦴1。毎日つづけると、ボーナスがふえるよ（最大🦴5）</p>${back}`)},
// ほかの子がつけている物をえらんだ時
two(k){const g=GH[k],W=at(S,k);dog(1);say('おそろいにする？');show('ごほうび',`<div class="tw">${pic(k)}${pupOf(S,pick,1)}</div><p class="grow">${g.n}を、${nm(pick)}に</p>${more(k)?`<button class="b go wide" data-buy="${k}">もう1つ買う（🦴${g.p}）</button>`:''}${W.map(d=>`<button class="b wide" data-mv="${k},${d}">${nm(d)}からうつす</button>`).join('')}<button class="lk" data-go="shop">やめる</button>`)},
yard(t){const Y=S.yard||[];dog(1);say(typeof t==='string'?t:Y.length?'はっちゃんの庭だよ！':'庭に、なにをおく？');
 show('はっちゃんの庭',`${yard(S)}<p class="grow">ほねポイント 🦴${S.bone}</p><div class="gd g3">${YD.map((g,i)=>{const h=Y.includes(100+i),no=!h&&S.bone<g.p;return`<button class="b${h?' on':''}" data-y="${i}"${h||no?' disabled':''}>${ydPic(i)}<b>${g.n}</b><em>${h?'ある！':no?`あと🦴${g.p-S.bone}`:'🦴'+g.p}</em></button>`}).join('')}</div><p class="n">買った物は、ずっと庭にあるよ。新しい6つは、上の絵にも出るよ。家族ランキングで、みんなの庭も見られるよ</p><button class="b wide" data-go="shop">ごほうびにもどる</button>${back}`)},
// ----- 旅。まず日本（札幌→那覇）、着いた人から世界へ -----
trip(){V[S.seen<GOAL?'japan':'world']()},
japan(){const N=news().filter(e=>!e[0]),km=Math.min(S.km,GOAL),fine=km===GOAL,i=Math.min(towns(km),TB.length-2),n=TB[i+1],t=fine?n:TB[i],r=fine?0:(km-t[1])/(n[1]-t[1]),x=t[2]+(n[2]-t[2])*r,y=t[3]+(n[3]-t[3])*r,P=A=>'M'+A.map(p=>p.join(' ')).join('L'),W=TB.map(b=>[b[2],b[3]]),last=N.at(-1);
 const pf=t=>{const p=PREF[t[6]];return p.startsWith(t[0])||t[0]==='札幌'||t[0]==='函館'?'':`（${p}）`},got=new Set(TB.slice(0,i+1+fine).map(b=>b[6]));
 // 名札：いまの街と次の街が重ならないように、北にいるほうを上、南にいるほうを下に出す
 const nm=(b,px,py,up,c)=>{const w=b[0].length*16+10,X=Math.max(4,Math.min(334-w,px-w/2)),Y=up?py-39:py+16;return`<rect x="${X}" y="${Y}" width="${w}" height="23" rx="7" fill="#fff" stroke="${c}" stroke-width="2.5"/>`+T(X+w/2,Y+17,b[0],15,c)},up=y<=n[3];
 dog(1);say(fine?'那覇まで来ちゃった！ にぃに、すごい！':last?(TB[last[1]][5]!=null?`${INU[TB[last[1]][5]][0]}に会えたよ！ なかよし！`:`${TB[last[1]][0]}に着いた！ わーい！`):`つぎは${n[0]}！ はやく行こう！`);
 const box=(k,h,b)=>`<div class="ar">${TB[k][5]!=null?`<i>${inu(TB[k][5])}</i>`:''}<p><b>${h}</b>${b&&TB[k][5]!=null?`<br>${INU[TB[k][5]][0]}と友だちになった！`:''}<br>${TB[k][4]}</p></div>`;
 show('犬ぞりで日本の旅',`${team()}${N.length?N.slice(-3).map(e=>box(e[1],TB[e[1]][0]+pf(TB[e[1]])+'に着いた！',1)).join(''):box(fine?i+1:i,'いま：'+t[0]+pf(t)+(r>0?'の先':''),!i)}
 ${fine?'<p class="grow">日本の旅、達成！<br>47都道府県を、ぜんぶまわったよ！</p><button class="b go wide" data-go="trip">🌏 世界の旅へ</button>':`<p class="grow">次の${n[0]}${pf(n)}まで、あと${n[1]-km}km（当たり${need(n[1]-km)}つ）</p>`}
 <svg class="map" viewBox="0 0 338 376" role="img" aria-label="日本地図。いま${t[0]}"><rect width="338" height="376" rx="16" fill="#bfe3f8"/><rect x="238" y="250" width="92" height="88" rx="10" fill="none" stroke="#5b6f88" stroke-width="2" stroke-dasharray="5 4"/>${JP.map((d,k)=>`<path d="${d}" fill="${got.has(k)?'#ffd21f':'#fff'}" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>`).join('')}<path d="${P([...W.slice(0,i+1),[x,y]])}" fill="none" stroke="#e5321f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${TB.map((b,k)=>k===i+1&&!fine?dot(b[2],b[3],5,'#4aa3e8',2.5):k<=i?dot(b[2],b[3],2,K,0):'').join('')}${fine?'':nm(n,n[2],n[3]+(up?-6:6),!up,K)}${nm(t,x,y,up,RD)}<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#e5321f" stroke-width="3"/><text x="${x}" y="${y+6}" font-size="16" text-anchor="middle">🛷</text>${T(16,34,`${km}km`,24,K,'start')}${T(16,56,`ゴールまで ${GOAL-km}km`,14,K,'start')}${T(16,82,`${got.size}／47`,20,RD,'start')}${T(16,100,'都道府県',14,RD,'start')}</svg>
 <p class="ask">友だちになった日本犬</p><div class="fr">${INU.map((d,k)=>{const at=TB.findIndex(b=>b[5]===k),ok=fine||at<=i;return`<div class="${ok?'':'no'}">${ok?inu(k):'<span>？</span>'}<b>${ok?d[0]:TB[at][0]+'で'}</b></div>`}).join('')}</div><p class="n">日本犬は、この6種類。どれも国の天然記念物なんだ。</p>${speed()}${back}`);
 sawTo(km)},
// 世界の旅。上の地図＝いまのまわり、下の地図＝世界ぜんぶ
world(){const N=news().filter(e=>e[0]).map(e=>e[1]),km=S.km-GOAL,i=wat(S.km),t=WD[i],n=WD[i+1],c=nat(i),r=n?(km-t[1])/(n[1]-t[1]):0,near=(a,b)=>a-b>1800?a-3600:a-b<-1800?a+3600:a; // 地図の左右のはしはつながっている
 const nx=n?near(n[2],t[2]):t[2],ny=n?n[3]:t[3],x=t[2]+(nx-t[2])*r,y=t[3]+(ny-t[3])*r,cx=(x+nx)/2,cy=(y+ny)/2,z=Math.max(.16,Math.min(1.1,210/Math.max(Math.abs(nx-x),1),120/Math.max(Math.abs(ny-y),1),.62*(1+Math.hypot(nx-x,ny-y)/900))),X=a=>169+(near(a,cx)-cx)*z,Y=a=>128+(a-cy)*z;
 const got=new Set(WD.slice(0,i+1).map(b=>b[4]).filter(Boolean)),F=WD.slice(0,i+1).filter(b=>b[7]!=null).reverse(),nf=WD.findIndex((b,k)=>k>i&&b[7]!=null),last=N.at(-1),Z=rests(),nr=nextRest();
 let px=WD[0][2],line='M'+px+' '+WD[0][3];for(const b of WD.slice(1,i+1)){px=near(b[2],px);line+=`L${px} ${b[3]}`}{const e=near(x,px);line+=`L${e.toFixed(0)} ${y.toFixed(0)}`}
 const flag=b=>`<img class="flg" src="flags/${b[4]}.svg" alt="${b[0]}の国旗" loading="lazy">`,w3=f=>[-7200,-3600,0,3600,7200].map(f).join('');
 const box=(k,h,neu)=>{const b=WD[k];return`<div class="ar">${b[7]!=null?`<i>${anm(b[7])}</i>`:b[4]?`<i class="fi">${flag(b)}</i>`:''}<p><b>${h}</b>${b[4]?`<br>${b[7]!=null?flag(b)+' ':''}首都：${b[5]}`:''}${b[7]!=null&&neu?`<br><b class="red">${ANN[b[7]]}と友だちになった！</b>`:''}<br>${k?b[6]:'さあ、世界へ出発！ 196の国をぜんぶまわって、札幌に帰ろう。'}</p></div>`};
 const nm=(b,px,py,up,c)=>{const w=b[0].length*16+12,X0=Math.max(4,Math.min(334-w,px-w/2)),Y0=up?py-41:py+17;return`<rect x="${X0}" y="${Y0}" width="${w}" height="24" rx="7" fill="#fff" stroke="${c}" stroke-width="2.5"/>`+T(X0+w/2,Y0+17.5,b[0],15,c)},up=y<=ny;
 dog(1);say(!n?'世界1周、やったー！ にぃに、すごすぎる！':last?(WD[last][7]!=null?`${ANN[WD[last][7]]}だ！ なかよし！`:`${WD[last][0]}に着いた！ わーい！`):Z.length?`${snack(Z.at(-1))[1]}だ！ もぐもぐ。おいしい！`:nr?'つぎは、おやつ休けい！ なにかな？':i?`つぎは${n[0]}！ はやく行こう！`:'世界だ！ わくわくするね！');
 show('世界の旅',`${team()}${N.length>5?`<p class="ask">${N.slice(0,-5).map(k=>WD[k][0]).join('・')}も通ったよ</p>`:''}${N.length?N.slice(-5).map(k=>box(k,WD[k][0]+'に着いた！',1)).join(''):box(i,'いま：'+t[0]+(r>0?'の先':''))}${Z.slice(-3).map(z=>{const q=snack(z);return`<div class="ar"><i class="sn">${q[0]}</i><p>おやつ休けい！<br><b>${q[1]}</b>（${q[2]}）<br>${q[3]}</p></div>`}).join('')}
 <p class="grow">${n?`${nr?`おやつ休けいまで、当たり${tu(need(nr[0]-km))}</p><p class="ask">`:''}次の${n[0]}まで、当たり${tu(need(n[1]-km))}<span class="nb">（${n[1]-km}km）</span>`:'世界1周、達成！'}</p>${nf>i?`<p class="ask">次の友だちは、${WD[nf][0]}でまっているよ</p>`:''}${kbtn()}
 <svg class="map" viewBox="0 0 338 256" role="img" aria-label="地図。いま${t[0]}"><defs><g id="wm" stroke="${K}" stroke-linejoin="round">${Object.entries(WMAP).map(([k,d])=>`<path d="${d}" fill="${k==='jp'||got.has(k)?'#ffd21f':'#fff'}"/>`).join('')}</g><clipPath id="wc"><rect width="338" height="256" rx="16"/></clipPath></defs><g clip-path="url(#wc)"><rect width="338" height="256" fill="#bfe3f8"/><g transform="translate(${169-cx*z} ${128-cy*z}) scale(${z})" stroke-width="${(.9/z).toFixed(2)}">${[-3600,0,3600].filter(o=>cx-o>-900&&cx-o<4500).map(o=>`<use href="#wm" x="${o}"/>`).join('')}${w3(o=>`<path d="${line}" transform="translate(${o} 0)" fill="none" stroke="#e5321f" stroke-width="${(2.6/z).toFixed(2)}" stroke-linejoin="round"/>`)}</g>
 ${WD.map((b,k)=>{const a=X(b[2]),e=Y(b[3]);return a<-9||a>347||e<-9||e>265||k===i+1?'':b[4]&&!WMAP[b[4]]?dot(a,e,4.5,k<=i?'#ffd21f':'#fff',2):k&&k<=i?dot(a,e,2.2,K,0):''}).join('')}${KG.map((g,k)=>{const b=WD[g[0]],a=X(b[2]),e=Y(b[3]);return kwon(k)||a<9||a>329||e<20||e>250?'':`<text x="${a}" y="${e-7}" font-size="17" text-anchor="middle">👑</text>`}).join('')}${n?RS.filter(q=>q[1]===i&&q[0]>km).map(q=>{const f=(q[0]-t[1])/(n[1]-t[1]);return dot(X(t[2]+(nx-t[2])*f),Y(t[3]+(ny-t[3])*f),3.5,'#ffa51f',1.5)}).join('')+dot(X(nx),Y(ny),5.5,'#4aa3e8',2.5)+nm(n,X(nx),Y(ny)+(up?-4:4),!up,K):''}${nm(t,X(x),Y(y),up,RD)}<circle cx="${X(x)}" cy="${Y(y)}" r="13" fill="#fff" stroke="#e5321f" stroke-width="3"/><text x="${X(x)}" y="${Y(y)+6}" font-size="16" text-anchor="middle">🛷</text></g><rect x="1.5" y="1.5" width="335" height="253" rx="15" fill="none" stroke="${K}" stroke-width="3"/></svg>
 <p class="grow"><b class="red">${c}／196か国</b>　世界で${km}km</p>
 <svg class="map" viewBox="0 200 3600 1500" role="img" aria-label="世界地図。まわった国は黄色"><rect y="200" width="3600" height="1500" rx="120" fill="#bfe3f8"/><g stroke-width="5">${[-3600,0,3600].map(o=>`<use href="#wm" x="${o}"/>`).join('')}</g>${w3(o=>`<path d="${line}" transform="translate(${o} 0)" fill="none" stroke="#e5321f" stroke-width="16" stroke-linejoin="round"/>`)}${WD.map((b,k)=>b[4]&&!WMAP[b[4]]?dot(b[2],b[3],k<=i?22:14,k<=i?'#ffd21f':'#fff',6):'').join('')}<circle cx="${(x%3600+3600)%3600}" cy="${y}" r="48" fill="#e5321f" stroke="#fff" stroke-width="16"/></svg>
 <p class="ask">友だちになった動物：${F.length}／${ANN.length}</p>${F.length?`<div class="fr">${F.slice(0,6).map(fri).join('')}</div>`:'<p class="n mid">もうすぐ、さいしょの友だちに会えるよ</p>'}${F.length>6?`<details><summary>もっと見る</summary><div class="fr">${F.slice(6).map(fri).join('')}</div></details>`:''}
 ${c?`<details><summary>まわった国を見る</summary><div class="fr fg">${WD.slice(0,i+1).filter(b=>b[4]).reverse().map(b=>`<div>${flag(b)}<b>${b[0]}</b></div>`).join('')}</div></details>`:''}${speed()}<button class="b wide tb" data-go="japan">日本の旅を見る</button>${back}`);
 sawTo(S.km)},
// ----- 科目の王様（king.js）。道で1人ずつ待っている。着いた人は、いつでも戦える -----
kings(){const on=KG.map((_,i)=>i).filter(khere),won=on.filter(kwon),un=on.filter(i=>!kwon(i)),nx=knext();dog(1);
 say(won.length&&!un.length?'王様に、ぜんぶ勝ったね！ つよい！':un.some(kq)?'王様がいる！ にぃに、がんばれ！':un.length?'王様、つかれてねちゃった！':'王様って、どこにいるのかな？');
 show('王様とバトル',`${un.map(i=>{const q=kq(i);const k=kr(i),z=k<0?{n:0,w:0}:kst(i,k);return kbox(i,0,q?q.re?'この前の問題だ。今度は、とけるかな？':z.n?'つづきをやるか？':k?'もう1回、勝負だ！ 今度は、ちがう問題だぞ！':'よく来たな。わしに勝てるかな？':'ぐう…。今日は、もうねる。また明日、勝負だ！')+(q?`<button class="b go wide" data-kg="${i}">${!z.n&&k?'もう1回たたかう！':'たたかう！'}</button>`:'<p class="ask">明日、また戦えるよ（当たりは、のこっているよ）。それまでは、いつもの問題をどうぞ</p>')}).join('')}
 ${nx>=0?`<div class="kn"><i>${king(nx)}</i><p><b>次の王様は、${WD[KG[nx][0]][0]}にいるよ</b><br>あと、当たり${tu(need(kkm(nx)-S.km))}</p></div>`:''}
 <p class="ask">あつめた王様メダル：${won.length}まい</p><div class="fr kf">${KG.map((g,i)=>`<div${kwon(i)?'':' class="no"'}>${medal(i)}<b>${kwon(i)?`${WD[g[0]][0]}<br>${g[2]}の王`:'？？？'}</b></div>`).join('')}</div><p class="n">合わせて3問当てたら勝ち！ 骨では買えない「王様メダル」と、🦴20がもらえるよ。3問まちがえたら王様の勝ち。でも、当たりはのこるから、ちがう問題で続きから戦えるよ。王様に勝つまで、ほかの問題は出ないよ</p>${lock()>=0?'<button class="b wide" data-go="home">もどる</button>':back}`)},
// おためしの終わり
tried(i){const w=kwon(i);dog(1);say(w?'王様に勝っちゃった！ すごい！':'王様、つよかったね！');show('おためし',`${kbox(i,w?2:0,w?'おそれいった…。みんなには、ないしょだぞ！':'はっはっは！ 次は、ちがう問題だぞ！')}<p class="grow">${w?'あなたの勝ち！':'王様の勝ち！'}</p><p class="ask">おためしなので、記録には残っていないよ</p><button class="b go wide" data-again="1">もう1回たたかう</button>`)},
// ----- 家族ランキング -----
async rank(){dog(1);say('だれが1位かな？');show('家族ランキング',`<p class="grow">よみこみ中…</p>`);const r=await call('family',{},false);if(view!=='rank')return;if(r.error)return go('stop','リンクが古いみたい。LINEの新しいリンクから開いてね');
 const L=r.list,no=(k,m)=>1+L.filter(z=>z[k]>m[k]).length,md=(n,v)=>v&&n<4?['🥇','🥈','🥉'][n-1]:n;
 show('家族ランキング',`<p class="grow">今週の当たり</p><ol class="rk">${[...L].sort((a,b)=>b.week-a.week).map(m=>`<li class="${m.id===me.id?'mine':''}"><i>${md(no('week',m),m.week)}</i><b>${esc(m.name)}</b><span>${m.week}問</span></li>`).join('')}</ol><p class="n mid">月曜日に、0から始まるよ</p><p class="grow">みんなのはっちゃん</p>${[...L].sort((a,b)=>b.w-a.w).map(m=>face({...m,top:md(no('w',m),1)+' '})).join('')}${back}`)}
};
// 王様：勝つまでに当てた数、まだの問題、次に出す問題、そこまで来たか、まだ来ていない次の王様
const kid=(i,j)=>`x9${String(i).padStart(2,0)}${String(j).padStart(2,0)}`,kset=(i,r)=>KQ[i].slice(r*5,r*5+5).map((_,j)=>kid(i,r*5+j)),kst=(i,r)=>{const a=kset(i,r).filter(q=>q in S.ans),w=a.filter(q=>S.ans[q]===quiz(q).a).length;return{w,l:a.length-w,n:a.length}};
// 当たりは次の勝負に持ちこし、合わせて3問で勝ち。kr＝いまの勝負（まだ3問まちがえていない最初のセット。-1＝用意した問題を、ぜんぶ使った）
const krs=i=>[...Array(KQ[i].length/5).keys()],kw=(a,i)=>KQ[i].filter((q,j)=>a[kid(i,j)]===q.a).length,kwin=i=>kw(S.ans,i),kwon=i=>kwin(i)>2,kr=i=>krs(i).find(r=>kst(i,r).l<3)??-1;
const kq=i=>{if(kwon(i))return null;const r=kr(i);if(r>=0){const L=kset(i,r).filter(q=>!(q in S.ans));return L.length?{q:L[Math.random()*L.length|0]}:null}const q=[...S.again||[],...S.soon||[]].find(q=>KX.exec(q)?.[1]==i);return q?{q,re:1}:null},kof=q=>{const z=KX.exec(q);return kst(+z[1],z[2]/5|0)};
const kkm=i=>GOAL+WD[KG[i][0]][1],khere=i=>kkm(i)<=S.km,knext=()=>KG.map((_,i)=>i).filter(i=>!khere(i)).sort((a,b)=>kkm(a)-kkm(b))[0]??-1,kname=i=>KG[i][8]||ANN[KG[i][1]];
// 王様の絵とセリフ。ハートは、あと何問で勝ちか
const kbox=(i,m,t,hit,w=kwin(i))=>`<div class="kb${hit?' hit':''}"><i>${king(i,m)}</i><div><b>${KG[i][2]}の王</b><small>${WD[KG[i][0]][0]}の${kname(i)}</small><p class="hp" role="img" aria-label="あと${Math.max(0,3-w)}問で勝ち">${[0,1,2].map(j=>j<3-w?'❤️':'🤍').join('')}</p><p>${t}</p></div></div>`;
// 着いた国の王様に勝つまで、毎日の問題もおかわりも出さない。王様の問題を使いきった時だけ、いつもの問題にもどす（何もできない時を作らない）
const lock=()=>S.km<GOAL?-1:KG.findIndex((_,i)=>khere(i)&&kq(i));
// 王様に勝った時だけの、画面いっぱいのお祝い。ボタンを押すと、下の答えの説明にもどる
const yay=(i,r)=>`<div class="yay b${'国算理社'.indexOf(KG[i][2][0])}" id="yay" role="dialog" aria-modal="true" aria-label="王様に勝った"><div class="ry"></div>${Array.from({length:36},(_,k)=>`<u style="left:${(k*37+5)%100}%;background:${['#ffd21f','#fff','#ff7aa8','#59b8ff','#6fe08a','#ff9a3c'][k%6]};animation-delay:-${(k*.37%3).toFixed(2)}s;animation-duration:${(2.4+k%5*.35).toFixed(2)}s"></u>`).join('')}<div class="yb"><h2>やったー！</h2><i>${medal(i)}</i><p class="yt">${KG[i][2]}の王に勝った！</p><p>${WD[KG[i][0]][0]}の<br>「王様メダル」を手に入れた！</p>${r.king?`<p class="yo">🦴 +${r.king}</p>`:''}<div class="yd2">${pupOf(S,star(S),1)}${king(i,2)}</div><button class="b wide" data-yay="1">やったー！</button></div></div>`;
const kbtn=()=>{if(S.km<GOAL)return'';const i=lock(),n=knext();return i>=0?`<button class="b wide kg" data-go="kings">👑 ${KG[i][2]}の王が、まっている！</button>`:n>=0?`<button class="b wide" data-go="kings">👑 次の王様まで、当たり${tu(need(kkm(n)-S.km))}</button>`:KG.some((_,i)=>khere(i))?'<button class="b wide" data-go="kings">👑 王様とバトル</button>':''};
// まだ見ていない、着いた所：[0＝日本・1＝世界, 番号]
const news=()=>[...TB.map((t,i)=>[0,i,t[1]]),...WD.map((t,i)=>[1,i,GOAL+t[1]])].filter(e=>e[1]&&e[2]>S.seen&&e[2]<=S.km);
const snack=r=>SN[r[2]%SN.length],rests=()=>S.km>GOAL?RS.filter(r=>GOAL+r[0]>S.seen&&GOAL+r[0]<=S.km):[],nextRest=()=>S.km>=GOAL?RS.find(r=>GOAL+r[0]>S.km&&r[1]===wat(S.km)):null; // おやつ休けい：まだ見ていない所、次の所（次が街なら undefined）
const tu=n=>n+(n>9?'こ':'つ');
const nextHit=()=>{const r=nextRest(),n=WD[wat(S.km)+1];return n?need(GOAL+(r?r[0]:n[1])-S.km):0};
const sawTo=k=>{if(k>S.seen){S.seen=k;once('seen',{p_id:me.id,p_km:k}).catch(()=>{})}};
const all=m=>{const n=dogs(m);return`<div class="team${n>12?' t3':n>4?' t2':''}">${Array.from({length:n},(_,k)=>`<i>${pupOf(m,k,1)}</i>`).join('')}`},team=()=>all(S)+'<span>🛷</span></div>';
const need=d=>{const n=step(),t=S.tw||0;return d<=2*n*t?Math.ceil(d/2/n):t+Math.ceil((d-2*n*t)/n)}; // あと d km に、当たりいくつ（追い風の2倍も入れる）
const speed=()=>`<p class="n">当たり1つで${step()}km進むよ。${fam(S.w)?'犬が1ぴきふえると、1kmずつ速くなる。':'赤ちゃんがうまれると、10kmになる！'}きょりは、寄り道の分も入れているよ</p>`;
const fri=b=>`<div>${anm(b[7])}<b>${ANN[b[7]]}</b></div>`;
// おかわり：まだの問題から、科目もふくめてランダムに
// まちがえて3日たった問題（保存先がえらぶ）。おかわりの3回に1回まぜる。新しい問題がない時は、こちらだけ
const redo=()=>[...S.again||[],...rest().length?[]:S.soon||[]].filter(q=>!KX.test(q)&&quiz(q));
const rest=()=>STOCK.map((c,i)=>i).filter(i=>!(`x${i}`in S.ans)),stock=()=>{const A=rest(),k=[...new Set(A.map(i=>STOCK[i].k))],p=L=>L[Math.random()*L.length|0],s=p(k);return A.length?p(A.filter(i=>STOCK[i].k===s)):null};

// ----- 押したとき -----
const act={
 go:v=>{if(v==='home'){fin=null;cur=null}if(v==='who')plan=null;go(v)},
 who:i=>go('sure',+i),
 yes:async i=>{me={t:me.t,id:people[i].id};remember();await open_()},
 item:(k,b)=>{k=+k;const h=plan.have.includes(k);plan.have=h?plan.have.filter(x=>x!==k):[...plan.have,k].sort();b.classList.toggle('on',!h);b.setAttribute('aria-pressed',!h)},
 chk:()=>{const v=i=>$(i).value.normalize('NFKC').trim(),k=v('i-k').replace(/kg$/i,''),b=v('i-b'),er=t=>{$('er').textContent=t};Object.assign(plan,{name:v('i-n').slice(0,10),dogs:+$('i-d').value,kg:k,bone:b});
  if(!plan.name)return er('ニックネームを入れてね');if(people.some(m=>m.name===plan.name))return er(`「${plan.name}」は、もう使われているよ。自分なら「もどる」から選んでね`);
  if(!/^\d+(\.\d)?$/.test(k)||+k<2)return er('体重は、2.0から19.9までの数字で入れてね');if(+k>=20)return er('20kgになると、赤ちゃんがうまれるよ。犬の数を1ひきふやして、赤ちゃんの体重を入れてね');
  if(!/^\d{1,4}$/.test(b))return er('🦴の数を、数字で入れてね');plan.g=Math.round((+k-2)*10);plan.bone=+b;if(plan.min&&(plan.dogs-1)*180+plan.g<plan.min)return er(`${size(plan.min)}より少なくはできないよ`);go('check')},
 begin:async w=>{const r=await call('start',{p_name:plan.name,p_w:+w,p_bone:plan.bone,p_have:plan.have});
  if(r.error==='taken'){const L=(await call('family')).list,m=L.find(x=>x.name===plan.name);people=L;$('er').textContent=`「${plan.name}」は、もう登録されているよ。「直す」→「もどる」から選んでね`;return}
  if(r.error){$('er').textContent='うまくいかなかった。もう一度やってみてね';return}
  me={t:me.t,id:r.id};remember();S=r;plan=null;go('home');say(`${S.name}、よろしくね！`)},
 p:async(p,b)=>{b.classList.add('on');card.classList.add('wait');const x=quiz(cur.q),r=await mine('answer',{p_q:cur.q,p_pick:+p,p_ok:+p===x.a,p_set:cur.set==null?null:setIds(cur.set)});
  if(r.error)return lost(r);S=r;cur.r=r;cur.why=null;go('ans')},
 w:j=>{cur.why=+j;go('ans')},
 r:v=>{once('react',{p_id:me.id,p_q:cur.q,p_re:+v}).catch(()=>{});if(cur.kg!=null){const i=cur.kg,z=kof(cur.q),n=(cur.re||z.l<3)&&kq(i);if(TRY&&!n)return go('tried',i);cur=n?{...n,set:null,kg:i}:{okawari:1};return go(n?'ask':'kings')}if(lock()>=0){cur=fin=null;return go('end')}if(cur.set==null){cur={okawari:1};return go('end')}const L=left(cur.set);if(L.length){cur={q:L[0],set:cur.set};go('ask')}else{fin=cur.set;cur=null;go('end')}},
 again:()=>trial(1),
 yay:()=>{$('yay').remove();scrollTo(0,0)},
 kg:i=>{const q=kq(+i);if(!q)return go('kings');cur={...q,set:null,kg:+i};go('ask')},
 x:()=>{if(lock()>=0)return go('end');const i=stock(),R=redo();if(R.length&&(i==null||Math.random()<1/3))cur={q:R[0],set:null,re:1};else if(i==null)return;else cur={q:'x'+i,set:null};go('ask')},
 dog:d=>{pick=+d;const y=scrollY;V.shop('だれにする？');scrollTo(0,y)},
 two:k=>V.two(+k),buy:k=>buy(+k,pick,'shop'),y:i=>buy(100+ +i,null,'yard'),
 mv:async v=>{const[k,d]=v.split(',').map(Number),r=await mine('wear',{p_k:k,p_dog:pick,p_from:d});if(r.error)return lost(r);S=r;go('shop',r.no?'あれれ？ もう一回えらんで！':'どう？ かっこいい？')},
 g:async k=>{k=+k;const g=GH[k],own=gifts(S).includes(k),y=scrollY,W=at(S,k),off=W.includes(pick);let r,t;
  if(own&&!off&&W.length>=num(S,k)&&(more(k)||W.length>1))return go('two',k);
  if(own){r=await mine('wear',{p_k:k,p_dog:off?null:pick,...(off?{p_from:pick}:{})});t=off?'ぬいじゃった！':'どう？ かっこいい？'}
  else{r=await mine('gift',{p_op:op(),p_k:k,p_dog:pick});t=g.s?`${g.n}だ！ にあう？ ありがとう！`:g.v[Math.random()*g.v.length|0]}
  if(r.error)return lost(r);S=r;if(r.no)t='あれれ？ もう一回えらんで！';else if(!g.s){const f=$('food');f.textContent=g.i;f.classList.remove('go2');void f.offsetWidth;f.classList.add('go2')}
  go('shop',t);scrollTo(0,y)}
};
const op=()=>Math.random().toString(36).slice(2,12)+Date.now().toString(36);
// もう1つ買えるか（旅のおみやげは1つだけ。1ぴきに1つまで）
const more=k=>GH[k].p&&num(S,k)<dogs(S)&&S.bone>=GH[k].p;
// 2こ目からの物と、庭の物を買う。p_n＝いま持っている数（2台で同時に押しても、2回買わないように）
const buy=async(k,d,v)=>{const y=scrollY,yd=k>99,r=await mine('gift',{p_op:op(),p_k:k,p_dog:d,p_n:yd?+(S.yard||[]).includes(k):num(S,k)});if(r.error)return lost(r);S=r;go(v,r.no?'あれれ？ もう一回えらんで！':yd?`${YD[k-100].n}だ！ やったー！`:'おそろいだ！ うれしい！');if(!yd)scrollTo(0,y)};
const run=async(f)=>{if(busy)return;busy=true;try{await f()}finally{busy=false;card.classList.remove('wait')}};
card.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=Object.keys(b.dataset)[0];if(act[k])run(()=>act[k](b.dataset[k],b))};
const tab=v=>()=>TRY||run(async()=>{if(view===v)act.go('home');else{if(cur&&cur.r){const c=cur;cur=null;if(c.set!=null&&!left(c.set).length)fin=c.set}go(v)}});
$('pt').onclick=tab('shop');$('tv').onclick=tab('trip');$('rkb').onclick=tab('rank');
$('me').onclick=()=>{if(!S||view==='ans')return;const t=$('ft').textContent;dog(1);say(['くすぐったいよー！','にぃに、だっこ！','はっちゃん、おなかすいた！','勉強やだー、あそぼ！'][Math.random()*4|0]);hop();clearTimeout(tid);tid=setTimeout(()=>{dog(view==='ask'?0:1);$('ft').textContent=t},1800)};
$('chg').onclick=()=>run(async()=>{const r=await call('family',{},false);people=r.list||[];me={t:me.t};remember();cur=fin=plan=pick=null;go('who')});

// ----- 始まり -----
const lost=async r=>{if(r.error==='family')return go('stop','リンクが古いみたい。LINEの新しいリンクから開いてね');me={t:me.t};remember();S=null;await open_()};
let ts=0;
const trial=m=>{const i=KG[TRY]?+TRY:0;ts=m?(ts+1)%krs(i).length:0;S={name:'きみ',w:1,bone:0,km:kkm(i),seen:kkm(i),ans:{},have:[],wear:{},yard:[],sk:0};for(let r=0;r<ts;r++)kset(i,r).forEach(q=>S.ans[q]=-1);cur={...kq(i),set:null,kg:i};go('ask')};
const open_=async()=>{if(TRY)return trial();if(!me.t)return go('stop','LINEにとどいた、新しいリンクから開いてね');
 if(me.id){const r=await call('me',{p_id:me.id},false);if(r.error)return lost(r);S=r;cur=fin=null;return go('home')}
 const r=await call('family',{},false);if(r.error)return lost(r);people=r.list;go(people.length?'who':'start')};
// ページが新しくなっていたら入れかえる（同じ版では1回だけ）
const fresh=async()=>{try{const v=(await(await fetch('version.txt?'+Date.now(),{cache:'no-store'})).text()).trim();if(/^\d+$/.test(v)&&v!==VER&&sessionStorage.getItem('v')!==v){sessionStorage.setItem('v',v);location.replace('./?'+v+(TRY?location.hash:''));return true}}catch{}return false};
// もどってきたら、保存先の今の数字にそろえる。答えを見ている途中と、入力の途中はそのまま
addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!S||TRY||busy||view==='ans')return;run(async()=>{if(await fresh())return;try{const r=await once('me',{p_id:me.id});if(r.error)return lost(r);const same=r.tw===S.tw&&r.w===S.w&&r.bone===S.bone&&JSON.stringify(r.ans)===JSON.stringify(S.ans);S=r;if(same)return;if(view==='ask'&&(!(cur.q in S.ans)||cur.re&&[...S.again||[],...S.soon||[]].includes(cur.q)))return top();act.go('home')}catch{}})});
dog(0);say('ちょっとまってね…');run(async()=>{if(!await fresh())await open_()});
})();

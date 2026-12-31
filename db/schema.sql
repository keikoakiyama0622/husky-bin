-- ハスキー便の記録。正本はここだけ（スマホには「だれか」だけを置く）
-- 足し算はすべてここでする。スマホからは「この問題にこう答えた」「これをあげた」だけを受け取る
create schema hk;
revoke all on schema hk from public, anon, authenticated;

create table hk.family(id bigint generated always as identity primary key, token_hash text not null unique);
create table hk.member(
 id bigint generated always as identity primary key,
 family_id bigint not null references hk.family(id),
 name text not null check(char_length(name) between 1 and 10),
 w int not null check(w>=0),            -- 当たり1回＝1（100g）。180で赤ちゃんがうまれる
 pe int not null default 0, ps int not null default 0, check(ps<=pe),  -- ほねポイント：もらった合計、使った合計
 km int not null default 0, seen int not null default 0,               -- 旅の道のり、旅の画面で見たところ
 have int[] not null default '{}', wear jsonb not null default '{}',   -- 持ちもの、つけている物 {物の番号:犬の番号}。犬は0がいちばん上の親
 sk int not null default 0, sd date,                                   -- れんぞく日数、最後にやりきった日
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(family_id,name));
-- 1人1問1行。だから、同じ問題が2回数えられることはない
create table hk.answer(member_id bigint not null references hk.member(id) on delete cascade, qid text not null check(qid ~ '^(d[0-9]+-[0-9]+|x[0-9]+)$'), pick int not null check(pick between 0 and 2), ok boolean not null, re int, day date not null, at timestamptz not null default now(), primary key(member_id,qid));
create index on hk.answer(member_id,day);
create table hk.gift(op text primary key, member_id bigint not null references hk.member(id) on delete cascade, k int not null, at timestamptz not null default now());
-- 1日1つの控え（その日の最後の状態）。60日分
create table hk.backup(member_id bigint not null, day date not null, data jsonb not null, primary key(member_id,day));
alter table hk.family enable row level security; alter table hk.member enable row level security; alter table hk.answer enable row level security; alter table hk.gift enable row level security; alter table hk.backup enable row level security;

create function hk.today() returns date language sql stable set search_path='' as $$ select (now() at time zone 'Asia/Tokyo')::date $$;
create function hk.fam(t text) returns bigint language sql stable set search_path='' as $$ select id from hk.family where token_hash=encode(sha256(convert_to(coalesce(t,''),'UTF8')),'hex') $$;

create function hk.state(m bigint) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',r.id,'name',r.name,'w',r.w,'bone',r.pe-r.ps,'km',r.km,'seen',r.seen,'have',to_jsonb(r.have),'wear',r.wear,
  'sk',r.sk,'done',coalesce(r.sd=hk.today(),false),
  'n',(select count(*) from hk.answer a where a.member_id=m and a.day=hk.today() and a.qid like 'x%'),
  'ans',(select coalesce(jsonb_object_agg(a.qid,a.pick),'{}') from hk.answer a where a.member_id=m)) from hk.member r where r.id=m $$;

-- 物 k を犬 dog につける（dog が null なら、はずす）。1つの物は1ぴきだけ。1ぴきにつき、頭・顔・首に1つずつ
-- つける所：f 顔、n 首、h 頭（art.js の GH の s と同じにする）
create function hk.slot(k int) returns text language sql immutable set search_path='' as $$ select case when k in (5,15,19) then 'f' when k in (13,14,21) then 'n' else 'h' end $$;
create function hk.put(wear jsonb,k int,dog int) returns jsonb language sql immutable set search_path='' as $$
 select coalesce((select jsonb_object_agg(e.key,e.value) from jsonb_each(wear) e where e.key<>k::text and not (dog is not null and e.value=to_jsonb(dog) and hk.slot(e.key::int)=hk.slot(k))),'{}')||case when dog is null then '{}' else jsonb_build_object(k::text,dog) end $$;

create function hk.keep() returns trigger language plpgsql set search_path='' as $$
begin
 insert into hk.backup values(new.id,hk.today(),to_jsonb(new)) on conflict(member_id,day) do update set data=excluded.data;
 delete from hk.backup where member_id=new.id and day<hk.today()-60;
 return new;
end $$;
create trigger keep after insert or update on hk.member for each row execute function hk.keep();

-- 家族の一覧（名前を選ぶ画面とランキング）
create function public.hk_family(p_token text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token);
begin
 if f is null then return '{"error":"family"}'; end if;
 return jsonb_build_object('list',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'w',m.w,'bone',m.pe-m.ps,'km',m.km,'have',to_jsonb(m.have),'wear',m.wear,
  'week',(select count(*) from hk.answer a where a.member_id=m.id and a.ok and a.day>=date_trunc('week',hk.today())::date)) order by m.id),'[]') from hk.member m where m.family_id=f));
end $$;

create function public.hk_me(p_token text,p_id bigint) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token);
begin
 if f is null then return '{"error":"family"}'; end if;
 if not exists(select 1 from hk.member where id=p_id and family_id=f) then return '{"error":"gone"}'; end if;
 return hk.state(p_id);
end $$;

-- はじめての人。本人が入れた数字から始める
create function public.hk_start(p_token text,p_name text,p_w int,p_bone int,p_have int[]) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token); nm text:=btrim(p_name); i bigint;
begin
 if f is null then return '{"error":"family"}'; end if;
 if nm is null or char_length(nm) not between 1 and 10 or p_w is null or p_w not between 0 and 1799 or p_bone is null or p_bone not between 0 and 9999 or p_have is null or not p_have<@array[4,5,6,7] then return '{"error":"input"}'; end if;
 perform 1 from hk.family where id=f for update;
 if exists(select 1 from hk.member where family_id=f and name=nm) then return '{"error":"taken"}'; end if;
 if (select count(*) from hk.member where family_id=f)>=20 then return '{"error":"full"}'; end if;
 insert into hk.member(family_id,name,w,pe,have,wear) values(f,nm,p_w,p_bone,(select coalesce(array_agg(distinct x order by x),'{}') from unnest(p_have) x),(select coalesce(jsonb_object_agg(k::text,p_w/180),'{}') from (select max(x) k from unnest(p_have) x group by x=5) z)) returning id into i;
 return hk.state(i);
end $$;

-- 1問答える。p_set＝その回の問題の番号ぜんぶ（やりきったかを見る）
create function public.hk_answer(p_token text,p_id bigint,p_q text,p_pick int,p_ok boolean,p_set text[]) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token); r hk.member; g int:=0; b int:=0; d date:=hk.today(); step int:=0; c int;
begin
 if f is null then return '{"error":"family"}'; end if;
 if p_q is null or p_q !~ '^(d[0-9]{1,5}-[0-9]|x[0-9]{1,5})$' or p_pick is null or p_pick not between 0 and 2 or p_ok is null then return '{"error":"input"}'; end if;
 select * into r from hk.member where id=p_id and family_id=f for update;
 if not found then return '{"error":"gone"}'; end if;
 insert into hk.answer(member_id,qid,pick,ok,day) values(p_id,p_q,p_pick,p_ok,d) on conflict do nothing;
 get diagnostics c=row_count;
 if c=1 then
  if p_ok then g:=1; step:=case when r.w<180 then 5 else 9+r.w/180 end; end if;
  if p_q like 'd%' and cardinality(p_set) between 1 and 10 and p_q=any(p_set) and r.sd is distinct from d and not exists(select 1 from unnest(p_set) x where not exists(select 1 from hk.answer a where a.member_id=p_id and a.qid=x)) then
   r.sk:=case when r.sd=d-1 then r.sk+1 else 1 end; r.sd:=d; b:=least(r.sk,5);
  end if;
  update hk.member set w=w+g,pe=pe+g+b,km=km+step,sk=r.sk,sd=r.sd,updated_at=now() where id=p_id;
 end if;
 return hk.state(p_id)||jsonb_build_object('new',c=1,'gain',g,'step',step,'bonus',b,'pick',(select pick from hk.answer where member_id=p_id and qid=p_q));
end $$;

-- へぇ！／知ってた（問題作りの参考。届かなくても困らない）
create function public.hk_react(p_token text,p_id bigint,p_q text,p_re int) returns void language sql security definer set search_path='' as $$
 update hk.answer set re=p_re where member_id=p_id and qid=p_q and p_re in(0,1) and exists(select 1 from hk.member where id=p_id and family_id=hk.fam(p_token)) $$;

-- ごほうび。p_op＝1回ごとの番号（同じ番号は1回だけ数える）。値段はここで決める
create function public.hk_gift(p_token text,p_id bigint,p_op text,p_k int,p_dog int) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token); r hk.member; p int:=(array[3,6,12,5,20,30,40,80,null,null,null,null,25,30,35,45,50,60,70,90,120,150,200,300])[p_k+1];
begin
 if f is null then return '{"error":"family"}'; end if;
 if p is null or p_op is null or length(p_op) not between 8 and 40 then return '{"error":"input"}'; end if;
 select * into r from hk.member where id=p_id and family_id=f for update;
 if not found then return '{"error":"gone"}'; end if;
 if exists(select 1 from hk.gift where op=p_op) then return hk.state(p_id); end if;
 if r.pe-r.ps<p or p_k=any(r.have) then return hk.state(p_id)||'{"no":true}'; end if;
 insert into hk.gift(op,member_id,k) values(p_op,p_id,p_k);
 update hk.member set ps=ps+p,have=case when p_k>3 then have||p_k else have end,wear=case when p_k>3 then hk.put(wear,p_k,case when p_dog between 0 and w/180 then p_dog else w/180 end) else wear end,updated_at=now() where id=p_id;
 return hk.state(p_id);
end $$;

-- 犬につける・はずす（p_dog が null）。8〜11は旅のおみやげ
create function public.hk_wear(p_token text,p_id bigint,p_k int,p_dog int) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token); r hk.member;
begin
 if f is null then return '{"error":"family"}'; end if;
 select * into r from hk.member where id=p_id and family_id=f for update;
 if not found then return '{"error":"gone"}'; end if;
 if p_k is null or not coalesce(p_k=any(r.have) or r.km>=(array[390,4020,7800,10000])[p_k-7],false) or p_dog is not null and p_dog not between 0 and r.w/180 then return hk.state(p_id)||'{"no":true}'; end if;
 update hk.member set wear=hk.put(wear,p_k,p_dog),updated_at=now() where id=p_id;
 return hk.state(p_id);
end $$;

create function public.hk_seen(p_token text,p_id bigint,p_km int) returns void language sql security definer set search_path='' as $$
 update hk.member set seen=greatest(seen,least(km,p_km)) where id=p_id and family_id=hk.fam(p_token) $$;

revoke all on all functions in schema hk from public;
revoke all on function public.hk_family(text),public.hk_me(text,bigint),public.hk_start(text,text,int,int,int[]),public.hk_answer(text,bigint,text,int,boolean,text[]),public.hk_react(text,bigint,text,int),public.hk_gift(text,bigint,text,int,int),public.hk_wear(text,bigint,int,int),public.hk_seen(text,bigint,int) from public,authenticated;
grant execute on function public.hk_family(text),public.hk_me(text,bigint),public.hk_start(text,text,int,int,int[]),public.hk_answer(text,bigint,text,int,boolean,text[]),public.hk_react(text,bigint,text,int),public.hk_gift(text,bigint,text,int,int),public.hk_wear(text,bigint,int,int),public.hk_seen(text,bigint,int) to anon;

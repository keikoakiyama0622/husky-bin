-- 庭（買った物を飾る）と、同じ物を何こでも（1ぴきに1こまで）。古い画面からの呼び出しは、前と同じに動く
alter table hk.member add column yard int[] not null default '{}';  -- 庭の物（100〜111）。買った順

create or replace function hk.state(m bigint) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',r.id,'name',r.name,'w',r.w,'bone',r.pe-r.ps,'km',r.km,'seen',r.seen,'have',to_jsonb(r.have),'wear',r.wear,'yard',to_jsonb(r.yard),
  'sk',r.sk,'done',coalesce(r.sd=hk.today(),false),
  'n',(select count(*) from hk.answer a where a.member_id=m and a.day=hk.today() and a.qid like 'x%'),
  'ans',(select coalesce(jsonb_object_agg(a.qid,a.pick),'{}') from hk.answer a where a.member_id=m)) from hk.member r where r.id=m $$;

create or replace function public.hk_family(p_token text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token);
begin
 if f is null then return '{"error":"family"}'; end if;
 return jsonb_build_object('list',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'w',m.w,'bone',m.pe-m.ps,'km',m.km,'have',to_jsonb(m.have),'wear',m.wear,'yard',to_jsonb(m.yard),
  'week',(select count(*) from hk.answer a where a.member_id=m.id and a.ok and a.day>=date_trunc('week',hk.today())::date)) order by m.id),'[]') from hk.member m where m.family_id=f));
end $$;

-- wear は {物の番号:犬の番号}。同じ物を2ひき以上がつけている時だけ {物の番号:[犬,犬]}
create function hk.worn(wear jsonb,k int) returns int[] language sql immutable set search_path='' as $$
 select case jsonb_typeof(wear->k::text) when 'number' then array[(wear->>k::text)::int] when 'array' then (select coalesce(array_agg(x::int order by o),'{}') from jsonb_array_elements_text(wear->k::text) with ordinality t(x,o)) else '{}'::int[] end $$;
-- 物 k をつけている犬を dogs にする。新しくつける犬 dog の、同じ所（頭・顔・首）の物ははずす
create function hk.put(wear jsonb,k int,dogs int[],dog int) returns jsonb language sql immutable set search_path='' as $$
 select coalesce(jsonb_object_agg(z.key,case when cardinality(z.d)=1 then to_jsonb(z.d[1]) else to_jsonb(z.d) end) filter(where cardinality(z.d)>0),'{}') from (
  select e.key,case when e.key=k::text then dogs when dog is not null and hk.slot(e.key::int)=hk.slot(k) then array_remove(hk.worn(wear,e.key::int),dog) else hk.worn(wear,e.key::int) end d
  from (select jsonb_object_keys(wear) key union select k::text) e) z $$;

-- p_n＝画面で見えている、その物の数。ちがっていたら買わない（2台で同時に押しても、2こにならない）
drop function public.hk_gift(text,bigint,text,int,int);
create function public.hk_gift(p_token text,p_id bigint,p_op text,p_k int,p_dog int,p_n int default 0) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token); r hk.member; g int; c int; yd boolean:=p_k>=100;
 p int:=case when p_k>=100 then (array[50,60,80,100,120,150,180,200,250,300,400,500])[p_k-99] else (array[3,6,12,5,20,30,40,80,null,null,null,null,25,30,35,45,50,60,70,90,120,150,200,300])[p_k+1] end;
begin
 if f is null then return '{"error":"family"}'; end if;
 if p is null or p_op is null or length(p_op) not between 8 and 40 then return '{"error":"input"}'; end if;
 select * into r from hk.member where id=p_id and family_id=f for update;
 if not found then return '{"error":"gone"}'; end if;
 if exists(select 1 from hk.gift where op=p_op) then return hk.state(p_id); end if;
 c:=cardinality(array_positions(case when yd then r.yard else r.have end,p_k));
 if r.pe-r.ps<p or c<>coalesce(p_n,0) or c>=(case when yd then 1 else r.w/180+1 end) then return hk.state(p_id)||'{"no":true}'; end if;
 insert into hk.gift(op,member_id,k) values(p_op,p_id,p_k);
 if yd then r.yard:=r.yard||p_k;
 elsif p_k>3 then g:=case when p_dog between 0 and r.w/180 then p_dog else r.w/180 end; r.have:=r.have||p_k; r.wear:=hk.put(r.wear,p_k,array_remove(hk.worn(r.wear,p_k),g)||g,g); end if;
 update hk.member set ps=ps+p,have=r.have,wear=r.wear,yard=r.yard,updated_at=now() where id=p_id;
 return hk.state(p_id);
end $$;

-- 犬につける・はずす（p_dog が null）。p_from＝はずす犬（うつす時は、うつす前の犬）。8〜11は旅のおみやげ
drop function public.hk_wear(text,bigint,int,int);
create function public.hk_wear(p_token text,p_id bigint,p_k int,p_dog int,p_from int default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token); r hk.member; c int; d int[];
begin
 if f is null then return '{"error":"family"}'; end if;
 select * into r from hk.member where id=p_id and family_id=f for update;
 if not found then return '{"error":"gone"}'; end if;
 c:=cardinality(array_positions(r.have,p_k)); if r.km>=(array[390,4020,7800,10000])[p_k-7] then c:=1; end if;
 if p_k is null or coalesce(c,0)=0 or p_dog is not null and p_dog not between 0 and r.w/180 then return hk.state(p_id)||'{"no":true}'; end if;
 d:=array_remove(hk.worn(r.wear,p_k),p_dog);
 if p_from is not null then d:=array_remove(d,p_from); elsif p_dog is null then d:='{}'; end if;
 if p_dog is not null then if cardinality(d)>=c then d:=d[2:]; end if; d:=d||p_dog; end if;
 update hk.member set wear=hk.put(wear,p_k,d,p_dog),updated_at=now() where id=p_id;
 return hk.state(p_id);
end $$;
drop function hk.put(jsonb,int,int);

revoke all on all functions in schema hk from public;
revoke all on function public.hk_gift(text,bigint,text,int,int,int),public.hk_wear(text,bigint,int,int,int) from public,authenticated;
grant execute on function public.hk_gift(text,bigint,text,int,int,int),public.hk_wear(text,bigint,int,int,int) to anon;

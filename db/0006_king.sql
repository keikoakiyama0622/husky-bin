-- 科目の王様（king.js）。答えの番号は x9＋王様2けた＋問題2けた。1人の王様の問題に3つ当たったら勝ちで、3つ目の時に1回だけ🦴20をおくる
-- 当たりの行は書きかえないので、3つ目は1回しか来ない。王冠の数は、答えの表から数える（別には持たない）
create function hk.crown(m bigint) returns int language sql stable set search_path='' as $$
 select count(*)::int from (select 1 from hk.answer where member_id=m and ok and qid ~ '^x9[0-9]{4}$' group by left(qid,4) having count(*)>=3) z $$;

create or replace function public.hk_family(p_token text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token);
begin
 if f is null then return '{"error":"family"}'; end if;
 return jsonb_build_object('list',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'w',m.w,'bone',m.pe-m.ps,'km',m.km,'have',to_jsonb(m.have),'wear',m.wear,'yard',to_jsonb(m.yard),'crown',hk.crown(m.id),
  'week',(select count(*) from hk.answer a where a.member_id=m.id and a.ok and a.day>=date_trunc('week',hk.today())::date)) order by m.id),'[]') from hk.member m where m.family_id=f));
end $$;

create or replace function public.hk_answer(p_token text,p_id bigint,p_q text,p_pick int,p_ok boolean,p_set text[]) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token); r hk.member; g int:=0; b int:=0; d date:=hk.today(); step int:=0; c int; u int:=0; kb int:=0;
begin
 if f is null then return '{"error":"family"}'; end if;
 if p_q is null or p_q !~ '^(d[0-9]{1,5}-[0-9]|x[0-9]{1,5})$' or p_pick is null or p_pick not between 0 and 2 or p_ok is null then return '{"error":"input"}'; end if;
 perform hk.settle(f);
 select * into r from hk.member where id=p_id and family_id=f for update;
 if not found then return '{"error":"gone"}'; end if;
 insert into hk.answer(member_id,qid,pick,ok,day) values(p_id,p_q,p_pick,p_ok,d) on conflict do nothing;
 get diagnostics c=row_count;
 if c=0 then
  update hk.answer set pick=p_pick,ok=p_ok,day=d,at=now() where member_id=p_id and qid=p_q and not ok and day<=d-1;
  get diagnostics c=row_count;
 end if;
 if c=1 then
  if p_ok then u:=least(r.tw,1); g:=1+u; step:=(1+u)*case when r.w<180 then 5 else 9+r.w/180 end; end if;
  if p_q like 'd%' and cardinality(p_set) between 1 and 10 and p_q=any(p_set) and r.sd is distinct from d and not exists(select 1 from unnest(p_set) x where not exists(select 1 from hk.answer a where a.member_id=p_id and a.qid=x)) then
   r.sk:=case when r.sd=d-1 then r.sk+1 else 1 end; r.sd:=d; b:=least(r.sk,5);
  end if;
  if p_ok and p_q ~ '^x9[0-9]{4}$' and (select count(*) from hk.answer where member_id=p_id and ok and qid ~ '^x9[0-9]{4}$' and left(qid,4)=left(p_q,4))=3 then kb:=20; end if;
  update hk.member set w=w+g,pe=pe+g+b+kb,km=km+step,tw=tw-u,sk=r.sk,sd=r.sd,updated_at=now() where id=p_id;
 end if;
 return hk.state(p_id)||jsonb_build_object('new',c=1,'gain',g,'step',step,'bonus',b,'king',kb,'pick',(select pick from hk.answer where member_id=p_id and qid=p_q));
end $$;

revoke all on all functions in schema hk from public;

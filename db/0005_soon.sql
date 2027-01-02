-- 新しい問題が0の人にだけ、3日待たずに、前の日と2日前のまちがいも出せるようにする（画面は、新しい問題がある間は soon を使わない）
-- 今日まちがえた問題は、今日は出さない・数えない
create function hk.soon(m bigint) returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(qid order by day,at),'[]') from hk.answer where member_id=m and not ok and day between hk.today()-2 and hk.today()-1 $$;

create or replace function hk.state(m bigint) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',r.id,'name',r.name,'w',r.w,'bone',r.pe-r.ps,'km',r.km,'seen',r.seen,'have',to_jsonb(r.have),'wear',r.wear,'yard',to_jsonb(r.yard),
  'sk',r.sk,'done',coalesce(r.sd=hk.today(),false),'tw',r.tw,
  'noon',case when hk.school(hk.today()) and hk.today()>(select upto from hk.family where id=r.family_id) then hk.noon(m,hk.today()) else 0 end,
  'sent',(select w.n from hk.wind w where w.member_id=m and w.day=hk.today() and w.src is null),
  'from',(select w.src from hk.wind w where w.member_id=m and w.src is not null order by w.day desc limit 1),
  'n',(select count(*) from hk.answer a where a.member_id=m and a.day=hk.today() and a.qid like 'x%'),
  'again',hk.again(m),'soon',hk.soon(m),
  'ans',(select coalesce(jsonb_object_agg(a.qid,a.pick),'{}') from hk.answer a where a.member_id=m)) from hk.member r where r.id=m $$;

create or replace function public.hk_answer(p_token text,p_id bigint,p_q text,p_pick int,p_ok boolean,p_set text[]) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token); r hk.member; g int:=0; b int:=0; d date:=hk.today(); step int:=0; c int; u int:=0;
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
  update hk.member set w=w+g,pe=pe+g+b,km=km+step,tw=tw-u,sk=r.sk,sd=r.sd,updated_at=now() where id=p_id;
 end if;
 return hk.state(p_id)||jsonb_build_object('new',c=1,'gain',g,'step',step,'bonus',b,'pick',(select pick from hk.answer where member_id=p_id and qid=p_q));
end $$;

revoke all on all functions in schema hk from public;

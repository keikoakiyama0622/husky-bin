-- 追い風：学校のある日の8〜16時に、いちばん多く当てた人の数と、自分の数の差だけ、ほかの人に「追い風」がたまる。
-- 追い風がある間は、当たり1つで体重・旅・ほねが2倍（1回で1つ減る。100まで）。16時をすぎて、だれかが開いた時に計算する
alter table hk.family add column upto date not null default '2027-01-07';  -- この日までの分は計算ずみ（＝1/8から始まる）
alter table hk.member add column tw int not null default 0 check(tw between 0 and 100);
-- 追い風がない日（祝日・長い休み）。春休み・夏休みなどは目安。学校に合わせて直す
create table hk.off(a date not null,b date not null,note text not null);
alter table hk.off enable row level security;
insert into hk.off values('2027-01-11','2027-01-11','成人の日'),('2027-02-11','2027-02-11','建国記念の日'),('2027-02-23','2027-02-23','天皇誕生日'),('2027-03-22','2027-03-22','振替休日'),('2027-03-26','2027-04-05','春休み（目安）'),('2027-04-29','2027-04-29','昭和の日'),('2027-05-03','2027-05-05','連休'),('2027-07-19','2027-07-19','海の日'),('2027-07-21','2027-08-31','夏休み（目安）'),('2027-09-20','2027-09-20','敬老の日'),('2027-09-23','2027-09-23','秋分の日'),('2027-10-11','2027-10-11','スポーツの日'),('2027-11-03','2027-11-03','文化の日'),('2027-11-23','2027-11-23','勤労感謝の日'),('2027-12-25','2028-01-07','冬休み（目安）');
-- 送った・もらった記録。src が null なら、送った人の行（n＝送った数）
create table hk.wind(member_id bigint not null references hk.member(id) on delete cascade,day date not null,n int not null,src text,primary key(member_id,day));
alter table hk.wind enable row level security;

create function hk.school(d date) returns boolean language sql stable set search_path='' as $$
 select extract(isodow from d)<6 and not exists(select 1 from hk.off where d between a and b) $$;
create function hk.noon(m bigint,d date) returns int language sql stable set search_path='' as $$
 select count(*)::int from hk.answer where member_id=m and day=d and ok and (at at time zone 'Asia/Tokyo')::time>='08:00' and (at at time zone 'Asia/Tokyo')::time<'16:00' $$;
create function hk.settle(f bigint,t timestamptz default now()) returns void language plpgsql set search_path='' as $$
declare j timestamp:=t at time zone 'Asia/Tokyo'; z date:=case when j::time>='16:00' then j::date else j::date-1 end; d date; u date; mx int; who text;
begin
 if (select upto from hk.family where id=f)>=z then return; end if;
 select upto into u from hk.family where id=f for update;
 if u>=z then return; end if;
 for d in select x::date from generate_series(u+1,z,interval '1 day') x where hk.school(x::date) loop
  select max(hk.noon(id,d)) into mx from hk.member where family_id=f;
  continue when coalesce(mx,0)=0 or not exists(select 1 from hk.member where family_id=f and hk.noon(id,d)<mx);
  select string_agg(name,'・' order by id) into who from hk.member where family_id=f and hk.noon(id,d)=mx;
  insert into hk.wind select id,d,case when hk.noon(id,d)=mx then mx else mx-hk.noon(id,d) end,case when hk.noon(id,d)=mx then null else who end from hk.member where family_id=f and (created_at at time zone 'Asia/Tokyo')::date<=d on conflict do nothing;
  update hk.member m set tw=least(100,m.tw+w.n) from hk.wind w where w.member_id=m.id and w.day=d and w.src is not null and m.family_id=f;
 end loop;
 update hk.family set upto=z where id=f;
end $$;

create or replace function hk.state(m bigint) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',r.id,'name',r.name,'w',r.w,'bone',r.pe-r.ps,'km',r.km,'seen',r.seen,'have',to_jsonb(r.have),'wear',r.wear,'yard',to_jsonb(r.yard),
  'sk',r.sk,'done',coalesce(r.sd=hk.today(),false),'tw',r.tw,
  'noon',case when hk.school(hk.today()) and hk.today()>(select upto from hk.family where id=r.family_id) then hk.noon(m,hk.today()) else 0 end,
  'sent',(select w.n from hk.wind w where w.member_id=m and w.day=hk.today() and w.src is null),
  'from',(select w.src from hk.wind w where w.member_id=m and w.src is not null order by w.day desc limit 1),
  'n',(select count(*) from hk.answer a where a.member_id=m and a.day=hk.today() and a.qid like 'x%'),
  'ans',(select coalesce(jsonb_object_agg(a.qid,a.pick),'{}') from hk.answer a where a.member_id=m)) from hk.member r where r.id=m $$;

create or replace function public.hk_me(p_token text,p_id bigint) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token);
begin
 if f is null then return '{"error":"family"}'; end if;
 if not exists(select 1 from hk.member where id=p_id and family_id=f) then return '{"error":"gone"}'; end if;
 perform hk.settle(f);
 return hk.state(p_id);
end $$;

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

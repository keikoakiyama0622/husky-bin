-- 家族の一覧に、勝った王様の番号（勝った順）を足す。ランキングに、その王様メダルを出す
create function hk.kings(m bigint) returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(k order by t),'[]') from (select substr(qid,3,2)::int k,max(at) t from hk.answer where member_id=m and ok and qid ~ '^x9[0-9]{4}$' group by 1 having count(*)>=3) z $$;

create or replace function public.hk_family(p_token text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare f bigint:=hk.fam(p_token);
begin
 if f is null then return '{"error":"family"}'; end if;
 return jsonb_build_object('list',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'w',m.w,'bone',m.pe-m.ps,'km',m.km,'have',to_jsonb(m.have),'wear',m.wear,'yard',to_jsonb(m.yard),'crown',hk.crown(m.id),'kings',hk.kings(m.id),
  'week',(select count(*) from hk.answer a where a.member_id=m.id and a.ok and a.day>=date_trunc('week',hk.today())::date)) order by m.id),'[]') from hk.member m where m.family_id=f));
end $$;

revoke all on all functions in schema hk from public;

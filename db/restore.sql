-- 1人の記録を、ある日の控えにもどす。:id と :day を入れる
update hk.member m set (w,pe,ps,km,seen,have,head,face,sk,sd)=(select b.w,b.pe,b.ps,b.km,b.seen,b.have,b.head,b.face,b.sk,b.sd from jsonb_populate_record(null::hk.member,(select data from hk.backup where member_id=:id and day=:day)) b) where m.id=:id;

-- 試験の家族（番号2）の見本。test/t6.js の前に、毎回これで作り直す
delete from hk.member where family_id=2;
insert into hk.member(family_id,name,w,pe,km,seen) values(2,'ゴール前',300,50,9990,9990),(2,'とちゅう',299,59,4420,4060),(2,'2しゅう',330,80,10900,10900),(2,'あかちゃん前',179,40,0,0),(2,'はじめて',0,0,0,0);

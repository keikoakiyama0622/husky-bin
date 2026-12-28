import json,math,re
SP='/tmp/claude-0/s/001923868667/scratchpad/';R='/home/user/husky-bin/'
D=[('札幌',1,43.06,141.35,'さあ出発！ 47都道府県ぜんぶを回って、那覇をめざす。',0),('函館',1,41.77,140.73,'五稜郭（ごりょうかく）は、空から見ると星の形のお城。'),('青森',2,40.82,140.74,'りんごの生産が日本一。りんごの帽子をもらった！'),('盛岡',3,39.70,141.15,'岩手県の広さは、北海道の次で2番目。四国4県の8割もある。'),('秋田',5,39.72,140.10,'大みそかの夜には、「なまはげ」がやってくる。',1),('仙台',4,38.27,140.87,'七夕まつりは8月。昔のこよみに合わせて、ひと月おくれ。'),('山形',6,38.24,140.36,'さくらんぼの生産が日本一。全国の約7割を作る。'),('福島',7,37.75,140.47,'広さは全国で3番目。海側と山側で、天気が大きくちがう。'),('新潟',15,37.90,139.02,'日本一長い信濃川が、ここで海に出る。'),('長野',20,36.65,138.18,'海のない県。となりの県の数は8つで、日本一多い。',3),('前橋',10,36.39,139.06,'群馬県は、つるが羽を広げたような形をしている。'),('宇都宮',9,36.57,139.88,'栃木県は、いちごの生産が日本一。'),('水戸',8,36.34,140.45,'茨城県には、日本で2番目に広い湖、霞ヶ浦がある。'),('千葉',12,35.60,140.12,'いちばん高い山でも408m。高い山のない県、日本一。'),('さいたま',11,35.86,139.65,'県庁のある市で、名前がひらがななのは、ここだけ。'),('東京',13,35.69,139.69,'人口は日本一。でも広さは、47都道府県で下から3番目。'),('横浜',14,35.45,139.64,'人口がいちばん多い市。東京23区は「市」ではない。'),('甲府',19,35.66,138.57,'北に八ヶ岳、南に富士山。ぐるっと山にかこまれた町。',2),('静岡',22,34.98,138.38,'日本一深い湾、駿河湾がある。深い所は約2500m。'),('名古屋',23,35.18,136.91,'お城の「しゃちほこ」は、火事をふせぐおまじない。'),('津',24,34.73,136.51,'県庁のある市で、名前が漢字1文字なのは、ここだけ。'),('岐阜',21,35.39,136.72,'鳥の「う」がアユをとる漁が、1300年以上続いている。'),('富山',16,36.70,137.21,'高さ3000mの山と、深さ1000mの海が、すぐ近くにある。'),('金沢',17,36.59,136.63,'日本の金ぱくは、99%がここで作られる。'),('福井',18,36.07,136.22,'日本製のメガネのフレームは、9割以上が福井県生まれ。'),('大津',25,35.00,135.87,'琵琶湖の水は、京都や大阪の水道にも使われている。'),('京都',26,35.02,135.76,'平安京ができた794年から、1000年以上も都だった。'),('奈良',29,34.69,135.83,'京都より前の都。大仏の高さは約15m、ビルの5階くらい。'),('和歌山',30,34.23,135.17,'うめの生産が日本一。',4),('大阪',27,34.69,135.52,'人口は3番目に多いのに、広さは2番目に小さい。'),('神戸',28,34.69,135.18,'兵庫県は、日本海と瀬戸内海、2つの海に面している。'),('鳥取',31,35.50,134.24,'砂丘は「さばく」ではない。雨も雪も、たくさんふる。'),('松江',32,35.47,133.05,'昔の10月は、全国の神様が島根県の出雲に集まる月とされた。'),('岡山',33,34.66,133.93,'雨のふる日が少なくて、「晴れの国」とよばれる。'),('高松',37,34.34,134.04,'香川県は、日本でいちばん小さい県。'),('徳島',36,34.07,134.56,'鳴門のうず潮は、大きいと直径20mにもなる。'),('高知',39,33.56,133.53,'森の割合が日本一。県の8割以上が森。',5),('松山',38,33.84,132.77,'夏目漱石の小説「坊っちゃん」の舞台になった町。'),('広島',34,34.40,132.46,'海の「かき」の生産が日本一。もみじをもらった！'),('山口',35,34.19,131.47,'九州との間の海は、いちばんせまい所で約650mしかない。'),('福岡',40,33.61,130.42,'東京より、韓国のソウルのほうが近い。'),('佐賀',41,33.25,130.30,'日本で初めて、磁器のお皿が作られた。有田焼が有名。'),('長崎',42,32.74,129.87,'江戸時代、オランダとの貿易は「出島」だけで行われた。'),('熊本',43,32.79,130.74,'阿蘇山の大きなくぼ地の中には、町も田んぼも電車もある。'),('大分',44,33.24,131.61,'温泉のわき出す量が、日本一。'),('宮崎',45,31.91,131.42,'きゅうりの生産が日本一。'),('鹿児島',46,31.56,130.56,'桜島は、もとは島。1914年のふん火で、陸とつながった。'),('那覇',47,26.21,127.68,'ゴール！ ここからは、台湾のほうが鹿児島より近い。')]
assert len(D)==48 and {d[1] for d in D}==set(range(1,48))
s=open(R+'art.js').read()
OLD={'札幌':(254,56),'仙台':(245,154),'福岡':(65,250),'鹿児島':(68,291),'那覇':(19,402),'高知':(119,251),'東京':(225,207),'青森':(243,102)}
m=lambda la:math.log(math.tan(math.pi/4+math.radians(la)/2))
def fit(p):
    n=len(p);mx=sum(a for a,_ in p)/n;my=sum(b for _,b in p)/n;k=sum((a-mx)*(b-my) for a,b in p)/sum((a-mx)**2 for a,_ in p);return k,my-k*mx
c={d[0]:d for d in D};ax,bx=fit([(c[n][3],v[0]) for n,v in OLD.items()]);ay,by=fit([(m(c[n][2]),v[1]) for n,v in OLD.items()])
pr=lambda lo,la:(ax*lo+bx+(228 if la<29 else 0),ay*m(la)+by+(-72 if la<29 else 22)) # 奄美・沖縄は右下のわくへ
print('ずれ',{n:tuple(round(a-b,1) for a,b in zip(pr(c[n][3],c[n][2]),v)) for n,v in OLD.items()})
def hv(a,b):
    p,q=math.radians(a[2]),math.radians(b[2]);x=math.sin((q-p)/2)**2+math.cos(p)*math.cos(q)*math.sin(math.radians(b[3]-a[3])/2)**2;return 12742*math.asin(math.sqrt(x))
L=[hv(a,b) for a,b in zip(D,D[1:])];km=[0]
# 最初の函館は150km。ほかは近さに合わせ、450kmを上限にして、全部で1万kmにする
leg=lambda k:[150]+[min(450,100+k*l) for l in L[1:]]
lo,hi=0,5
for _ in range(60):
    k=(lo+hi)/2
    if sum(leg(k))<10000:lo=k
    else:hi=k
for l in leg(k):km.append(km[-1]+l)
km=[round(x/10)*10 for x in km];km[-1]=10000
print('直線',round(sum(L)),'倍',round(k,2),'区間',min(b-a for a,b in zip(km,km[1:])),max(b-a for a,b in zip(km,km[1:])))
G=json.load(open(SP+'jp.geojson'))['features']
def dp(P,e):
    if len(P)<3:return P
    (x1,y1),(x2,y2)=P[0],P[-1];d=math.hypot(x2-x1,y2-y1) or 1e-9;b,i=max((abs((x2-x1)*(y1-y)-(x1-x)*(y2-y1))/d if d>1e-6 else math.hypot(x-x1,y-y1),i) for i,(x,y) in enumerate(P[1:-1],1))
    return [P[0],P[-1]] if b<e else dp(P[:i+1],e)[:-1]+dp(P[i:],e)
area=lambda P:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1])))/2
import sys;sys.setrecursionlimit(9999);JP=[None]*47
for f in G:
    g=f['geometry'];C=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']];o=[]
    for p in C:
        lo,la=p[0][0][:2]
        if la<24 or lo>146.2 or lo<126.5 or (f['properties']['id']==13 and la<34.9):continue
        P=[pr(*q[:2]) for q in p[0]]
        o.append((area(P),P))
    o.sort(key=lambda t:-t[0]);t=''
    for i,(A,P) in enumerate(o):
        if i and A<2.5:continue
        h=len(P)//2;Q=dp(P[:h+1],.45)[:-1]+dp(P[h:],.45)[:-1]
        if len(Q)>2:t+='M'+'L'.join(f'{x:.1f} {y:.1f}'.replace('.0','') for x,y in Q)+'Z'
    JP[f['properties']['id']-1]=t
assert all(JP);PN=[None]*47
for f in G:PN[f['properties']['id']-1]=f['properties']['nam_ja']
tb=[]
for d,K in zip(D,km):
    x,y=pr(d[3],d[2]);tb.append([d[0],K,round(x),round(y),d[4],d[5] if len(d)>5 else None,d[1]-1])
if 'const PREF=' not in s:
    s=re.sub(r"^const TB=\[\[.*\]\];$",'@TB@',s,flags=re.M);s=re.sub(r"^const JP='.*$",'@JP@',s,flags=re.M)
else:
    s=re.sub(r"// 旅の街.*\nconst TB=\[\[.*\]\];",'@TB@',s);s=re.sub(r"const PREF=.*\nconst JP=\[.*\];",'@JP@',s)
assert '@TB@' in s and '@JP@' in s
j=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
s=s.replace('@TB@','// 旅の街：[街,道のりkm,x,y,一言,日本犬の番号,都道府県の番号]。km は寄り道の分もふくむ\nconst TB='+j(tb)+';').replace('@JP@','const PREF='+j(PN)+';\nconst JP='+j(JP)+';')
ix={t[0]:i for i,t in enumerate(tb)}
for n,t in (('りんご帽','青森'),('しゃちほこ','名古屋'),('もみじ','広島'),('南国の花','那覇')):s,q=re.subn(rf"(n:'{n}',s:'h',t:)\d+",rf"\g<1>{ix[t]}",s);assert q==1
open(R+'art.js','w').write(s);print('おみやげkm',[km[ix[t]] for t in('青森','名古屋','広島','那覇')]);print([(t[0],t[1]) for t in tb]);print(len(j(JP)));A=[tuple(map(float,q.split())) for t in JP for q in re.split('[MLZ]+',t) if q];print('範囲',min(a[0] for a in A),max(a[0] for a in A),min(a[1] for a in A),max(a[1] for a in A));B=[a for a in A if a[0]>220 and a[1]>255];print('わく',min(a[0] for a in B),max(a[0] for a in B),min(a[1] for a in B),max(a[1] for a in B))

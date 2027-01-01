import json,math,re
R={r['c']:r for r in json.load(open('route.json')) if r.get('c')}
R['GQ']['ll']=[1.59,10.82]
def d(a,b):
    J=math.pi/180;p,l=a;q,m=b
    return 6371*2*math.asin(math.sqrt(min(1,math.sin((q-p)*J/2)**2+math.cos(p*J)*math.cos(q*J)*math.sin((m-l)*J/2)**2)))
S=[];AN=[]
for ln in open('stops.txt'):
    f=ln.rstrip('\n').split('|')
    if f[0][0]=='>': n,ll,c,cap,t,a=f[0][1:],(float(f[1]),float(f[2])),'','',f[3],f[4:5]
    elif f[0]=='=': n,ll,c,cap,t,a=f[1],(float(f[2]),float(f[3])),'','',f[4],[]
    else: c,n,cap,t=f[:4];a=f[4:5];ll=tuple(R[c]['ll'])
    if a: AN.append(a[0])
    S.append([n,0,ll[0],ll[1],c,cap,t,AN.index(a[0]) if a else None])
cs=[s[4] for s in S if s[4]];print('国',len(cs),len(set(cs)),'足りない',set(R)-set(cs),'寄り道',len(S)-len(cs)-1,'動物',len(AN),len(set(AN)))
p=(26.21,127.68);km=0;big=[]
for s in S:
    l=d(p,(s[2],s[3]));v=math.sqrt(196+km/90);h=l/v;km+=max(1,round(l));s[1]=km;p=(s[2],s[3])
    if h>30: big.append(f"{s[0]}{h:.0f}")
    if len(s[6])>42: print('長い',len(s[6]),s[0],s[6])
print('全長',km,'長い区間',big)
json.dump(S,open('stops.json','w'),ensure_ascii=False);json.dump(AN,open('animals.json','w'),ensure_ascii=False);print(AN)

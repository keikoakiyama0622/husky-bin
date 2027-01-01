const fs=require('fs'),tc=require('topojson-client'),ts=require('topojson-simplify'),W=require('world-countries');
let t=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
t=ts.presimplify(t);const q=+process.argv[2]||0.06;t=ts.simplify(t,q);t=ts.filter(t,ts.filterWeight(t,q*1.0));
const num={};W.forEach(c=>num[c.ccn3]=c.cca2);const F=tc.feature(t,t.objects.countries).features,S=JSON.parse(fs.readFileSync('/home/user/juken/world/stops.json')),ok=new Set(S.map(s=>s[4]).filter(Boolean));
const X=l=>Math.round(((l+27)%360+360)%360*10)/1,Y=a=>Math.round((1.25*Math.log(Math.tan(Math.PI/4+.4*a*Math.PI/180))*-180/Math.PI+110)*10);
const out={};let pts=0;
for(const f of F){let id=num[f.id]||(f.properties.name==='Kosovo'?'XK':'');if(f.properties.name==='Antarctica'||!f.geometry)continue;if(!ok.has(id)&&id!=='JP')id='_';
 const P=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;let d='';
 for(const p of P)for(const r of p){let x0=null,A=[];for(const[lo,la]of r){let x=Math.round((lo+27)*10);if(x0!=null){while(x-x0>1800)x-=3600;while(x-x0<-1800)x+=3600}x0=x;const y=Y(la);if(!A.length||A.at(-1)[0]!==x||A.at(-1)[1]!==y)A.push([x,y])}
  const c=A.reduce((s,a)=>s+a[0],0)/A.length,sh=c<0?3600:c>=3600?-3600:0;if(A.length<4)continue;pts+=A.length;d+=`M${A[0][0]+sh} ${A[0][1]}l`+A.slice(1,-1).map((a,i)=>`${a[0]-A[i][0]} ${a[1]-A[i][1]}`).join(' ').replace(/ -/g,'-')+'z'}
 if(d)out[id]=(out[id]||'')+d}
console.log(q,'点',pts,'字',JSON.stringify(out).length,'形なし',[...ok].filter(k=>!out[k]).join());fs.writeFileSync('wm.json',JSON.stringify(out));

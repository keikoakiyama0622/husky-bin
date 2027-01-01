// world.js と flags/ を作る
const fs=require('fs'),D='/home/user/juken/world/',R='/home/user/husky-bin/',SC='/tmp/claude-0/s/001923868667/scratchpad/w/';
const S=JSON.parse(fs.readFileSync(D+'stops.json')),A=JSON.parse(fs.readFileSync(D+'animals.json')),M=JSON.parse(fs.readFileSync(SC+'wm.json'));
const X=l=>Math.round(((l+27)%360+360)%360*10),Y=a=>Math.round((1.25*Math.log(Math.tan(Math.PI/4+.4*a*Math.PI/180))*-180/Math.PI+110)*10);
const W=[['那覇',0,X(127.68),Y(26.21),'','','',null],...S.map(s=>[s[0],s[1],X(s[3]),Y(s[2]),s[4].toLowerCase(),s[5],s[6],s[7]])];
const m={};for(const k in M)m[k.toLowerCase()]=M[k];
fs.writeFileSync(R+'world.js',`// 世界の旅（那覇に着いた人から）。juken/world の build.js で作った。順番と道のりは、公開したら変えない
// WD：[名前,那覇からの道のりkm,地図x,y,国の番号（寄り道は''）,首都,一言,動物の番号]。地図の形は world-atlas（Natural Earth、ISC）、国旗は flag-icons（MIT）
const WD=[
${W.map(w=>JSON.stringify(w)).join(',\n')}
];
const ANN=${JSON.stringify(A)};
const WMAP=${JSON.stringify(m)};
`+fs.readFileSync(D+'animals.js','utf8'));
fs.mkdirSync(R+'flags',{recursive:true});let t=0,big=[];for(const w of W)if(w[4]){const b=fs.readFileSync(SC+`node_modules/flag-icons/flags/4x3/${w[4]}.svg`);t+=b.length;if(b.length>60000)big.push(w[0]+b.length);fs.writeFileSync(R+`flags/${w[4]}.svg`,b)}
console.log(W.length,'国旗',t,big.join(),'world.js',fs.statSync(R+'world.js').size,W[1],Y(84),Y(-57))

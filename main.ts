import{readdirSync,readFileSync,writeFileSync,mkdirSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const[V,M,D,R,H,A,J]='#VALUE! #NUM! #DIV/0! #REF! #N/A #NAME? #CIRC!'.split(' ').map(e=>({e})),E=v=>v&&typeof v=='object'&&'e'in v;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const type=v=>typeof v=='number'?0:typeof v=='string'?1:2;
function N(v){if(v===null||type(v)==0||typeof v=='boolean')return+v;if(E(v))return v;const m=NT.exec(v);return m?parseFloat(m[1])*(m[2]?.01:1):V}
const S=v=>typeof v=='string'?v:v===null?'':typeof v=='boolean'?String(v).toUpperCase():E(v)?v:String(+v.toPrecision(15));
function B(v){if(E(v)||typeof v=='boolean')return v;if(typeof v=='number')return v!==0;if(v===null)return false;const s=v.toLowerCase();return s=='true'?true:s=='false'?false:V}
const W=v=>{const n=N(v);return E(n)?n:Math.trunc(n)},K=n=>Number.isFinite(n)?n:M;
function C(a,b){if(a===null)a=[0,'',false][type(b)];if(b===null)b=[0,'',false][type(a)];const r=type(a),q=type(b);if(r!=q)return r<q?-1:1;if(r==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0}
const coord=s=>[s.charCodeAt(0)-64,+s.slice(1)],{min,max,pow,floor}=Math;
function lex(s){const a=[];TR.lastIndex=0;let m;while(m=TR.exec(s)){const[,n,q,r,w,o]=m;if(r){const p=r.replace(/\$/g,'').split(':'),[c,i]=coord(p[0]);if(p.length==1)a.push(['r',c,i]);else{const[d,j]=coord(p[1]);a.push(['g',min(c,d),min(i,j),max(c,d),max(i,j)])}}else a.push(n?['n',+n]:q?['n',q.slice(1,-1).replace(/""/g,'"')]:o||['w',w.toUpperCase()])}return a}
let T,P;
const BP={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function parse(s){T=lex(s);P=0;return X(0)}
function X(m){let a=U(),o,p;while((p=BP[o=T[P]])>=m){P++;a=['b',o,a,X(p+1)]}return a}
function U(){const o=T[P];if(o==='+'||o==='-'){P++;return['u',o,U()]}let a=atom();while(T[P]==='%'){P++;a=['p',a]}return a}
function atom(){const t=T[P++];if(t==='('){const a=X(0);P++;return a}const[k,w]=t;if(k==='w'){if(w==='TRUE'||w==='FALSE')return['n',w==='TRUE'];if(T[P]==='('){P++;const a=[];if(T[P]!==')')do{a.push(X(0))}while(T[P]===','&&++P);P++;return['c',w,a]}return t}if(k==='n'||k==='r'||k==='g')return t;throw 0}
const rg=n=>n[0]==='r'||n[0]==='g';
function*keys([,c,r,d=c,s=r]){for(;r<=s;r++)for(let i=c;i<=d;i++)yield i*1000+r}
function*refs(n){if(Array.isArray(n))if(rg(n))yield*keys(n);else for(const x of n)yield*refs(x)}
let cells;
function val(k){const c=cells.get(k);return !c?null:c[3]?J:c[0]&&!c[2]?(c[1]=ev(c[0]),c[2]=1,c[1]):c[1]}
function ev([k,a,b,c]){switch(k){case'n':return a;case'r':return val(a*1000+b);case'g':return V;case'w':return A;case'p':{const v=N(ev(a));return E(v)?v:v/100}case'u':{if(a==='+')return ev(b);const v=N(ev(b));return E(v)?v:v===0?0:-v}case'b':return bin(a,b,c);case'c':return F[a]?F[a](b):A}}
function bin(o,a,b){const x=ev(a);if(E(x))return x;const y=ev(b);if(E(y))return y;if(o==='&')return S(x)+S(y);if(BP[o]===1){const c=C(x,y);return{'=':c===0,'<>':c!==0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o]}const u=N(x);if(E(u))return u;const v=N(y);if(E(v))return v;return o==='/'&&v===0||o==='^'&&u===0&&v<0?D:o==='^'&&u===0&&v===0?M:K(o==='+'?u+v:o==='-'?u-v:o==='*'?u*v:o==='/'?u/v:pow(u,v))}
function*vs(a){for(const x of a)if(rg(x)){for(const k of keys(x))yield[val(k),1]}else yield[ev(x),0]}
function agg(a,t){const n=[];for(let[v,r]of vs(a)){if(E(v))return v;if(r){if(typeof v=='number')n.push(v)}else{v=N(v);if(E(v))return v;n.push(v)}}if(t>=2)return n.length?(t===2?min:max)(...n):0;if(t&&!n.length)return D;let s=0;for(const v of n)s+=v;return K(t?s/n.length:s)}
function find(v,l,t){let i=-1,b=-1;for(const c of l){i++;if(c===null||E(c)||typeof c!==typeof v)continue;const d=C(c,v);if(t===0){if(!d)return i}else if(t*d<=0)b=i;else break}return b}
const ar=(l,h,f)=>a=>a.length<l||a.length>h?V:f(a);
function lookup(a,z){const v=ev(a[0]);if(E(v))return v;if(v===null)return H;if(!rg(a[1]))return V;const[,c,r,d=c,s=r]=a[1];let t=1,k;
if(z){k=W(ev(a[2]));if(E(k))return k;if(a.length>3){const p=B(ev(a[3]));if(E(p))return p;t=+p}if(k<1)return V;if(k>d-c+1)return R}else{if(a.length>2){t=W(ev(a[2]));if(E(t))return t;t=t===0?0:t>0?1:-1}if(s>r&&d>c)return H}
const i=find(v,[...keys(['g',c,r,z?c:d,s])].map(val),t);return i<0?H:z?val((c+k-1)*1000+r+i):i+1}
const UTC=Date.UTC,base=UTC(1899,11,30),day=864e5,range=s=>s<61||s>2958465;
function datepart(a,k){const n=N(ev(a[0]));if(E(n))return n;const s=floor(n);if(range(s))return M;const d=new Date(base+s*day);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
function side(a,l){const s=S(ev(a[0]));if(E(s))return s;const n=a.length>1?W(ev(a[1])):1;return E(n)?n:n<0?V:l?s.slice(0,n):n===0?'':s.slice(-n)}
const F={__proto__:null,
SUM:a=>agg(a,0),AVERAGE:a=>agg(a,1),MIN:a=>agg(a,2),MAX:a=>agg(a,3),
COUNT(a){let n=0;for(const[v,r]of vs(a))if(typeof v=='number'||!r&&(typeof v=='boolean'||typeof v=='string'&&!E(N(v))))n++;return n},
IF:ar(2,3,a=>{const c=B(ev(a[0]));return E(c)?c:c?ev(a[1]):a.length>2?ev(a[2]):false}),
VLOOKUP:ar(3,4,a=>lookup(a,1)),MATCH:ar(2,3,a=>lookup(a,0)),
INDEX:ar(2,3,a=>{const t=a[0];if(!rg(t))return V;const[,c,r,d=c,s=r]=t;let i=W(ev(a[1])),j=1;if(E(i))return i;if(a.length===3){j=W(ev(a[2]));if(E(j))return j}else if(s===r&&d>c){j=i;i=1}return i<1||j<1?V:i>s-r+1||j>d-c+1?R:val((c+j-1)*1000+r+i-1)}),
CONCAT(a){let s='';for(const[v]of vs(a)){if(E(v))return v;s+=S(v)}return s},
LEFT:ar(1,2,a=>side(a,1)),RIGHT:ar(1,2,a=>side(a,0)),
LEN:ar(1,1,a=>{const s=S(ev(a[0]));return E(s)?s:s.length}),
DATE:ar(3,3,a=>{const o=[];for(const x of a){const n=W(ev(x));if(E(n))return n;o.push(n)}const[y,m,d]=o;if(y<1900||y>9999)return M;const s=(UTC(y,m-1,d)-base)/day;return range(s)?M:s}),
YEAR:ar(1,1,a=>datepart(a,0)),MONTH:ar(1,1,a=>datepart(a,1)),DAY:ar(1,1,a=>datepart(a,2))
};
const fmt=v=>E(v)?v.e:typeof v=='boolean'?String(v).toUpperCase():typeof v=='string'?JSON.stringify(v):v===null?'0':String(v);
for(const id of readdirSync(I).sort()){
cells=new Map();
for(const line of readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n'))if(line){const i=line.indexOf('\t'),r=line.slice(0,i),v=line.slice(i+1),[c,n]=coord(r);cells.set(c*1000+n,v[0]==='='?[parse(v.slice(1))]:[null,v[0]==="'"?v.slice(1):v==='TRUE'?true:v==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(v)?+v:v])}
const color=new Map(),stk=[];
function dfs(k){color.set(k,1);stk.push(k);for(const r of refs(cells.get(k)[0]))if(cells.get(r)?.[0]){if(color.get(r)===1){for(let i=stk.indexOf(r);i<stk.length;)cells.get(stk[i++])[3]=1}else if(!color.has(r))dfs(r)}stk.pop();color.set(k,2)}
for(const[k,c]of cells)if(c[0]&&!color.has(k))dfs(k);
let out='';for(const[k,c]of cells)if(c[0])out+=String.fromCharCode(64+(k/1000|0))+k%1000+'\t'+fmt(val(k))+'\n';
mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',out)
}

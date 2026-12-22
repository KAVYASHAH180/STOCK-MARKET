(function(g){
const sma=(a,n)=>a.map((_,i)=>i<n-1?null:a.slice(i-n+1,i+1).reduce((s,x)=>s+x,0)/n);
// Exponential average seeded with a simple average; k=1/n gives Wilder smoothing
function ema(a,n,k=2/(n+1)){const o=Array(a.length).fill(null);let s=a.findIndex(x=>x!=null);if(s<0||a.length-s<n)return o;
 let v=a.slice(s,s+n).reduce((p,x)=>p+x,0)/n;o[s+n-1]=v;for(let i=s+n;i<a.length;i++)o[i]=v=a[i]*k+v*(1-k);return o;}
function bollinger(c,n=20,m=2){const mid=sma(c,n);const d=mid.map((u,i)=>u==null?null:m*Math.sqrt(c.slice(i-n+1,i+1).reduce((s,x)=>s+(x-u)**2,0)/n));
 return{mid,up:mid.map((u,i)=>u==null?null:u+d[i]),lo:mid.map((u,i)=>u==null?null:u-d[i])};}
function rsi(c,n=14){const ch=c.slice(1).map((x,i)=>x-c[i]);const u=ema(ch.map(x=>Math.max(x,0)),n,1/n),d=ema(ch.map(x=>Math.max(-x,0)),n,1/n);
 return[null,...u.map((x,i)=>x==null?null:d[i]===0?(x===0?50:100):100-100/(1+x/d[i]))];}
function macd(c){const f=ema(c,12),s=ema(c,26),line=c.map((_,i)=>s[i]==null?null:f[i]-s[i]);return{line,signal:ema(line,9)};}
function atr(b,n=14){return ema(b.map((x,i)=>i?Math.max(x.high-x.low,Math.abs(x.high-b[i-1].close),Math.abs(x.low-b[i-1].close)):x.high-x.low),n,1/n);}
function vwap(b){let day,pv=0,v=0;return b.map(x=>{const d=x.ts.slice(0,10);if(d!==day){day=d;pv=v=0;}pv+=(x.high+x.low+x.close)/3*x.volume;v+=x.volume;return v?pv/v:null;});}
const api={sma,ema,bollinger,rsi,macd,atr,vwap};
if(typeof module!=='undefined')module.exports=api;else g.Ind=api;
})(this);

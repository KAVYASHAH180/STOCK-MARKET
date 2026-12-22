// Sector momentum rules ported from sector_momentum_scanner.py
const I=require('./indicators');
const median=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
module.exports=function scan(stocks){ // [{symbol,sector,bars}]
 const ok=stocks.filter(s=>{if(s.bars.length<60)return false;const c=s.bars.at(-1).close;
  return c>=20&&c<=10000&&s.bars.slice(-20).reduce((p,b)=>p+b.volume,0)/20>=100000;});
 for(const s of ok){s.close=s.bars.at(-1).close;s.ret=s.close/s.bars.at(-16).close-1;}
 const by={};for(const s of ok)(by[s.sector]??=[]).push(s);
 const sectors=Object.entries(by).filter(([,l])=>l.length>=3).map(([name,l])=>({name,ret:median(l.map(s=>s.ret))})).sort((a,b)=>b.ret-a.ret).slice(0,3);
 const rows=sectors.flatMap(sec=>by[sec.name]).flatMap(s=>{
  const sma50=I.sma(s.bars.map(b=>b.close),50).at(-1),atr=I.atr(s.bars).at(-1);
  if(!(s.close>sma50&&s.ret>0))return [];
  const stop=sma50,risk=s.close-stop,t1=s.close+1.5*atr,t2=s.close+3*atr;
  return [{symbol:s.symbol,sector:s.sector,ret:s.ret,close:s.close,stop,t1,passes:(t1-s.close)/risk>=1.5&&(t2-s.close)/risk>=2&&risk/s.close<=0.12}];
 }).sort((a,b)=>b.passes-a.passes||b.ret-a.ret);
 return {sectors,rows,checked:ok.length};
};

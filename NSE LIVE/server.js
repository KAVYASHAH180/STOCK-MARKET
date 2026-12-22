const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
try{for(const l of fs.readFileSync(path.join(__dirname,'.env'),'utf8').split(/\r?\n/)){const m=l.match(/^(\w+)=(.*)$/);if(m)process.env[m[1]]??=m[2].trim();}}catch{}
const scan=require('./scan');
const TOKEN=process.env.UPSTOX_TOKEN,API='https://api.upstox.com/v3';
if(!TOKEN){console.error('Add UPSTOX_TOKEN=... to a .env file (see README).');process.exit(1);}
let list;
async function instruments(){
 if(list)return list;
 const r=await fetch('https://assets.upstox.com/market-quote/instruments/exchange/NSE.json.gz');
 if(!r.ok)throw Error('Could not download the NSE instrument list');
 return list=JSON.parse(zlib.gunzipSync(Buffer.from(await r.arrayBuffer()))).filter(x=>x.segment==='NSE_INDEX'||(x.segment==='NSE_EQ'&&x.instrument_type==='EQ'))
  .map(x=>({key:x.instrument_key,symbol:x.trading_symbol,name:x.name}));
}
async function upstox(u){
 const r=await fetch(API+u,{headers:{Accept:'application/json',Authorization:'Bearer '+TOKEN},signal:AbortSignal.timeout(10000)});
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(j.errors?.[0]?.message||'Upstox error '+r.status);
 return j.data;
}
// timeframe: [unit, interval, days of history]
const TF={'1m':['minutes',1,6],'5m':['minutes',5,25],'15m':['minutes',15,28],'1h':['hours',1,85],'1D':['days',1,1000]};
async function candles(key,tf){
 const [unit,n,days]=TF[tf]||TF['1D'],k=encodeURIComponent(key);
 const day=t=>new Date(t+19800000).toISOString().slice(0,10),now=Date.now();
 const [old,today]=await Promise.all([upstox(`/historical-candle/${k}/${unit}/${n}/${day(now)}/${day(now-days*864e5)}`),upstox(`/historical-candle/intraday/${k}/${unit}/${n}`)]);
 const m=new Map();for(const c of [...old.candles,...today.candles])m.set(c[0],{ts:c[0],open:c[1],high:c[2],low:c[3],close:c[4],volume:c[5]});
 return [...m.values()].sort((a,b)=>Date.parse(a.ts)-Date.parse(b.ts));
}
let job={state:'idle'};
async function runScan(){
 job={state:'running',done:0,total:0};
 try{
  const [head,...lines]=fs.readFileSync(path.join(__dirname,'nifty500.csv'),'utf8').trim().split(/\r?\n/);
  const h=head.split(','),si=h.indexOf('Symbol'),ii=h.indexOf('Industry');
  const keys=new Map((await instruments()).map(x=>[x.symbol,x.key]));
  const day=t=>new Date(t+19800000).toISOString().slice(0,10),now=Date.now(),stocks=[];job.total=lines.length;
  for(const line of lines){const c=line.split(','),symbol=c[si].trim(),key=keys.get(symbol);
   if(key)try{const d=await upstox(`/historical-candle/${encodeURIComponent(key)}/days/1/${day(now)}/${day(now-150*864e5)}`);
    stocks.push({symbol,sector:c[ii].trim(),bars:d.candles.map(x=>({ts:x[0],high:x[2],low:x[3],close:x[4],volume:x[5]})).reverse()});}catch{}
   job.done++;await new Promise(r=>setTimeout(r,150));}
  const asof=stocks.map(s=>s.bars.at(-1)?.ts.slice(0,10)||'').sort().at(-1);
  const fresh=stocks.filter(s=>s.bars.at(-1)?.ts.startsWith(asof));
  if(fresh.length<lines.length*0.9)throw Error(`Only ${fresh.length} of ${lines.length} stocks had data for ${asof}. Scan stopped.`);
  job={state:'done',asof,loaded:fresh.length,total:lines.length,...scan(fresh)};
 }catch(e){job={state:'error',error:e.message};}
}
const files={'/':['index.html','text/html'],'/indicators.js':['indicators.js','text/javascript']};
http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://x'),q=url.searchParams;
 const send=(c,b,t='application/json')=>{res.writeHead(c,{'Content-Type':t+';charset=utf-8','Cache-Control':'no-store'});res.end(b);};
 try{
  const f=files[url.pathname];if(f)return send(200,fs.readFileSync(path.join(__dirname,f[0])),f[1]);
  if(url.pathname==='/api/search'){const s=(q.get('q')||'').toUpperCase();const l=await instruments();
   return send(200,JSON.stringify([...l.filter(x=>x.symbol.toUpperCase().startsWith(s)),...l.filter(x=>!x.symbol.toUpperCase().startsWith(s)&&x.name.toUpperCase().includes(s))].slice(0,15)));}
  if(url.pathname==='/api/candles')return send(200,JSON.stringify(await candles(q.get('key'),q.get('tf'))));
  if(url.pathname==='/api/quote'){const d=await upstox('/market-quote/ltp?instrument_key='+encodeURIComponent(q.get('key')));
   const x=Object.values(d)[0];if(!x)throw Error('No quote returned');return send(200,JSON.stringify(x));}
  if(url.pathname==='/api/sectors'){if(q.get('start')&&job.state!=='running')runScan();return send(200,JSON.stringify(job));}
  send(404,'{}');
 }catch(e){send(502,JSON.stringify({error:e.message}));}
}).listen(3000,'127.0.0.1',()=>console.log('Open http://localhost:3000'));

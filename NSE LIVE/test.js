const a=require('assert'),I=require('./indicators');
const near=(x,y)=>a(Math.abs(x-y)<1e-6,x+' != '+y);
near(I.sma([1,2,3,4,5],5)[4],3);
near(I.ema([1,2,3,4],3)[3],3);
near(I.bollinger([...Array(20).keys()]).up[19],9.5+2*Math.sqrt(33.25));
near(I.rsi([...Array(30).keys()])[29],100);
near(I.rsi(Array(30).fill(5))[29],50);
near(I.vwap([{ts:'d',high:12,low:9,close:9,volume:5}])[0],10);
console.log('indicator checks passed');

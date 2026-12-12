export type Q = { s: string; n: string; last: number; o: number; pct: number; h: number[] };
type Pair = [string, string];
export const G: Record<string, Pair[]> = {
  india: [['^NSEI','NIFTY 50'],['^BSESN','SENSEX'],['^NSEBANK','NIFTY BANK'],['^CNXIT','NIFTY IT'],['^INDIAVIX','INDIA VIX']],
  world: [['^GSPC','S&P 500'],['^IXIC','Nasdaq'],['^DJI','Dow Jones'],['^FTSE','FTSE 100'],['^N225','Nikkei 225'],['^HSI','Hang Seng']],
  fx: [['INR=X','USD/INR'],['EURINR=X','EUR/INR'],['JPY=X','USD/JPY']],
  com: [['GC=F','Gold'],['CL=F','Crude WTI'],['SI=F','Silver']],
  crypto: [['BTC-USD','Bitcoin'],['ETH-USD','Ethereum']],
};
export const ALL: Pair[] = Object.values(G).flat();
export const NAME: Record<string, string> = Object.fromEntries(ALL);
export const f = (n: number, d = 2) => (n ?? 0).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
export const sg = (n: number) => (n >= 0 ? '+' : '') + f(n);
export const cl = (n: number) => (n >= 0 ? 'up' : 'dn');
export type Ev = { cat: string; country: string; city: string; text: string; lat: number; lon: number; t: string };
export const CATCOL: Record<string, string> = { Diplomacy:'#a06bff', Strategic:'#3aa8ff', Explosions:'#ff3fa0', Elections:'#2fd072', Maritime:'#35d0ff', Crisis:'#00e0ff', Protests:'#f5d000', Conflict:'#ff4d4d' };
export const LAND: number[][][] = [
[[-168,66],[-140,70],[-95,72],[-80,68],[-62,60],[-55,50],[-70,44],[-76,35],[-81,25],[-97,26],[-97,19],[-88,16],[-83,9],[-78,8],[-90,14],[-105,20],[-117,32],[-124,40],[-125,50],[-140,60]],
[[-78,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-55,-35],[-66,-45],[-72,-54],[-75,-45],[-71,-20],[-81,-5]],
[[-10,36],[-9,43],[-2,48],[-5,50],[5,53],[8,57],[5,62],[15,69],[30,71],[40,66],[30,55],[40,47],[28,41],[22,37],[12,38],[3,43]],
[[-17,21],[-10,35],[10,37],[32,31],[43,12],[51,11],[40,-5],[40,-15],[33,-26],[20,-35],[12,-17],[9,4],[-8,4],[-17,14]],
[[28,41],[36,36],[34,28],[43,13],[52,16],[58,24],[72,20],[77,8],[88,22],[98,16],[103,2],[108,12],[110,20],[122,30],[122,40],[130,42],[142,52],[160,58],[180,66],[140,72],[100,77],[60,70],[40,66],[40,47]],
[[114,-22],[130,-12],[142,-11],[153,-26],[146,-39],[135,-35],[115,-34]],
[[-55,60],[-20,70],[-30,83],[-60,80]],[[130,31],[141,36],[142,44],[136,36]],
];

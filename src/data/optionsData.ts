import { OptionChainData, OptionStrike } from '../types/options';

export function generateOptionChain(symbol: string, spotPrice: number, lotSize: number = 25): OptionChainData {
  const step = spotPrice > 40000 ? 100 : spotPrice > 10000 ? 50 : spotPrice > 2000 ? 20 : spotPrice > 500 ? 10 : 5;
  const atmStrike = Math.round(spotPrice / step) * step;
  
  const strikes: OptionStrike[] = [];
  const strikeCount = 13; // 6 ITM, 1 ATM, 6 OTM
  
  let totalCallOI = 0;
  let totalPutOI = 0;

  for (let i = -strikeCount; i <= strikeCount; i++) {
    const strike = atmStrike + i * step;
    const distanceFromAtm = (strike - spotPrice) / step;
    
    // Realistic Call & Put pricing and OI simulation based on distance from ATM
    const callIntrinsic = Math.max(0, spotPrice - strike);
    const putIntrinsic = Math.max(0, strike - spotPrice);
    
    const timeValue = Math.max(5, (spotPrice * 0.012) * Math.exp(-Math.abs(distanceFromAtm) * 0.15));
    const callLTP = parseFloat((callIntrinsic + timeValue).toFixed(2));
    const putLTP = parseFloat((putIntrinsic + timeValue).toFixed(2));
    
    const callIV = parseFloat((12.5 + Math.abs(distanceFromAtm) * 0.4 + (distanceFromAtm > 0 ? 0.8 : -0.2)).toFixed(2));
    const putIV = parseFloat((13.2 + Math.abs(distanceFromAtm) * 0.45 + (distanceFromAtm < 0 ? 1.1 : -0.1)).toFixed(2));

    const callBaseOI = Math.max(8000, Math.round((120000 - Math.pow(Math.abs(distanceFromAtm - 2), 2) * 2200) * (0.85 + Math.random() * 0.3)));
    const putBaseOI = Math.max(8000, Math.round((135000 - Math.pow(Math.abs(distanceFromAtm + 2), 2) * 2400) * (0.85 + Math.random() * 0.3)));
    
    const callChgOI = Math.round((Math.random() - 0.35) * 18000);
    const putChgOI = Math.round((Math.random() - 0.3) * 22000);

    const callVol = Math.round(callBaseOI * (0.4 + Math.random() * 0.6));
    const putVol = Math.round(putBaseOI * (0.4 + Math.random() * 0.6));

    totalCallOI += callBaseOI;
    totalPutOI += putBaseOI;

    strikes.push({
      strikePrice: strike,
      callOI: callBaseOI,
      callChangeOI: callChgOI,
      callVolume: callVol,
      callIV: callIV,
      callLTP: callLTP,
      callChange: parseFloat(((Math.random() - 0.45) * 12).toFixed(2)),
      putLTP: putLTP,
      putChange: parseFloat(((Math.random() - 0.55) * 12).toFixed(2)),
      putVolume: putVol,
      putIV: putIV,
      putChangeOI: putChgOI,
      putOI: putBaseOI,
    });
  }

  // Calculate PCR (Put Call Ratio)
  const pcr = parseFloat((totalPutOI / (totalCallOI || 1)).toFixed(2));

  // Calculate Max Pain: Strike where total payout to option buyers is lowest
  let minLoss = Infinity;
  let maxPainStrike = atmStrike;
  
  for (const s of strikes) {
    let lossAtExpiry = 0;
    for (const other of strikes) {
      const callLoss = Math.max(0, s.strikePrice - other.strikePrice) * other.callOI;
      const putLoss = Math.max(0, other.strikePrice - s.strikePrice) * other.putOI;
      lossAtExpiry += (callLoss + putLoss);
    }
    if (lossAtExpiry < minLoss) {
      minLoss = lossAtExpiry;
      maxPainStrike = s.strikePrice;
    }
  }

  return {
    symbol,
    underlyingPrice: spotPrice,
    expiryDate: '28-AUG-2026',
    expiries: ['28-AUG-2026 (Weekly)', '04-SEP-2026 (Weekly)', '25-SEP-2026 (Monthly)', '30-OCT-2026 (Monthly)'],
    strikes,
    pcr,
    maxPain: maxPainStrike,
    totalCallOI,
    totalPutOI,
    futuresPrice: parseFloat((spotPrice * 1.0035).toFixed(2)),
    lotSize,
  };
}

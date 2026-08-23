export interface OptionStrike {
  strikePrice: number;
  callOI: number;
  callChangeOI: number;
  callVolume: number;
  callIV: number;
  callLTP: number;
  callChange: number;
  putLTP: number;
  putChange: number;
  putVolume: number;
  putIV: number;
  putChangeOI: number;
  putOI: number;
}

export interface OptionChainData {
  symbol: string;
  underlyingPrice: number;
  expiryDate: string;
  expiries: string[];
  strikes: OptionStrike[];
  pcr: number;
  maxPain: number;
  totalCallOI: number;
  totalPutOI: number;
  futuresPrice: number;
  lotSize: number;
}

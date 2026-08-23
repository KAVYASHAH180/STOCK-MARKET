import { BulkBlockDeal, CorporateAction } from '../types/stock';

export interface FiiDiiDailyFlow {
  date: string;
  fiiGrossBuy: number;
  fiiGrossSell: number;
  fiiNetCr: number;
  diiGrossBuy: number;
  diiGrossSell: number;
  diiNetCr: number;
  totalNetCr: number;
}

export const RECENT_FII_DII_FLOWS: FiiDiiDailyFlow[] = [
  { date: '22 Aug 2026', fiiGrossBuy: 14230.5, fiiGrossSell: 12810.2, fiiNetCr: 1420.3, diiGrossBuy: 11450.0, diiGrossSell: 9820.4, diiNetCr: 1629.6, totalNetCr: 3049.9 },
  { date: '21 Aug 2026', fiiGrossBuy: 12900.8, fiiGrossSell: 13580.4, fiiNetCr: -679.6, diiGrossBuy: 13120.6, diiGrossSell: 10450.0, diiNetCr: 2670.6, totalNetCr: 1991.0 },
  { date: '20 Aug 2026', fiiGrossBuy: 15640.2, fiiGrossSell: 14890.0, fiiNetCr: 750.2, diiGrossBuy: 10980.4, diiGrossSell: 10240.2, diiNetCr: 740.2, totalNetCr: 1490.4 },
  { date: '19 Aug 2026', fiiGrossBuy: 11840.0, fiiGrossSell: 13950.8, fiiNetCr: -2110.8, diiGrossBuy: 14890.2, diiGrossSell: 11210.0, diiNetCr: 3680.2, totalNetCr: 1569.4 },
  { date: '18 Aug 2026', fiiGrossBuy: 16420.5, fiiGrossSell: 15110.0, fiiNetCr: 1310.5, diiGrossBuy: 12340.0, diiGrossSell: 11020.5, diiNetCr: 1319.5, totalNetCr: 2630.0 },
  { date: '15 Aug 2026', fiiGrossBuy: 13100.0, fiiGrossSell: 12450.0, fiiNetCr: 650.0, diiGrossBuy: 10890.0, diiGrossSell: 9600.0, diiNetCr: 1290.0, totalNetCr: 1940.0 },
  { date: '14 Aug 2026', fiiGrossBuy: 17890.0, fiiGrossSell: 18450.0, fiiNetCr: -560.0, diiGrossBuy: 15400.0, diiGrossSell: 13200.0, diiNetCr: 2200.0, totalNetCr: 1640.0 }
];

export const BULK_BLOCK_DEALS: BulkBlockDeal[] = [
  { id: '1', date: '22-Aug-2026', symbol: 'ZOMATO', clientName: 'ANTFIN SINGAPORE HOLDING PTE', dealType: 'SELL', quantity: 18500000, tradePrice: 262.50, valueCr: 485.6 },
  { id: '2', date: '22-Aug-2026', symbol: 'ZOMATO', clientName: 'MORGAN STANLEY ASIA SINGAPORE', dealType: 'BUY', quantity: 9400000, tradePrice: 262.50, valueCr: 246.75 },
  { id: '3', date: '21-Aug-2026', symbol: 'TCS', clientName: 'LIC OF INDIA', dealType: 'BUY', quantity: 1250000, tradePrice: 4420.00, valueCr: 552.5 },
  { id: '4', date: '20-Aug-2026', symbol: 'KAYNES', clientName: 'GOLDMAN SACHS INDIA FUND', dealType: 'BUY', quantity: 450000, tradePrice: 5120.00, valueCr: 230.4 },
  { id: '5', date: '19-Aug-2026', symbol: 'TATAMOTORS', clientName: 'VANGUARD EMERGING MARKETS FUND', dealType: 'BUY', quantity: 2800000, tradePrice: 1068.00, valueCr: 299.04 }
];

export const UPCOMING_CORPORATE_ACTIONS: CorporateAction[] = [
  { id: 'c1', symbol: 'TCS', exDate: '15-Sep-2026', type: 'DIVIDEND', details: 'Interim Dividend', amount: '₹28.00 per share' },
  { id: 'c2', symbol: 'RELIANCE', exDate: '22-Sep-2026', type: 'BONUS', details: 'Bonus Issue 1:1', amount: '1 Bonus share for every 1 held' },
  { id: 'c3', symbol: 'ITC', exDate: '28-Sep-2026', type: 'RESULTS', details: 'Q2 Board Meeting & Earnings Results' },
  { id: 'c4', symbol: 'TATAMOTORS', exDate: '05-Oct-2026', type: 'SPLIT', details: 'Demerger of Commercial & PV business' },
  { id: 'c5', symbol: 'HDFCBANK', exDate: '12-Oct-2026', type: 'RESULTS', details: 'Q2 FY27 Financial Results & Concall' }
];

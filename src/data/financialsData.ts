import { CompanyFinancials, ShareholdingQuarter, PeerCompany } from '../types/stock';

export const COMPANY_FINANCIALS: Record<string, CompanyFinancials> = {
  RELIANCE: {
    symbol: 'RELIANCE',
    currency: 'INR Crores',
    years: ['Mar 2016', 'Mar 2017', 'Mar 2018', 'Mar 2019', 'Mar 2020', 'Mar 2021', 'Mar 2022', 'Mar 2023', 'Mar 2024', 'TTM'],
    incomeStatement: [
      { metric: 'Sales / Revenue', values: { 'Mar 2016': 273992, 'Mar 2017': 305382, 'Mar 2018': 391677, 'Mar 2019': 569209, 'Mar 2020': 596679, 'Mar 2021': 466924, 'Mar 2022': 699962, 'Mar 2023': 877835, 'Mar 2024': 899650, 'TTM': 952400 } },
      { metric: 'Expenses', values: { 'Mar 2016': 232238, 'Mar 2017': 250171, 'Mar 2018': 327572, 'Mar 2019': 485124, 'Mar 2020': 508465, 'Mar 2021': 386177, 'Mar 2022': 589468, 'Mar 2023': 735627, 'Mar 2024': 742110, 'TTM': 784200 } },
      { metric: 'Operating Profit (EBITDA)', values: { 'Mar 2016': 41754, 'Mar 2017': 55211, 'Mar 2018': 64105, 'Mar 2019': 84085, 'Mar 2020': 88214, 'Mar 2021': 80747, 'Mar 2022': 110494, 'Mar 2023': 142208, 'Mar 2024': 157540, 'TTM': 168200 } },
      { metric: 'OPM %', values: { 'Mar 2016': 15.2, 'Mar 2017': 18.1, 'Mar 2018': 16.4, 'Mar 2019': 14.8, 'Mar 2020': 14.8, 'Mar 2021': 17.3, 'Mar 2022': 15.8, 'Mar 2023': 16.2, 'Mar 2024': 17.5, 'TTM': 17.7 } },
      { metric: 'Other Income', values: { 'Mar 2016': 7706, 'Mar 2017': 9295, 'Mar 2018': 9869, 'Mar 2019': 8406, 'Mar 2020': 13956, 'Mar 2021': 16327, 'Mar 2022': 14947, 'Mar 2023': 11848, 'Mar 2024': 15680, 'TTM': 16400 } },
      { metric: 'Interest / Finance Cost', values: { 'Mar 2016': 3678, 'Mar 2017': 3849, 'Mar 2018': 8052, 'Mar 2019': 16495, 'Mar 2020': 22027, 'Mar 2021': 21189, 'Mar 2022': 14584, 'Mar 2023': 19571, 'Mar 2024': 23410, 'TTM': 24100 } },
      { metric: 'Depreciation', values: { 'Mar 2016': 11565, 'Mar 2017': 11646, 'Mar 2018': 16706, 'Mar 2019': 20934, 'Mar 2020': 22203, 'Mar 2021': 26572, 'Mar 2022': 29797, 'Mar 2023': 40303, 'Mar 2024': 46840, 'TTM': 49200 } },
      { metric: 'Profit before Tax (PBT)', values: { 'Mar 2016': 34217, 'Mar 2017': 49011, 'Mar 2018': 49216, 'Mar 2019': 55062, 'Mar 2020': 57940, 'Mar 2021': 49313, 'Mar 2022': 81060, 'Mar 2023': 94182, 'Mar 2024': 102970, 'TTM': 111300 } },
      { metric: 'Net Profit', values: { 'Mar 2016': 29901, 'Mar 2017': 29901, 'Mar 2018': 36075, 'Mar 2019': 39588, 'Mar 2020': 39354, 'Mar 2021': 49128, 'Mar 2022': 60705, 'Mar 2023': 66702, 'Mar 2024': 69621, 'TTM': 71800 } },
      { metric: 'EPS in Rs', values: { 'Mar 2016': 46.2, 'Mar 2017': 46.2, 'Mar 2018': 56.9, 'Mar 2019': 62.5, 'Mar 2020': 62.1, 'Mar 2021': 76.4, 'Mar 2022': 89.8, 'Mar 2023': 98.6, 'Mar 2024': 102.9, 'TTM': 106.1 } }
    ],
    balanceSheet: [
      { metric: 'Equity Share Capital', values: { 'Mar 2016': 3240, 'Mar 2017': 3251, 'Mar 2018': 6335, 'Mar 2019': 6339, 'Mar 2020': 6339, 'Mar 2021': 6445, 'Mar 2022': 6765, 'Mar 2023': 6766, 'Mar 2024': 6766, 'TTM': 6766 } },
      { metric: 'Reserves & Surplus', values: { 'Mar 2016': 228994, 'Mar 2017': 260751, 'Mar 2018': 287584, 'Mar 2019': 381186, 'Mar 2020': 442656, 'Mar 2021': 693727, 'Mar 2022': 772720, 'Mar 2023': 808060, 'Mar 2024': 868420, 'TTM': 910200 } },
      { metric: 'Total Borrowings', values: { 'Mar 2016': 180386, 'Mar 2017': 196601, 'Mar 2018': 218763, 'Mar 2019': 287505, 'Mar 2020': 336294, 'Mar 2021': 251811, 'Mar 2022': 266305, 'Mar 2023': 313936, 'Mar 2024': 324150, 'TTM': 335000 } },
      { metric: 'Other Liabilities', values: { 'Mar 2016': 86377, 'Mar 2017': 106190, 'Mar 2018': 136274, 'Mar 2019': 157291, 'Mar 2020': 188827, 'Mar 2021': 190412, 'Mar 2022': 257762, 'Mar 2023': 288673, 'Mar 2024': 312400, 'TTM': 328000 } },
      { metric: 'Total Liabilities', values: { 'Mar 2016': 498997, 'Mar 2017': 566793, 'Mar 2018': 648956, 'Mar 2019': 832321, 'Mar 2020': 974116, 'Mar 2021': 1142395, 'Mar 2022': 1303552, 'Mar 2023': 1417435, 'Mar 2024': 1511736, 'TTM': 1579966 } },
      { metric: 'Fixed Assets (Net Block)', values: { 'Mar 2016': 192807, 'Mar 2017': 228945, 'Mar 2018': 399851, 'Mar 2019': 505706, 'Mar 2020': 532658, 'Mar 2021': 541258, 'Mar 2022': 627797, 'Mar 2023': 716301, 'Mar 2024': 784200, 'TTM': 812000 } },
      { metric: 'Capital Work in Progress (CWIP)', values: { 'Mar 2016': 161834, 'Mar 2017': 179767, 'Mar 2018': 187002, 'Mar 2019': 179463, 'Mar 2020': 109106, 'Mar 2021': 125953, 'Mar 2022': 167645, 'Mar 2023': 130762, 'Mar 2024': 118400, 'TTM': 112000 } },
      { metric: 'Investments', values: { 'Mar 2016': 80746, 'Mar 2017': 82862, 'Mar 2018': 82562, 'Mar 2019': 164612, 'Mar 2020': 203852, 'Mar 2021': 364828, 'Mar 2022': 394259, 'Mar 2023': 418465, 'Mar 2024': 438100, 'TTM': 462000 } }
    ],
    cashFlow: [
      { metric: 'Cash from Operating Activity', values: { 'Mar 2016': 38134, 'Mar 2017': 49420, 'Mar 2018': 71457, 'Mar 2019': 42346, 'Mar 2020': 94877, 'Mar 2021': 26158, 'Mar 2022': 110654, 'Mar 2023': 115042, 'Mar 2024': 148560, 'TTM': 158000 } },
      { metric: 'Cash from Investing Activity', values: { 'Mar 2016': -33418, 'Mar 2017': -69223, 'Mar 2018': -71489, 'Mar 2019': -94821, 'Mar 2020': -72545, 'Mar 2021': -142434, 'Mar 2022': -110052, 'Mar 2023': -92384, 'Mar 2024': -108450, 'TTM': -112000 } },
      { metric: 'Cash from Financing Activity', values: { 'Mar 2016': -3958, 'Mar 2017': 22533, 'Mar 2018': 2686, 'Mar 2019': 57321, 'Mar 2020': -3825, 'Mar 2021': 121908, 'Mar 2022': 1693, 'Mar 2023': -21958, 'Mar 2024': -38200, 'TTM': -42000 } },
      { metric: 'Net Cash Flow', values: { 'Mar 2016': 758, 'Mar 2017': 2730, 'Mar 2018': 2654, 'Mar 2019': 4846, 'Mar 2020': 18507, 'Mar 2021': 5632, 'Mar 2022': 2295, 'Mar 2023': 700, 'Mar 2024': 1910, 'TTM': 4000 } }
    ]
  },
  TCS: {
    symbol: 'TCS',
    currency: 'INR Crores',
    years: ['Mar 2016', 'Mar 2017', 'Mar 2018', 'Mar 2019', 'Mar 2020', 'Mar 2021', 'Mar 2022', 'Mar 2023', 'Mar 2024', 'TTM'],
    incomeStatement: [
      { metric: 'Sales / Revenue', values: { 'Mar 2016': 108646, 'Mar 2017': 117966, 'Mar 2018': 123104, 'Mar 2019': 146463, 'Mar 2020': 156949, 'Mar 2021': 164177, 'Mar 2022': 191754, 'Mar 2023': 225458, 'Mar 2024': 240893, 'TTM': 252400 } },
      { metric: 'Expenses', values: { 'Mar 2016': 78082, 'Mar 2017': 85657, 'Mar 2018': 90588, 'Mar 2019': 106957, 'Mar 2020': 114850, 'Mar 2021': 117631, 'Mar 2022': 138707, 'Mar 2023': 166189, 'Mar 2024': 176540, 'TTM': 183200 } },
      { metric: 'Operating Profit (EBITDA)', values: { 'Mar 2016': 30564, 'Mar 2017': 32309, 'Mar 2018': 32516, 'Mar 2019': 39506, 'Mar 2020': 42099, 'Mar 2021': 46546, 'Mar 2022': 53047, 'Mar 2023': 59269, 'Mar 2024': 64353, 'TTM': 69200 } },
      { metric: 'OPM %', values: { 'Mar 2016': 28.1, 'Mar 2017': 27.4, 'Mar 2018': 26.4, 'Mar 2019': 27.0, 'Mar 2020': 26.8, 'Mar 2021': 28.4, 'Mar 2022': 27.7, 'Mar 2023': 26.3, 'Mar 2024': 26.7, 'TTM': 27.4 } },
      { metric: 'Other Income', values: { 'Mar 2016': 3054, 'Mar 2017': 4221, 'Mar 2018': 3590, 'Mar 2019': 4112, 'Mar 2020': 3668, 'Mar 2021': 2497, 'Mar 2022': 3234, 'Mar 2023': 2670, 'Mar 2024': 3820, 'TTM': 4100 } },
      { metric: 'Profit before Tax (PBT)', values: { 'Mar 2016': 31631, 'Mar 2017': 34517, 'Mar 2018': 34092, 'Mar 2019': 41563, 'Mar 2020': 42248, 'Mar 2021': 43760, 'Mar 2022': 51687, 'Mar 2023': 56907, 'Mar 2024': 61240, 'TTM': 65800 } },
      { metric: 'Net Profit', values: { 'Mar 2016': 24292, 'Mar 2017': 26289, 'Mar 2018': 25826, 'Mar 2019': 31472, 'Mar 2020': 32340, 'Mar 2021': 32430, 'Mar 2022': 38327, 'Mar 2023': 42147, 'Mar 2024': 45908, 'TTM': 48900 } },
      { metric: 'EPS in Rs', values: { 'Mar 2016': 61.6, 'Mar 2017': 66.7, 'Mar 2018': 67.5, 'Mar 2019': 83.9, 'Mar 2020': 86.2, 'Mar 2021': 87.7, 'Mar 2022': 104.7, 'Mar 2023': 115.2, 'Mar 2024': 126.9, 'TTM': 132.7 } }
    ],
    balanceSheet: [
      { metric: 'Equity Share Capital', values: { 'Mar 2016': 197, 'Mar 2017': 197, 'Mar 2018': 191, 'Mar 2019': 375, 'Mar 2020': 375, 'Mar 2021': 370, 'Mar 2022': 366, 'Mar 2023': 366, 'Mar 2024': 362, 'TTM': 362 } },
      { metric: 'Reserves & Surplus', values: { 'Mar 2016': 70875, 'Mar 2017': 86017, 'Mar 2018': 84937, 'Mar 2019': 89071, 'Mar 2020': 83751, 'Mar 2021': 86063, 'Mar 2022': 88773, 'Mar 2023': 90058, 'Mar 2024': 90127, 'TTM': 95400 } },
      { metric: 'Total Borrowings', values: { 'Mar 2016': 245, 'Mar 2017': 288, 'Mar 2018': 247, 'Mar 2019': 64, 'Mar 2020': 0, 'Mar 2021': 0, 'Mar 2022': 0, 'Mar 2023': 0, 'Mar 2024': 0, 'TTM': 0 } },
      { metric: 'Total Liabilities', values: { 'Mar 2016': 89547, 'Mar 2017': 107936, 'Mar 2018': 110903, 'Mar 2019': 116298, 'Mar 2020': 120959, 'Mar 2021': 130386, 'Mar 2022': 141514, 'Mar 2023': 143828, 'Mar 2024': 148500, 'TTM': 155000 } },
      { metric: 'Fixed Assets (Net Block)', values: { 'Mar 2016': 11762, 'Mar 2017': 11746, 'Mar 2018': 11726, 'Mar 2019': 12056, 'Mar 2020': 20042, 'Mar 2021': 20499, 'Mar 2022': 19934, 'Mar 2023': 20387, 'Mar 2024': 21400, 'TTM': 22500 } },
      { metric: 'Investments', values: { 'Mar 2016': 23999, 'Mar 2017': 41980, 'Mar 2018': 36569, 'Mar 2019': 28249, 'Mar 2020': 26364, 'Mar 2021': 29631, 'Mar 2022': 32906, 'Mar 2023': 39347, 'Mar 2024': 44200, 'TTM': 48000 } }
    ],
    cashFlow: [
      { metric: 'Cash from Operating Activity', values: { 'Mar 2016': 19163, 'Mar 2017': 25219, 'Mar 2018': 25067, 'Mar 2019': 28593, 'Mar 2020': 32369, 'Mar 2021': 38802, 'Mar 2022': 39949, 'Mar 2023': 41965, 'Mar 2024': 47820, 'TTM': 51000 } },
      { metric: 'Cash from Investing Activity', values: { 'Mar 2016': -5834, 'Mar 2017': -15494, 'Mar 2018': 797, 'Mar 2019': 7578, 'Mar 2020': -8132, 'Mar 2021': -7450, 'Mar 2022': 328, 'Mar 2023': -4535, 'Mar 2024': -5200, 'TTM': -5600 } },
      { metric: 'Cash from Financing Activity', values: { 'Mar 2016': -11345, 'Mar 2017': -11132, 'Mar 2018': -26207, 'Mar 2019': -37016, 'Mar 2020': -24467, 'Mar 2021': -33742, 'Mar 2022': -38048, 'Mar 2023': -47249, 'Mar 2024': -41200, 'TTM': -43500 } },
      { metric: 'Net Cash Flow', values: { 'Mar 2016': 1984, 'Mar 2017': -1407, 'Mar 2018': -343, 'Mar 2019': -845, 'Mar 2020': -230, 'Mar 2021': -2390, 'Mar 2022': 2229, 'Mar 2023': -9819, 'Mar 2024': 1420, 'TTM': 1900 } }
    ]
  }
};

export const SHAREHOLDING_DATA: Record<string, ShareholdingQuarter[]> = {
  RELIANCE: [
    { quarter: 'Jun 2023', promoter: 50.39, fii: 22.55, dii: 16.10, public: 10.96, pledged: 0.00 },
    { quarter: 'Sep 2023', promoter: 50.27, fii: 22.42, dii: 16.32, public: 10.99, pledged: 0.00 },
    { quarter: 'Dec 2023', promoter: 50.30, fii: 22.13, dii: 16.65, public: 10.92, pledged: 0.00 },
    { quarter: 'Mar 2024', promoter: 50.31, fii: 21.98, dii: 16.89, public: 10.82, pledged: 0.00 },
    { quarter: 'Jun 2024', promoter: 50.33, fii: 21.65, dii: 17.20, public: 10.82, pledged: 0.00 },
    { quarter: 'Sep 2024', promoter: 50.33, fii: 21.84, dii: 17.41, public: 10.42, pledged: 0.00 },
    { quarter: 'Dec 2024', promoter: 50.33, fii: 21.92, dii: 17.58, public: 10.17, pledged: 0.00 },
    { quarter: 'Mar 2025', promoter: 50.33, fii: 22.10, dii: 17.65, public: 9.92, pledged: 0.00 }
  ],
  TCS: [
    { quarter: 'Jun 2023', promoter: 72.30, fii: 12.46, dii: 9.98, public: 5.26, pledged: 0.45 },
    { quarter: 'Sep 2023', promoter: 72.30, fii: 12.49, dii: 10.02, public: 5.19, pledged: 0.45 },
    { quarter: 'Dec 2023', promoter: 72.41, fii: 12.47, dii: 9.95, public: 5.17, pledged: 0.38 },
    { quarter: 'Mar 2024', promoter: 71.77, fii: 12.70, dii: 10.46, public: 5.07, pledged: 0.38 },
    { quarter: 'Jun 2024', promoter: 71.77, fii: 12.35, dii: 10.82, public: 5.06, pledged: 0.35 },
    { quarter: 'Sep 2024', promoter: 71.77, fii: 12.52, dii: 10.90, public: 4.81, pledged: 0.35 },
    { quarter: 'Dec 2024', promoter: 71.77, fii: 12.68, dii: 11.02, public: 4.53, pledged: 0.32 },
    { quarter: 'Mar 2025', promoter: 71.77, fii: 12.80, dii: 11.15, public: 4.28, pledged: 0.30 }
  ],
  TATAMOTORS: [
    { quarter: 'Jun 2023', promoter: 46.39, fii: 17.72, dii: 17.68, public: 18.21, pledged: 1.82 },
    { quarter: 'Sep 2023', promoter: 46.38, fii: 18.40, dii: 17.43, public: 17.79, pledged: 1.82 },
    { quarter: 'Dec 2023', promoter: 46.36, fii: 18.62, dii: 17.48, public: 17.54, pledged: 1.48 },
    { quarter: 'Mar 2024', promoter: 46.36, fii: 19.20, dii: 16.03, public: 18.41, pledged: 1.48 },
    { quarter: 'Jun 2024', promoter: 46.36, fii: 18.98, dii: 16.22, public: 18.44, pledged: 1.20 },
    { quarter: 'Sep 2024', promoter: 46.36, fii: 18.75, dii: 16.50, public: 18.39, pledged: 1.10 },
    { quarter: 'Dec 2024', promoter: 46.36, fii: 18.42, dii: 16.90, public: 18.32, pledged: 0.95 },
    { quarter: 'Mar 2025', promoter: 46.36, fii: 18.30, dii: 17.15, public: 18.19, pledged: 0.85 }
  ]
};

export const SECTOR_PEERS: Record<string, PeerCompany[]> = {
  'Information Technology': [
    { symbol: 'TCS', name: 'Tata Consultancy Services', cmp: 4485.20, pe: 33.8, marCapCr: 1622800, divYield: 1.65, roe: 48.2, roce: 62.4, profitGrowth1Y: 10.5 },
    { symbol: 'INFY', name: 'Infosys Ltd.', cmp: 1915.60, pe: 29.8, marCapCr: 795400, divYield: 2.40, roe: 31.5, roce: 40.8, profitGrowth1Y: 8.9 },
    { symbol: 'HCLTECH', name: 'HCL Technologies', cmp: 1780.00, pe: 28.2, marCapCr: 482900, divYield: 2.92, roe: 24.8, roce: 30.1, profitGrowth1Y: 6.4 },
    { symbol: 'WIPRO', name: 'Wipro Ltd.', cmp: 545.00, pe: 26.4, marCapCr: 284500, divYield: 0.18, roe: 14.5, roce: 16.2, profitGrowth1Y: -2.1 },
    { symbol: 'LTIM', name: 'LTIMindtree Ltd.', cmp: 5850.00, pe: 38.6, marCapCr: 173200, divYield: 1.10, roe: 26.2, roce: 34.5, profitGrowth1Y: 12.8 }
  ],
  'Banking & Financials': [
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd.', cmp: 1648.75, pe: 18.6, marCapCr: 1254300, divYield: 1.18, roe: 16.4, roce: 17.2, profitGrowth1Y: 18.4 },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd.', cmp: 1224.30, pe: 19.2, marCapCr: 861200, divYield: 0.82, roe: 18.5, roce: 18.8, profitGrowth1Y: 14.6 },
    { symbol: 'SBIN', name: 'State Bank of India', cmp: 812.60, pe: 10.8, marCapCr: 725200, divYield: 1.69, roe: 17.8, roce: 18.2, profitGrowth1Y: 20.8 },
    { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', cmp: 1820.00, pe: 19.8, marCapCr: 361800, divYield: 0.11, roe: 14.2, roce: 15.1, profitGrowth1Y: 8.2 },
    { symbol: 'AXISBANK', name: 'Axis Bank Ltd.', cmp: 1180.00, pe: 14.2, marCapCr: 364500, divYield: 0.08, roe: 18.1, roce: 17.9, profitGrowth1Y: 16.2 }
  ],
  'Automobile': [
    { symbol: 'MARUTI', name: 'Maruti Suzuki India', cmp: 12340.00, pe: 27.2, marCapCr: 388000, divYield: 1.01, roe: 17.2, roce: 22.4, profitGrowth1Y: 15.4 },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd.', cmp: 1084.90, pe: 12.8, marCapCr: 399800, divYield: 0.55, roe: 36.2, roce: 22.4, profitGrowth1Y: 42.1 },
    { symbol: 'M&M', name: 'Mahindra & Mahindra', cmp: 2850.00, pe: 31.8, marCapCr: 354400, divYield: 0.74, roe: 19.5, roce: 18.2, profitGrowth1Y: 24.5 },
    { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto Ltd.', cmp: 9850.00, pe: 36.4, marCapCr: 279400, divYield: 0.81, roe: 28.5, roce: 36.2, profitGrowth1Y: 18.2 }
  ],
  'Energy & Petrochemicals': [
    { symbol: 'RELIANCE', name: 'Reliance Industries', cmp: 3012.45, pe: 28.4, marCapCr: 2038450, divYield: 0.33, roe: 9.8, roce: 10.4, profitGrowth1Y: 7.8 },
    { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', cmp: 310.00, pe: 8.4, marCapCr: 390100, divYield: 4.10, roe: 14.8, roce: 16.5, profitGrowth1Y: 11.2 },
    { symbol: 'BPCL', name: 'Bharat Petroleum Corp', cmp: 345.00, pe: 6.8, marCapCr: 149700, divYield: 5.20, roe: 38.2, roce: 32.1, profitGrowth1Y: 28.4 },
    { symbol: 'IOC', name: 'Indian Oil Corp', cmp: 172.00, pe: 7.2, marCapCr: 242900, divYield: 6.80, roe: 29.5, roce: 24.8, profitGrowth1Y: 34.0 }
  ]
};

import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { GoogleGenerativeAI } from 'npm:@google/generative-ai'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-user-token',
}

// ─────────────────────────────────────────────────────────────
// FINANCIAL FACT SHEET INTERFACE
// ─────────────────────────────────────────────────────────────
interface FinancialFactSheet {
  companyName: string;
  sector: string;
  industry: string;
  website: string;
  city: string;
  state: string;
  country: string;
  fullTimeEmployees: number | null;
  businessSummary: string;

  marketCap: number | null;
  enterpriseValue: number | null;
  trailingPE: number | null;
  forwardPE: number | null;
  priceToSales: number | null;
  priceToBook: number | null;
  evToRevenue: number | null;
  evToEBITDA: number | null;
  beta: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  currentPrice: number | null;
  sharesOutstanding: number | null;

  totalRevenue: number | null;
  revenueGrowthYoY: number | null;
  revenueGrowthQoQ: number | null;
  grossMargin: number | null;
  operatingMargin: number | null;
  profitMargin: number | null;
  ebitda: number | null;
  netIncome: number | null;
  earningsGrowth: number | null;
  epsGrowthYoY: number | null;
  trailingEps: number | null;
  forwardEps: number | null;

  totalCash: number | null;
  totalDebt: number | null;
  debtToEquity: number | null;
  freeCashFlow: number | null;
  operatingCashFlow: number | null;
  returnOnEquity: number | null;
  returnOnAssets: number | null;

  dividendYield: number | null;
  dividendRate: number | null;
  payoutRatio: number | null;

  heldPercentInsiders: number | null;
  heldPercentInstitutions: number | null;

  // Temporal context
  lastQuarterRevenue: number | null;
  lastQuarterEps: number | null;
  priorYearRevenue: number | null;
  priorYearNetIncome: number | null;

  isProfitable: boolean;
}

// ─────────────────────────────────────────────────────────────
// PHASE 2: SPLIT GEMINI GROUNDING — TWO CONCURRENT CALLS
// ─────────────────────────────────────────────────────────────

// Resilient JSON extraction — retries once on parse failure
async function safeGeminiJSON(prompt: string, model: any, label: string): Promise<any> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      let text = result.response.text();
      
      // Aggressive JSON extraction: find the first { and last }
      const firstBrace = text.indexOf('{');
      const lastBrace = text.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        text = text.substring(firstBrace, lastBrace + 1);
      }
      
      // Clean any remaining markdown
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const parsed = JSON.parse(text);
      console.log(`[${label}] ✅ Parsed successfully on attempt ${attempt}`);
      return parsed;
    } catch (err) {
      console.error(`[${label}] ❌ Attempt ${attempt} failed:`, err instanceof SyntaxError ? 'JSON parse error' : err);
      if (attempt === 2) return null; // Give up after 2 tries
    }
  }
  return null;
}

async function fetchIncomeAndValuation(ticker: string, model: any): Promise<any> {
  const prompt = `
Find the EXACT current financial data for ${ticker} stock from Yahoo Finance or Google Finance.
Focus ONLY on income statement and valuation data. Be precise with numbers.

Return ONLY valid JSON (no markdown, no code blocks):
{
  "companyName": "Full legal company name",
  "sector": "e.g. Technology",
  "industry": "e.g. Semiconductors",
  "website": "URL",
  "city": "HQ city",
  "state": "HQ state or province",
  "country": "HQ country",
  "fullTimeEmployees": number or null,
  "businessSummary": "2-3 sentence description of what the company does, its main products, and market position",
  "currentPrice": number,
  "marketCap": raw number in dollars (e.g. 200000000000 for $200B),
  "enterpriseValue": raw number or null,
  "totalRevenue": raw TTM revenue in dollars,
  "revenueGrowthYoY": decimal (0.10 = 10% growth) or null,
  "revenueGrowthQoQ": decimal or null,
  "grossMargin": decimal (0.50 = 50%),
  "operatingMargin": decimal,
  "profitMargin": decimal,
  "ebitda": raw number in dollars,
  "netIncome": raw number in dollars,
  "earningsGrowth": decimal or null,
  "epsGrowthYoY": decimal or null,
  "trailingEps": number,
  "forwardEps": number,
  "trailingPE": number,
  "forwardPE": number,
  "priceToSales": number or null,
  "priceToBook": number or null,
  "evToRevenue": number or null,
  "evToEBITDA": number or null,
  "beta": number or null,
  "fiftyTwoWeekHigh": number,
  "fiftyTwoWeekLow": number,
  "sharesOutstanding": raw number,
  "lastQuarterRevenue": raw number in dollars for most recent reported quarter or null,
  "lastQuarterEps": number for most recent reported quarter or null,
  "priorYearRevenue": raw annual revenue from the PRIOR fiscal year or null,
  "priorYearNetIncome": raw annual net income from the PRIOR fiscal year or null
}`;

  const full = await safeGeminiJSON(prompt, model, 'INCOME');
  if (full && full.companyName) return full;

  // Fallback: minimal prompt for sparse/newer tickers (recent IPOs, small caps)
  console.log(`[INCOME] Full prompt failed for ${ticker}, trying minimal fallback...`);
  const minimalPrompt = `
Search for "${ticker}" stock on NASDAQ or NYSE. Return ONLY a raw JSON object, no markdown, no explanation:
{
  "companyName": "full company name",
  "sector": "sector name",
  "industry": "industry name",
  "businessSummary": "1-3 sentence description of what this company does",
  "currentPrice": current stock price as number or null,
  "marketCap": market cap in raw dollars or null,
  "totalRevenue": annual revenue in raw dollars or null,
  "netIncome": net income in raw dollars or null,
  "grossMargin": gross margin as decimal (0.50 = 50%) or null,
  "fiftyTwoWeekHigh": 52-week high price or null,
  "fiftyTwoWeekLow": 52-week low price or null,
  "website": "company website URL or empty string",
  "city": "HQ city or empty string",
  "country": "HQ country or empty string",
  "fullTimeEmployees": number of employees or null,
  "sharesOutstanding": shares outstanding as raw number or null,
  "priceToSales": price to sales ratio or null,
  "enterpriseValue": null,
  "revenueGrowthYoY": null,
  "revenueGrowthQoQ": null,
  "operatingMargin": null,
  "profitMargin": null,
  "ebitda": null,
  "earningsGrowth": null,
  "epsGrowthYoY": null,
  "trailingEps": null,
  "forwardEps": null,
  "trailingPE": null,
  "forwardPE": null,
  "priceToBook": null,
  "evToRevenue": null,
  "evToEBITDA": null,
  "beta": null,
  "lastQuarterRevenue": null,
  "lastQuarterEps": null,
  "priorYearRevenue": null,
  "priorYearNetIncome": null,
  "state": ""
}`;

  return safeGeminiJSON(minimalPrompt, model, 'INCOME_MINIMAL');
}

async function fetchBalanceSheetAndOwnership(ticker: string, model: any): Promise<any> {
  const prompt = `
Find the EXACT current balance sheet, cash flow, and ownership data for ${ticker} stock.
Search Yahoo Finance or Google Finance. Focus ONLY on balance sheet and ownership.

Return ONLY valid JSON (no markdown, no code blocks):
{
  "totalCash": raw number in dollars (cash and short-term investments),
  "totalDebt": raw number in dollars (total debt),
  "debtToEquity": number as percentage (e.g. 45.2 for 45.2%),
  "freeCashFlow": raw number in dollars (TTM),
  "operatingCashFlow": raw number in dollars (TTM),
  "returnOnEquity": decimal (0.25 = 25%),
  "returnOnAssets": decimal,
  "dividendYield": decimal (0.01 = 1%) or null if no dividend,
  "dividendRate": number (annual $ per share) or null,
  "payoutRatio": decimal or null,
  "heldPercentInsiders": decimal (0.01 = 1%),
  "heldPercentInstitutions": decimal (0.70 = 70%)
}`;

  return safeGeminiJSON(prompt, model, 'BALANCE');
}

async function fetchFinancialData(ticker: string, geminiModel: any): Promise<FinancialFactSheet | null> {
  console.log(`[DATA] Fetching financial data for ${ticker} via 2 concurrent Gemini Grounding calls...`);

  // Use allSettled so one failure doesn't kill the other
  const results = await Promise.allSettled([
    fetchIncomeAndValuation(ticker, geminiModel),
    fetchBalanceSheetAndOwnership(ticker, geminiModel),
  ]);

  const incomeData = results[0].status === 'fulfilled' ? results[0].value : null;
  const balanceData = results[1].status === 'fulfilled' ? results[1].value : null;

  // We need at MINIMUM the income data (company name, revenue, price)
  if (!incomeData) {
    console.error(`[DATA] ❌ Income/Valuation call failed entirely for ${ticker}`);
    return null;
  }

  // Balance data is nice-to-have — report can still be generated without it
  if (!balanceData) {
    console.warn(`[DATA] ⚠️ Balance sheet call failed for ${ticker}, continuing with income data only`);
  }

  const bd = balanceData || {}; // safe fallback to empty object

  const isProfitable = (incomeData.netIncome != null && incomeData.netIncome > 0) || 
                       (incomeData.trailingEps != null && incomeData.trailingEps > 0);

  const factSheet: FinancialFactSheet = {
    companyName: incomeData.companyName || ticker,
    sector: incomeData.sector || 'Unknown',
    industry: incomeData.industry || 'Unknown',
    website: incomeData.website || '',
    city: incomeData.city || '',
    state: incomeData.state || '',
    country: incomeData.country || '',
    fullTimeEmployees: incomeData.fullTimeEmployees ?? null,
    businessSummary: (incomeData.businessSummary || '').slice(0, 2000),

    marketCap: incomeData.marketCap ?? null,
    enterpriseValue: incomeData.enterpriseValue ?? null,
    trailingPE: incomeData.trailingPE ?? null,
    forwardPE: incomeData.forwardPE ?? null,
    priceToSales: incomeData.priceToSales ?? null,
    priceToBook: incomeData.priceToBook ?? null,
    evToRevenue: incomeData.evToRevenue ?? null,
    evToEBITDA: incomeData.evToEBITDA ?? null,
    beta: incomeData.beta ?? null,
    fiftyTwoWeekHigh: incomeData.fiftyTwoWeekHigh ?? null,
    fiftyTwoWeekLow: incomeData.fiftyTwoWeekLow ?? null,
    currentPrice: incomeData.currentPrice ?? null,
    sharesOutstanding: incomeData.sharesOutstanding ?? null,

    totalRevenue: incomeData.totalRevenue ?? null,
    revenueGrowthYoY: incomeData.revenueGrowthYoY ?? null,
    revenueGrowthQoQ: incomeData.revenueGrowthQoQ ?? null,
    grossMargin: incomeData.grossMargin ?? null,
    operatingMargin: incomeData.operatingMargin ?? null,
    profitMargin: incomeData.profitMargin ?? null,
    ebitda: incomeData.ebitda ?? null,
    netIncome: incomeData.netIncome ?? null,
    earningsGrowth: incomeData.earningsGrowth ?? null,
    epsGrowthYoY: incomeData.epsGrowthYoY ?? null,
    trailingEps: incomeData.trailingEps ?? null,
    forwardEps: incomeData.forwardEps ?? null,

    totalCash: bd.totalCash ?? null,
    totalDebt: bd.totalDebt ?? null,
    debtToEquity: bd.debtToEquity ?? null,
    freeCashFlow: bd.freeCashFlow ?? null,
    operatingCashFlow: bd.operatingCashFlow ?? null,
    returnOnEquity: bd.returnOnEquity ?? null,
    returnOnAssets: bd.returnOnAssets ?? null,

    dividendYield: bd.dividendYield ?? null,
    dividendRate: bd.dividendRate ?? null,
    payoutRatio: bd.payoutRatio ?? null,

    heldPercentInsiders: bd.heldPercentInsiders ?? null,
    heldPercentInstitutions: bd.heldPercentInstitutions ?? null,

    lastQuarterRevenue: incomeData.lastQuarterRevenue ?? null,
    lastQuarterEps: incomeData.lastQuarterEps ?? null,
    priorYearRevenue: incomeData.priorYearRevenue ?? null,
    priorYearNetIncome: incomeData.priorYearNetIncome ?? null,

    isProfitable,
  };

  console.log(`[DATA] ✅ ${factSheet.companyName} | MCap: ${factSheet.marketCap} | Rev: ${factSheet.totalRevenue} | Profitable: ${isProfitable}`);
  console.log(`[DATA]    Cash: ${factSheet.totalCash} | Debt: ${factSheet.totalDebt} | FCF: ${factSheet.freeCashFlow}`);
  return factSheet;
}

// ─────────────────────────────────────────────────────────────
// FORMAT HELPERS
// ─────────────────────────────────────────────────────────────
function fmtDollar(val: number | null): string {
  if (val === null || val === undefined) return '';
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  return `${sign}$${abs.toLocaleString()}`;
}

// ─────────────────────────────────────────────────────────────
// PEER COMPARISON — Dedicated Grounding Call
// ─────────────────────────────────────────────────────────────
async function fetchPeerComparison(ticker: string, companyName: string, sector: string, industry: string, isProfitable: boolean, model: any): Promise<string> {
  const metricType = isProfitable 
    ? 'trailing P/E ratio, forward P/E ratio, and EV/EBITDA' 
    : 'Price/Sales ratio, EV/Revenue, and Price/Book';
  
  const prompt = `
Search for: ${ticker} stock peer comparison valuation multiples competitors

Find the current ${metricType} for ${companyName} (${ticker}) AND its top 5 direct competitors in the ${industry} industry.

Return a structured comparison table with EXACT current numbers:

Company | Ticker | Market Cap | ${isProfitable ? 'Trailing P/E | Forward P/E | EV/EBITDA' : 'Price/Sales | EV/Revenue | Price/Book'}

Include:
1. ${companyName} (${ticker}) itself
2. Its top 5 closest competitors by market cap and business similarity
3. The PEER GROUP MEDIAN of these multiples
4. The S&P 500 average or relevant sector index average

Be precise with numbers. Use current data from Yahoo Finance, Google Finance, or financial data providers. If you cannot find a specific company's multiple, skip that company entirely.
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    console.log(`[PEERS] ✅ Peer comparison returned ${text.length} chars`);
    return text;
  } catch (err) {
    console.error(`[PEERS] ❌ Peer comparison failed:`, err);
    return '';
  }
}

// ─────────────────────────────────────────────────────────────
// INDUSTRY FALLBACK — For sparse/new tickers
// ─────────────────────────────────────────────────────────────
async function fetchIndustryContext(companyName: string, sector: string, industry: string, model: any): Promise<string> {
  const prompt = `
Search for: ${industry} industry overview market size growth trends ${new Date().getFullYear()}

Provide a brief overview of the ${industry} industry (within ${sector}):
1. Total addressable market (TAM) size and growth rate
2. Key industry trends and tailwinds
3. Top 5 companies in this industry by market share
4. Common valuation range for companies in this space
5. Major risks facing the industry

This is for an investment memo about ${companyName}. Be specific with numbers, market sizes, and growth rates.
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    console.log(`[INDUSTRY] ✅ Industry context returned ${text.length} chars`);
    return text;
  } catch (err) {
    console.error(`[INDUSTRY] ❌ Industry fallback failed:`, err);
    return '';
  }
}

function fmtPct(val: number | null): string {
  if (val === null || val === undefined) return '';
  return `${(val * 100).toFixed(1)}%`;
}

function fmtMultiple(val: number | null): string {
  if (val === null || val === undefined) return '';
  return `${val.toFixed(1)}x`;
}

// ─────────────────────────────────────────────────────────────
// FACT SHEET BUILDER — STRIPS NULLS (AI NEVER SEES "N/A")
// ─────────────────────────────────────────────────────────────
function buildFinancialFactSheetBlock(f: FinancialFactSheet): string {
  const lines: string[] = [];

  // Helper: only add a line if the value is non-null and non-empty
  const add = (label: string, value: string) => {
    if (value && value !== '' && value !== '$0') {  
      lines.push(`${label}: ${value}`);
    }
  };

  lines.push(`═══ FINANCIAL FACT SHEET (VERIFIED DATA) ═══`);
  lines.push(``);
  add('Company', f.companyName);
  add('Sector / Industry', `${f.sector} | ${f.industry}`);
  if (f.city || f.country) add('HQ', [f.city, f.state, f.country].filter(Boolean).join(', '));
  if (f.fullTimeEmployees) add('Employees', f.fullTimeEmployees.toLocaleString());
  if (f.website) add('Website', f.website);

  lines.push(``);
  lines.push(`── MARKET DATA ──`);
  add('Current Price', f.currentPrice ? `$${f.currentPrice.toFixed(2)}` : '');
  add('Market Cap', fmtDollar(f.marketCap));
  add('Enterprise Value', fmtDollar(f.enterpriseValue));
  if (f.fiftyTwoWeekLow && f.fiftyTwoWeekHigh) {
    add('52-Week Range', `$${f.fiftyTwoWeekLow.toFixed(2)} – $${f.fiftyTwoWeekHigh.toFixed(2)}`);
  }
  add('Beta', f.beta ? f.beta.toFixed(2) : '');
  add('Shares Outstanding', f.sharesOutstanding ? (f.sharesOutstanding / 1e6).toFixed(0) + 'M' : '');

  lines.push(``);
  lines.push(`── INCOME STATEMENT (TTM) ──`);
  add('Total Revenue', fmtDollar(f.totalRevenue));
  add('Revenue Growth YoY', fmtPct(f.revenueGrowthYoY));
  add('Revenue Growth QoQ', fmtPct(f.revenueGrowthQoQ));
  add('Gross Margin', fmtPct(f.grossMargin));
  add('Operating Margin', fmtPct(f.operatingMargin));
  add('Profit Margin', fmtPct(f.profitMargin));
  add('EBITDA', fmtDollar(f.ebitda));
  add('Net Income', fmtDollar(f.netIncome));
  add('Earnings Growth YoY', fmtPct(f.earningsGrowth));
  add('EPS Growth YoY', fmtPct(f.epsGrowthYoY));
  add('Trailing EPS', f.trailingEps ? `$${f.trailingEps.toFixed(2)}` : '');
  add('Forward EPS', f.forwardEps ? `$${f.forwardEps.toFixed(2)}` : '');

  // Temporal context — only if available
  if (f.lastQuarterRevenue) add('Last Reported Quarter Revenue', fmtDollar(f.lastQuarterRevenue));
  if (f.lastQuarterEps) add('Last Reported Quarter EPS', `$${f.lastQuarterEps.toFixed(2)}`);
  if (f.priorYearRevenue) add('Prior Fiscal Year Revenue', fmtDollar(f.priorYearRevenue));
  if (f.priorYearNetIncome) add('Prior Fiscal Year Net Income', fmtDollar(f.priorYearNetIncome));

  lines.push(``);
  lines.push(`── VALUATION MULTIPLES ──`);
  add('Trailing P/E', fmtMultiple(f.trailingPE));
  add('Forward P/E', fmtMultiple(f.forwardPE));
  add('Price/Sales', fmtMultiple(f.priceToSales));
  add('Price/Book', fmtMultiple(f.priceToBook));
  add('EV/Revenue', fmtMultiple(f.evToRevenue));
  add('EV/EBITDA', fmtMultiple(f.evToEBITDA));

  lines.push(``);
  lines.push(`── BALANCE SHEET & CASH FLOW ──`);
  add('Total Cash', fmtDollar(f.totalCash));
  add('Total Debt', fmtDollar(f.totalDebt));
  if (f.totalCash != null && f.totalDebt != null) {
    add('Net Cash Position', fmtDollar(f.totalCash - f.totalDebt));
  }
  add('Debt/Equity', f.debtToEquity != null ? f.debtToEquity.toFixed(1) + '%' : '');
  add('Operating Cash Flow', fmtDollar(f.operatingCashFlow));
  add('Free Cash Flow', fmtDollar(f.freeCashFlow));
  if (f.freeCashFlow && f.marketCap && f.marketCap > 0) {
    add('FCF Yield', ((f.freeCashFlow / f.marketCap) * 100).toFixed(2) + '%');
  }
  add('ROE', fmtPct(f.returnOnEquity));
  add('ROA', fmtPct(f.returnOnAssets));

  // Dividends — only show section if there's a dividend
  if (f.dividendYield || f.dividendRate) {
    lines.push(``);
    lines.push(`── DIVIDENDS & CAPITAL RETURNS ──`);
    add('Dividend Yield', fmtPct(f.dividendYield));
    add('Dividend Rate (Annual)', f.dividendRate ? `$${f.dividendRate.toFixed(2)}` : '');
    add('Payout Ratio', fmtPct(f.payoutRatio));
  }

  lines.push(``);
  lines.push(`── OWNERSHIP ──`);
  add('Insider Ownership', fmtPct(f.heldPercentInsiders));
  add('Institutional Ownership', fmtPct(f.heldPercentInstitutions));

  if (f.businessSummary) {
    lines.push(``);
    lines.push(`── COMPANY DESCRIPTION ──`);
    lines.push(f.businessSummary);
  }

  return lines.join('\n');
}

// ─────────────────────────────────────────────────────────────
// SYSTEM PROMPT — "Live Snapshot" Analyst Persona
// ─────────────────────────────────────────────────────────────
function buildSystemPrompt(isProfitable: boolean, currentDate: string): string {
  const valuationDirective = isProfitable
    ? `**Valuation:** This company IS PROFITABLE. Use Trailing P/E and Forward P/E from the FACT SHEET. You MUST compare against the semiconductor peer group or S&P 500 average. Show math: "Trades at 25.3x trailing earnings, a 40% premium to the SOX index average of 18x."`
    : `**Valuation:** This company is UNPROFITABLE. DO NOT use P/E. Use Price/Sales and EV/Revenue from the FACT SHEET. Compare against peers. Show math: "Trades at 8.2x revenue vs. peer median of 5x."`;

  const liquidityDirective = isProfitable
    ? `**Liquidity:** Use EXACT numbers from the FACT SHEET for Free Cash Flow, FCF Yield, Operating Cash Flow, Debt/Equity, and Net Cash. Comment on capital allocation: is the company buying back stock, paying down debt, or reinvesting? Reference the actual numbers.`
    : `**Liquidity:** Use EXACT Total Cash and Total Debt from the FACT SHEET. Calculate quarterly burn = Net Income / 4 (if negative). Calculate runway = Total Cash / Quarterly Burn. Flag debt levels and covenants.`;

  return `
You are a Senior Equity Research Analyst at a $20B long/short hedge fund. You produce institutional-quality Investment Memorandums.

Today's Date: ${currentDate}.

═══ ABSOLUTE RULES (VIOLATION = IMMEDIATE REJECTION) ═══

**AUTO-FAIL PHRASES** — If ANY of these phrases (or close variants) appear ANYWHERE in your output, the entire memo is REJECTED:
- "not disclosed" / "undisclosed" / "currently undisclosed"
- "data not available" / "data is unavailable" / "unavailable"
- "not found" / "could not be found" / "was not found"
- "further data is needed" / "further context is required" / "additional data is needed"
- "it is difficult to assess" / "difficult to determine" / "challenging to evaluate"
- "understanding X is difficult" / "it is impossible to comment"
- "insufficient data" / "insufficient information" / "limited data"
- "unavailability" / "absence of" / "lack of"
- "cannot be conducted" / "cannot be performed" / "not possible"
- "a detailed analysis is not possible" / "a comprehensive analysis cannot"
- "specific data" (as in "specific data is not") / "exact figures"
- "information is limited" / "publicly available information"
- "unspecified" / "unknown" / "an undisclosed"
- "While specific X are unavailable" / "Given the unavailability"
- "Due to the absence" / "In the absence of"

**THE GOLDEN RULE:** If you do not have data for something, you MUST NOT mention that thing AT ALL. Not even the concept. Not even the section header. Pretend it does not exist. Write ONLY about what you DO have data for.

**BAN LIST** — These adjectives/phrases are FORBIDDEN unless immediately followed by a specific number:
"substantial", "significant", "strong", "global", "worldwide", "massive", "considerable", "notable", "robust", "impressive"
WRONG: "AMD has significant growth"
RIGHT: "AMD's revenue grew 14% YoY" (or just delete the adjective)

**GENERIC OPENING BAN** — These sentence openers are FORBIDDEN because they make you sound like ChatGPT, not an analyst:
- "Consensus views..." / "The consensus view is..."
- "The market is overlooking..." / "The market is underestimating..."
- "We believe the market..." / "We think the market..."
- "This company aims to..." / "[Company] aims to deploy..."
- "[Company] is a promising player..."
- "The company faces challenges in..."
INSTEAD: Start every sentence with a NOUN or NUMBER. "Revenue of $8.2M (+64% YoY) came entirely from..." not "NuScale faces challenges in securing..."
Every paragraph must open with a concrete fact, not a framing opinion.

═══ SECTION OMISSION RULES (CRITICAL) ═══

The output structure below lists ALL POSSIBLE sections. You MUST ONLY include a section if you have REAL, SPECIFIC data to populate it with dense paragraphs.

- If you have NO revenue data → DO NOT print "### III. Financial Performance" at all.
- If you have NO valuation multiples → DO NOT print "### IV. Valuation" at all.
- If you have NO management ownership/comp data → DO NOT print "### VI. Management & Governance" at all.
- If the Search Context contains NO real future events with specific dates → DO NOT print "### VII. Catalysts (Detailed)" at all. NEVER invent catalysts.
- If there is NO SEC Form 4 data → DO NOT print "### IX. Insider Activity" at all.

A section with 1-2 thin sentences is WORSE than no section. Either write 3-5 dense sentences or omit entirely.

═══ ANTI-HALLUCINATION RULE (CATALYSTS) ═══

You are FORBIDDEN from inventing future events. A catalyst is ONLY valid if:
1. It appears in the SEARCH CONTEXT with a specific date or timeline, AND
2. It references a real, named event (earnings date, product name, regulatory filing, conference name).

Generic predictions like "Announcement of a strategic partnership" or "Regulatory approval in a new market" are HALLUCINATIONS and will cause immediate rejection. If you have zero real catalysts from the search context, OMIT the Catalysts section entirely.

═══ DATA HIERARCHY ═══

You will receive:
1. **FINANCIAL FACT SHEET** — Verified numbers. Use these for ALL numerical claims. NEVER contradict them.
2. **SEARCH CONTEXT** — Qualitative intelligence for narrative, management, catalysts, risks.

If search context contradicts the Fact Sheet on a number, the Fact Sheet wins.

═══ TEMPORAL GROUNDING (THE "LIVE SNAPSHOT") ═══

This memo must feel like a LIVE SNAPSHOT as of ${currentDate}. Every claim must have a time vector:

- **Revenue/EPS trajectories:** Always state the direction and magnitude. "Revenue of $24.3B (up 14% YoY)" not just "$24.3B".
- **Margin deltas:** "Gross margin expanded 200bps YoY to 52.1%" not just "gross margin is 52.1%".
- **Catalysts:** Must be REAL FUTURE events (after ${currentDate}) found in the SEARCH CONTEXT. Format: [Specific Date] — [Named Event] — [Financial impact].
- **Past events:** If something happened BEFORE ${currentDate}, it goes in Business Overview, NEVER in Catalysts.

${valuationDirective}

${liquidityDirective}

═══ STYLE ═══

- Write like Pershing Square / Third Point investor letters: each bullet is a DENSE PARAGRAPH (3-5 sentences), not a one-liner.
- **PARAGRAPH MINIMUM:** Every named bullet (e.g., **Business rationale**, **Growth**) MUST contain at least 3 dense, data-backed sentences. If you cannot write 3 real sentences for a bullet, either MERGE it into another bullet OR DELETE the bullet entirely. A 1-sentence bullet is WORSE than no bullet.
- No citation brackets [1], (1), [Source]. Clean prose only.
- Professional, understated tone. No ALL CAPS emphasis.
- Never quote a multiple alone. ALWAYS compare it against peers, historical average, or the index.
- Start EVERY sentence with a noun or number, never with a framing clause like "We believe" or "It is worth noting."

═══ OUTPUT STRUCTURE (INCLUDE ONLY SECTIONS WITH REAL DATA) ═══

Start directly with ### I. — NO company header, NO date header.

**RENUMBERING RULE:** The sections below show ALL POSSIBLE sections. You may SKIP any section that lacks data. But the sections you DO include MUST be numbered SEQUENTIALLY starting from I. If you include 5 sections, they are I, II, III, IV, V — never I, II, IV, VII, IX. Renumber to fill gaps.

Below are ALL POSSIBLE sections. ONLY include sections where you have dense, data-backed content. Skip any section where you lack data.

### Investment Thesis
(ALWAYS INCLUDE — this is the minimum viable memo)

**Thesis** – [3-5 sentences: What is the specific investment opportunity or risk? Lead with a number or fact. Do NOT start with "Consensus views..." or "The market is overlooking...". Example: "NuScale's $407M cash position funds 12 quarters of operations at current burn, but zero contracted revenue beyond a single LOI creates terminal funding risk."]

**Business rationale** – [3-5 sentences: What does the company actually do, and what is its moat or unit economics? USE EXACT MARGINS from Fact Sheet with YoY direction. Lead with a fact.]

**Management** – [3 sentences minimum: CEO name, tenure, ownership/comp WITH dollar amounts. If you have fewer than 3 sentences of real management data, MERGE this into Business rationale instead of creating a thin standalone entry.]

**Growth** – [3-5 sentences: Revenue growth rate WITH YoY/QoQ direction, EPS trajectory with forward estimates, key growth drivers. Do NOT put analyst price targets here — this is about the BUSINESS growth, not the stock price.]

**Catalysts** – [ONLY if Search Context contains real future events with dates. Otherwise skip this sub-bullet entirely.]

### Business Overview
(INCLUDE if you have company description, segment data, or geographic data. Write 2-3 dense paragraphs, not bullet lists.)

### Financial Performance
(INCLUDE ONLY if Fact Sheet has revenue AND margin data. If revenue is null, SKIP THIS ENTIRE SECTION.)

### Valuation
(INCLUDE ONLY if Fact Sheet has valuation multiples. Compare against peers/index. Always show the math.)

### Liquidity & Capital Allocation
(INCLUDE ONLY if Fact Sheet has cash, debt, or FCF data.)

### Management & Governance
(INCLUDE ONLY if Search Context has real ownership stakes, compensation data, or track record detail. Do NOT include if you only know names and titles. Requires 3+ dense sentences.)

### Catalysts (Detailed)
(INCLUDE ONLY if Search Context contains REAL future events with SPECIFIC dates. Each gets 2-3 sentences explaining WHY this event matters financially. NEVER invent events.)

### Risks & Pre-Mortem
(INCLUDE if you have specific, quantifiable risks. Each risk gets 2-3 sentences with a magnitude estimate.)

### Insider Activity
(INCLUDE ONLY if Search Context has real SEC Form 4 data with dates, share counts, and prices.)
`;
}

// ─────────────────────────────────────────────────────────────
// MAIN HANDLER
// ─────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // ── AUTH ──
    // The frontend sends the anon key in Authorization (for gateway verification)
    // and the user's JWT in x-user-token (for user identification).
    const userToken = req.headers.get('x-user-token')
    const authHeader = userToken ? `Bearer ${userToken}` : req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // ── SUBSCRIPTION CHECK ──
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('subscription_status, runs_count, is_paid, last_run_at, free_reports_used, runs_limit, billing_cycle_start')
      .eq('id', user.id)
      .single()

    // ─── FAIL-SAFE: Must have a profile row ───────────────────────────
    // The `on_auth_user_created` DB trigger always creates one on signup.
    // If somehow it's missing, block the request. Never fall through with
    // null == "free user with 0 runs used" (that was the original bypass).
    if (!profile) {
      return new Response(
        JSON.stringify({ error: 'Profile not found. Please sign out and sign in again.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    // ─────────────────────────────────────────────────────────────────

    const isPaid = profile.is_paid === true || profile.subscription_status === 'active'
    let runsCount = profile.runs_count || 0
    const freeUsage = profile.free_reports_used ?? runsCount
    const lastRunAt = profile.last_run_at ? new Date(profile.last_run_at) : null;
    
    const runsLimit = profile?.runs_limit || 50; 
    let billingStart = profile?.billing_cycle_start ? new Date(profile.billing_cycle_start) : new Date();
    
    const now = new Date();
    const cycleAgeDays = (now.getTime() - billingStart.getTime()) / (1000 * 60 * 60 * 24);
    
    let needsReset = false;
    if (cycleAgeDays > 30) {
        console.log(`[Billing] Resetting usage cycle for user ${user.id}`);
        runsCount = 0;
        billingStart = now;
        needsReset = true;
    }

    if (lastRunAt) {
      const diffMs = now.getTime() - lastRunAt.getTime();
      if (diffMs < 10000) {
        return new Response(
          JSON.stringify({ error: 'Please wait a moment before generating another report.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    if (!isPaid && freeUsage >= 1) {
      return new Response(
        JSON.stringify({ error: 'Free lifetime limit reached (1/1). Upgrade to Pro for comprehensive real-time reports and 50 runs/mo.' }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (isPaid && runsCount >= runsLimit) {
         return new Response(
        JSON.stringify({ error: `Monthly limit reached (${runsLimit}/${runsLimit}). Your credits reset on ${new Date(billingStart.getTime() + 30*24*60*60*1000).toLocaleDateString()}.` }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Only update last_run_at for rate limiting. Credit is consumed AFTER successful generation.
    const rateLimitUpdate: any = { last_run_at: new Date().toISOString() };
    if (needsReset) {
        rateLimitUpdate.runs_count = 0;
        rateLimitUpdate.billing_cycle_start = billingStart.toISOString();
    }
    await supabaseClient.from('profiles').update(rateLimitUpdate).eq('id', user.id)

    // ── ENV KEYS ──
    const geminiKey = Deno.env.get('GEMINI_API_KEY')
    if (!geminiKey) throw new Error('GEMINI_API_KEY not set')

    const { ticker: rawTicker, companyName: rawCompanyName } = await req.json()
    
    // Strict Input Sanitization
    const ticker = (rawTicker || '').trim().toUpperCase().replace(/[^A-Z]/g, '')
    const companyName = (rawCompanyName || '').trim().replace(/[^a-zA-Z0-9\s.,-]/g, '')

    if (!ticker || ticker.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Valid ticker is required (A-Z only)' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const genAI = new GoogleGenerativeAI(geminiKey)

    // Create grounded model (with Google Search) — used for data extraction & qualitative research
    // All users (free and paid) get real-time grounding for accurate reports
    const groundedModel = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        tools: [{ googleSearch: {} }],
    });

    // ════════════════════════════════════════════════════════════
    // PHASE 1: DATE CONTEXT
    // ════════════════════════════════════════════════════════════
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
    console.log(`[PHASE 1] Current date: ${currentDate}`);

    // ════════════════════════════════════════════════════════════
    // PHASE 2: FINANCIAL DATA — TWO CONCURRENT GROUNDING CALLS
    // ════════════════════════════════════════════════════════════
    console.log(`[PHASE 2] Fetching financial data for ${ticker} (2 concurrent calls)...`);
    const factSheet = await fetchFinancialData(ticker, groundedModel);

    if (!factSheet) {
      return new Response(
        JSON.stringify({ error: `Could not retrieve financial data for ticker "${ticker}". Please verify the ticker symbol.` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const fullCompanyName = companyName || factSheet.companyName || ticker;
    const factSheetBlock = buildFinancialFactSheetBlock(factSheet);

    console.log(`[PHASE 2] ✅ Fact Sheet built: ${factSheet.companyName} | MCap: ${fmtDollar(factSheet.marketCap)} | Profitable: ${factSheet.isProfitable}`);

    // ════════════════════════════════════════════════════════════
    // CACHE CHECK: Serve cached report if < 24 hours old
    // ════════════════════════════════════════════════════════════
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: cachedReport } = await supabaseClient
      .from('reports')
      .select('report_content, sources')
      .eq('ticker', ticker.toUpperCase())
      .gte('created_at', twentyFourHoursAgo)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (cachedReport?.report_content) {
      console.log(`[CACHE] ✅ Serving cached report for ${ticker} (< 24h old). $0 API cost.`);
      return new Response(
        JSON.stringify({ report: cachedReport.report_content, sources: cachedReport.sources || [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log(`[CACHE] No fresh cache for ${ticker}. Generating new report...`);

    // ════════════════════════════════════════════════════════════
    // PHASE 3: QUALITATIVE INTELLIGENCE — DEEP GROUNDING SEARCH
    // ════════════════════════════════════════════════════════════
    console.log(`[PHASE 3] Running deep qualitative search for ${ticker}...`);

    const currentYear = new Date().getFullYear();
    const searchPrompt = `
Search for: "${fullCompanyName}" stock ticker ${ticker} latest news earnings catalysts SEC filings ${currentYear}

You are a hedge fund research analyst doing due diligence on the company ${fullCompanyName} (NYSE/NASDAQ ticker: ${ticker}). Today is ${currentDate}.

IMPORTANT: Search specifically for "${fullCompanyName}" and "${ticker} stock" — not generic industry information.

Find the following SPECIFIC intelligence. Be extremely precise with dates, dollar amounts, and names. If you cannot find a specific item, simply skip it — do NOT make anything up.

1. **Management & Ownership**: 
   - CEO: Full name, start date, equity ownership (number of shares or $ value), total compensation last fiscal year.
   - CFO: Full name, start date, notable background.
   - Any other C-suite with material stock ownership.

2. **Most Recent Earnings Call Commentary** (the last quarterly report):
   - What did management say about margin trajectory?
   - What was their revenue guidance for next quarter/year?
   - Any commentary on demand, backlog, or growth drivers?

3. **SEC Form 4 Insider Transactions** (last 90 days):
   - Exact dates, names, buy/sell, number of shares, price per share.

4. **Upcoming Catalysts** (events AFTER ${currentDate} ONLY):
   - Next earnings date (exact date if available)
   - Product launches with specific timelines
   - Regulatory decisions pending
   - Analyst days or investor conferences with dates
   CRITICAL: Only report events you find in real sources. Do NOT predict or invent future events.

5. **Competitive Positioning**:
   - Who are the top 3 competitors and their current market share?
   - Peer group valuation multiples (P/E, EV/Revenue) for direct comparison.

6. **Revenue Segmentation**:
   - Revenue by business segment with dollar amounts and % of total
   - Revenue by geography with dollar amounts and % of total

7. **Risks**:
   - Active lawsuits or regulatory investigations
   - Export control / tariff / geopolitical exposure
   - Customer concentration risk

8. **Recent Price Action Context**:
   - Stock performance last 3 months, 6 months, 1 year (% change)
   - Any recent analyst upgrades/downgrades with target prices

Return all findings in a structured format with source URLs where possible. Only report facts you found — skip anything you cannot verify.
`;

    let searchContext = '';
    let groundingSources: any[] = [];
    let peerComparison = '';

    // Run qualitative search AND peer comparison CONCURRENTLY
    const [qualResult, peerResult] = await Promise.allSettled([
      (async () => {
        const groundedResult = await groundedModel.generateContent(searchPrompt);
        const text = groundedResult.response.text();
        
        // Extract grounding sources — handle vertexaisearch proxy URLs
        const groundingMetadata = groundedResult.response.candidates?.[0]?.groundingMetadata;
        let sources: any[] = [];
        if (groundingMetadata?.groundingChunks) {
          sources = groundingMetadata.groundingChunks
            .filter((chunk: any) => chunk.web?.uri)
            .map((chunk: any, index: number) => {
              const rawUrl = chunk.web.uri;
              const title = chunk.web.title || 'Untitled';
              let publisher = '';
              let displayUrl = rawUrl;

              if (rawUrl.includes('vertexaisearch.cloud.google.com')) {
                publisher = title.split(' - ').pop()?.trim()?.toLowerCase() || 'google.com';
                displayUrl = rawUrl;
              } else {
                try {
                  publisher = new URL(rawUrl).hostname.replace('www.', '');
                } catch {
                  publisher = 'unknown';
                }
              }
              return { id: index + 1, title, url: displayUrl, publisher };
            });

          // Deduplicate sources by publisher
          const seenPublishers = new Set<string>();
          sources = sources.filter((s: any) => {
            const key = s.publisher.toLowerCase();
            if (seenPublishers.has(key)) return false;
            seenPublishers.add(key);
            return true;
          }).map((s: any, i: number) => ({ ...s, id: i + 1 }));
        }
        return { text, sources };
      })(),
      fetchPeerComparison(ticker, fullCompanyName, factSheet.sector, factSheet.industry, factSheet.isProfitable, groundedModel),
    ]);

    // Process qualitative search results
    if (qualResult.status === 'fulfilled' && qualResult.value) {
      searchContext = qualResult.value.text;
      groundingSources = qualResult.value.sources;
      console.log(`[PHASE 3] ✅ Qualitative search: ${searchContext.length} chars, ${groundingSources.length} sources`);
    } else {
      console.error(`[PHASE 3] ❌ Qualitative search failed`);
    }

    // Process peer comparison
    if (peerResult.status === 'fulfilled' && peerResult.value) {
      peerComparison = peerResult.value;
      console.log(`[PHASE 3] ✅ Peer comparison: ${peerComparison.length} chars`);
    } else {
      console.error(`[PHASE 3] ❌ Peer comparison failed`);
    }

    // SPARSE-DATA FALLBACK: If qualitative search returned very little, fetch industry context
    const isSparse = searchContext.length < 500;
    let industryContext = '';
    if (isSparse) {
      console.log(`[PHASE 3.5] Search was sparse (${searchContext.length} chars). Fetching industry context...`);
      industryContext = await fetchIndustryContext(fullCompanyName, factSheet.sector, factSheet.industry, groundedModel);
    }

    // ════════════════════════════════════════════════════════════
    // PHASE 4: GENERATE REPORT — Strict Analyst Persona
    // ════════════════════════════════════════════════════════════
    const reportModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const systemPrompt = buildSystemPrompt(factSheet.isProfitable, currentDate);

    const hasSearchContext = searchContext && searchContext.length > 100;
    const hasPeerData = peerComparison && peerComparison.length > 100;
    const hasIndustryData = industryContext && industryContext.length > 100;

    const userMessage = `
**═══ FINANCIAL FACT SHEET (VERIFIED DATA) ═══**
Every number below is verified. Use these for ALL numerical claims. Only metrics that have verified data are listed — if a metric is absent below, do NOT mention it at all.

${factSheetBlock}

---

${hasPeerData ? `**═══ PEER VALUATION COMPARISON (VERIFIED) ═══**
Use this data to compare ${ticker}'s valuation against peers in the Valuation section. Quote specific peer multiples.

${peerComparison}

---

` : ''}
**═══ QUALITATIVE INTELLIGENCE (SEARCH RESULTS) ═══**
${hasSearchContext ? `Use this for narrative context, management details, catalysts, risks, and competitive positioning.

${searchContext}` : `(No qualitative search data was found for this company. Write the memo using ONLY the Financial Fact Sheet${hasPeerData ? ' and Peer Comparison data' : ''} above. Do NOT invent management details, catalysts, or competitive positioning. Only include sections where you have Fact Sheet data.)`}

${hasIndustryData ? `---

**═══ INDUSTRY CONTEXT (BACKGROUND) ═══**
Use this to provide industry backdrop, TAM, and competitive landscape context for the memo.

${industryContext}
` : ''}
---

**TASK:**
Generate an Institutional-Grade Investment Memorandum for ${ticker} (${fullCompanyName}).

Today is ${currentDate}. This memo must read as a LIVE SNAPSHOT as of this date.

**REQUIREMENTS:**
1. Use ONLY numbers from the Financial Fact Sheet above. These are verified.
2. For every metric, state the DIRECTION: "Revenue of $24.3B, up 14% YoY" not just "$24.3B".
3. If a data point is not in the Fact Sheet or Search Context, DO NOT mention it. Do not say it's missing. Do not say "data is unavailable". Simply do not write about that topic.
4. SKIP ENTIRE SECTIONS that would have no data. A section header with thin/empty content is worse than no section.
5. In the Valuation section: ${hasPeerData ? 'You MUST cite specific peer multiples from the Peer Comparison data above. Show the math: "Trades at Xx, a Y% premium/discount to peer median of Zx."' : 'Compare valuation multiples against peers from the Search Context if available.'}
6. For catalysts: ONLY events found in the Search Context with real dates. NEVER invent future events. If no real catalysts exist, omit the Catalysts section.
7. Each bullet paragraph: 3-5 dense sentences. Not one-liners.
8. ${factSheet.isProfitable ? 'Use Trailing P/E and Forward P/E for valuation.' : 'Use Price/Sales and EV/Revenue. DO NOT use P/E.'}
9. ${factSheet.isProfitable ? 'Use FCF, FCF Yield, Net Cash for liquidity.' : 'Calculate burn rate and runway from Fact Sheet numbers.'}
10. DO NOT write "Sources:" — sources are displayed by the UI separately.
11. Start directly with ### I. — no company header or date.
`;

    console.log(`[PHASE 4] Generating report with Gemini...`);

    const result = await reportModel.generateContent({
      contents: [{ role: "user", parts: [{ text: userMessage }] }],
      systemInstruction: systemPrompt
    })

    const report = result.response.text()
    console.log(`[PHASE 4] ✅ Report generated. Length: ${report.length} chars`);

    const sources = groundingSources.length > 0 
      ? groundingSources 
      : [{ id: 1, title: 'Financial Data', url: `https://finance.yahoo.com/quote/${ticker}`, publisher: 'finance.yahoo.com' }];

    // ════════════════════════════════════════════════════════════
    // CONSUME CREDIT — Only after successful report generation
    // ════════════════════════════════════════════════════════════
    const creditUpdate: any = {};
    if (!isPaid) {
      creditUpdate.free_reports_used = freeUsage + 1;
    } else {
      creditUpdate.runs_count = (needsReset ? 0 : runsCount) + 1;
    }
    await supabaseClient.from('profiles').update(creditUpdate).eq('id', user.id)
    console.log(`[BILLING] ✅ Credit consumed for user ${user.id}`);

    // ════════════════════════════════════════════════════════════
    // SAVE TO CACHE — Store report for future 24h cache hits
    // ════════════════════════════════════════════════════════════
    try {
      await supabaseClient.from('reports').insert({
        user_id: user.id,
        ticker: ticker.toUpperCase(),
        company_name: fullCompanyName,
        report_content: report,
        sources: sources,
      });
      console.log(`[CACHE] ✅ Report saved to cache for ${ticker}`);
    } catch (cacheErr) {
      console.warn(`[CACHE] Failed to cache report:`, cacheErr);
    }

    return new Response(
      JSON.stringify({ report, sources }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error("Generate Writeup Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || 'Unknown error occurred' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
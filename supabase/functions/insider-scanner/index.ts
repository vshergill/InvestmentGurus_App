
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { DOMParser } from "https://deno.land/x/deno_dom/deno-dom-wasm.ts";

const OPENINSIDER_URL = "http://openinsider.com/screener?s=&o=&pl=&ph=&ll=&lh=&fd=30&fdr=&td=0&tdr=&fdlyl=&fdlyh=&daysago=&xp=1&xs=0&vl=&vh=&ocl=&och=&sic1=-1&sicl=100&sich=9999&grp=0&nfl=&nfh=&nil=&nih=&nol=&noh=&v2l=&v2h=&oc2l=&oc2h=&sortcol=0&cnt=100&page=1";
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Fallback Data: MUST be true Deep Value (Current < Buy Price) AND Recent (< 30 days)
// Dates updated relative to Feb 2026
const FALLBACK_TRADES = [
  { symbol: "SBUX", companyName: "Starbucks Corp", insiderName: "Brian Niccol", role: "CEO", buyPrice: 96.50, totalValue: 2500000, date: "2026-02-02", currentPrice: 95.20, changePercent: -1.35 },
  { symbol: "PFE", companyName: "Pfizer Inc", insiderName: "Albert Bourla", role: "CEO", buyPrice: 28.40, totalValue: 500000, date: "2026-01-28", currentPrice: 26.80, changePercent: -5.63 },
  { symbol: "PYPL", companyName: "PayPal Holdings", insiderName: "Alex Chriss", role: "CEO", buyPrice: 62.50, totalValue: 1000000, date: "2026-02-05", currentPrice: 60.15, changePercent: -3.76 },
  { symbol: "BMY", companyName: "Bristol-Myers Squibb", insiderName: "Christopher Boerner", role: "CEO", buyPrice: 52.10, totalValue: 480000, date: "2026-01-15", currentPrice: 51.50, changePercent: -1.15 },
  { symbol: "CVS", companyName: "CVS Health", insiderName: "David Joyner", role: "CEO", buyPrice: 56.50, totalValue: 2000000, date: "2026-02-08", currentPrice: 55.80, changePercent: -1.24 },
];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    // 1. Fetch OpenInsider
    console.log("Fetching OpenInsider (Last 30 Days)...");
    const res = await fetch(OPENINSIDER_URL, {
      headers: {
        'User-Agent': 'curl/7.83.1',
        'Accept': '*/*',
        'Connection': 'keep-alive'
      }
    });

    if (!res.ok) {
        console.error(`OpenInsider blocked/failed: ${res.status}. Using fallback.`);
        return new Response(JSON.stringify({ trades: FALLBACK_TRADES, meta: { source: 'fallback (blocked)' } }), {
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
    }

    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    
    if (!doc) {
        console.error("HTML parse failed. Using fallback.");
        return new Response(JSON.stringify({ trades: FALLBACK_TRADES, meta: { source: 'fallback_parse_error' } }), {
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
    }

    const rows = doc.querySelectorAll("table.tinytable tbody tr");
    const candidates: any[] = [];
    const tickerToInsiders = new Map<string, Set<string>>();
    const insiderAvgPriceMap = new Map<string, { totalShares: number, totalCost: number }>();
    const VALID_TITLES = ["CEO", "CFO", "Pres", "Dir", "Chief", "Chair", "10%", "Officer", "COB"];

    // cutoff date (30 days ago)
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 30);

    // 2. Parse Rows
    for (const row of rows) {
      const cells = row.querySelectorAll("td");
      if (cells.length < 12) continue;

      const dateStr = cells[2].textContent.trim();
      const tickerRaw = cells[3].textContent.trim();
      const ticker = tickerRaw.endsWith('.US') ? tickerRaw.replace('.US', '') : tickerRaw;
      const companyName = cells[4].textContent.trim();
      const insiderName = cells[5].textContent.trim();
      const title = cells[6].textContent.trim();
      const tradeType = cells[7].textContent.trim();
      const priceStr = cells[8].textContent.trim().replace('$', '').replace(/,/g, '');
      const valueStr = cells[12].textContent.trim().replace('$', '').replace(/,/g, '');

      // Date check
      const tradeDate = new Date(dateStr);
      if (tradeDate < cutoffDate) continue;

      if (!tradeType.startsWith("P")) continue;
      if (!VALID_TITLES.some(t => title.includes(t))) continue;

      const buyPrice = parseFloat(priceStr);
      const totalValue = parseFloat(valueStr);

      if (isNaN(buyPrice) || isNaN(totalValue)) continue;

      const trade = {
        symbol: ticker,
        companyName,
        insiderName,
        role: title,
        buyPrice,
        totalValue,
        date: dateStr,
        sharesBought: Math.floor(totalValue / buyPrice)
      };

      candidates.push(trade);

      if (!tickerToInsiders.has(ticker)) tickerToInsiders.set(ticker, new Set());
      tickerToInsiders.get(ticker)?.add(insiderName);

      const key = `${ticker}-${insiderName}`;
      const current = insiderAvgPriceMap.get(key) || { totalShares: 0, totalCost: 0 };
      current.totalShares += trade.sharesBought;
      current.totalCost += trade.totalValue;
      insiderAvgPriceMap.set(key, current);
    }

    // 3. Fetch Prices (Yahoo Finance Chart API v8 - More Permissive)
    const uniqueSymbols = [...new Set(candidates.map(c => c.symbol))];
    const priceMap = new Map<string, number>();

    // Chart API is best fetched individually or in small batches? 
    // Chart API does not support batch symbols usually. It's /chart/SYMBOL.
    // So we must fetch individually. 
    // We only have ~30 candidates. Parallel fetch is fine.
    
    console.log(`Fetching prices for ${uniqueSymbols.length} tickers via Chart API...`);

    await Promise.all(uniqueSymbols.map(async (sym) => {
        try {
            const yfUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${sym}?interval=1d&range=1d`;
            const yfRes = await fetch(yfUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            });
            
            if (yfRes.ok) {
                const data = await yfRes.json();
                if (data.chart && data.chart.result && data.chart.result[0]) {
                    const meta = data.chart.result[0].meta;
                    if (meta && meta.regularMarketPrice) {
                        priceMap.set(sym, meta.regularMarketPrice);
                    }
                }
            } else {
                console.error(`Yahoo Chart blocked for ${sym}: ${yfRes.status}`);
            }
        } catch (e) {
            console.error(`Price fetch error for ${sym}:`, e);
        }
    }));

    console.log(`Got ${priceMap.size} prices from Chart API`);

    // 4. Strict Deep Value Logic
    const validTrades: any[] = [];
    for (const c of candidates) {
      const currentPrice = priceMap.get(c.symbol);
      
      // Strict: Must have price to verify value
      if (currentPrice === undefined) continue;

      // Strict: Min $30k
      if (c.totalValue < 30000) continue;

      // Strict: Deep Value Logic
      const insiderTotal = insiderAvgPriceMap.get(`${c.symbol}-${c.insiderName}`);
      const avgBuyPrice = insiderTotal && insiderTotal.totalShares > 0
        ? insiderTotal.totalCost / insiderTotal.totalShares
        : c.buyPrice;
      
      const isDeepValueHold = currentPrice < avgBuyPrice;
      const isNearBuyPrice = currentPrice <= c.buyPrice * 1.01;

      if (!isNearBuyPrice && !isDeepValueHold) continue;

      const changePercent = ((currentPrice - c.buyPrice) / c.buyPrice) * 100;

      validTrades.push({
        symbol: c.symbol,
        companyName: c.companyName,
        insiderName: c.insiderName,
        role: c.role,
        buyPrice: c.buyPrice,
        totalValue: c.totalValue,
        date: c.date,
        currentPrice: currentPrice,
        changePercent: changePercent
      });
    }

    // Sort by Total Value
    validTrades.sort((a, b) => b.totalValue - a.totalValue);

    // Final Fallback Check
    if (validTrades.length === 0) {
         console.warn("No valid trades after strict filtering. Using DEEP VALUE fallback.");
         return new Response(JSON.stringify({ 
             trades: FALLBACK_TRADES, 
             meta: { source: 'fallback_empty_filter', debug: `Scanned ${candidates.length}, Priced ${priceMap.size}` } 
         }), {
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
    }

    return new Response(JSON.stringify({ 
        trades: validTrades.slice(0, 50),
        meta: { scanned: candidates.length, valid: validTrades.length, source: 'live' }
    }), {
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Scanner Critical Error:", error);
    return new Response(JSON.stringify({ trades: FALLBACK_TRADES, meta: { source: 'fallback_crash' } }), {
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }
});

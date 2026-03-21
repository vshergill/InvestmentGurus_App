import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { GoogleGenerativeAI } from 'npm:@google/generative-ai'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ── Tavily Search ──────────────────────────────────────────────────────────────
async function tavilySearch(query: string, apiKey: string, maxResults = 5): Promise<any[]> {
  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: 'advanced',
        include_answer: true,
        max_results: maxResults,
      }),
    });
    if (!res.ok) { console.error(`Tavily fail: ${res.status}`); return []; }
    const data = await res.json();
    return data.results || [];
  } catch (e) { console.error('Tavily error:', e); return []; }
}

// ── Main Handler ───────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    // ── AUTH & LIMITS ──
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('subscription_status, runs_count, is_paid, runs_limit, billing_cycle_start, free_reports_used')
      .eq('id', user.id)
      .single()

    const isPaid = profile?.is_paid === true || profile?.subscription_status === 'active'
    let runsCount = profile?.runs_count || 0
    // Use legacy runs_count if free_reports_used is null (migration safety)
    const freeUsage = profile?.free_reports_used ?? runsCount
    
    // Pro Limits Logic
    const runsLimit = profile?.runs_limit || 50; 
    let billingStart = profile?.billing_cycle_start ? new Date(profile.billing_cycle_start) : new Date();
    
    // Check if billing cycle needs reset (30 days)
    const now = new Date();
    const cycleAgeDays = (now.getTime() - billingStart.getTime()) / (1000 * 60 * 60 * 24);
    
    // If cycle is older than 30 days, reset count
    let needsReset = false;
    if (cycleAgeDays > 30) {
        console.log(`[Billing] Resetting usage cycle for user ${user.id}`);
        runsCount = 0;
        billingStart = now;
        needsReset = true;
    }

    // LIMIT CHECK
    // 1. Free Limit (Lifetime: 3 runs)
    if (!isPaid && freeUsage >= 3) {
      return new Response(
        JSON.stringify({ error: 'Free limit reached (3/3). Upgrade to Pro for comprehensive live data and 50 runs/mo.' }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    // 2. Pro Limit (Hard Cap)
    if (isPaid && runsCount >= runsLimit) {
         return new Response(
        JSON.stringify({ error: `Monthly limit reached (${runsLimit}/${runsLimit}). Your credits reset on ${new Date(billingStart.getTime() + 30*24*60*60*1000).toLocaleDateString()}.` }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Update usage stats (we do this early to prevent abuse even if function fails later, 
    // but ideally we do it after success. Since this is expensive, we might want to charge upfront? 
    // Let's stick to update after success for UX, or update here. 
    // Actually, update here is safer against spam. But let's follow generate-writeup pattern (wait? no generate-writeup updated before generation? No, it updated BEFORE generation in my previous edit?
    // Let's check generate-writeup again. 
    // In generate-writeup, I put the update logic BEFORE generation. Yes.
    // So I will do the same here. Update usage first.
    
    const updates: any = { last_run_at: new Date().toISOString() };
    if (!isPaid) {
      updates.free_reports_used = freeUsage + 1;
    } else {
       updates.runs_count = runsCount + 1;
    }
    
    if (needsReset) {
        updates.runs_count = 1; 
        updates.billing_cycle_start = billingStart.toISOString();
    }
    
    await supabaseClient.from('profiles').update(updates).eq('id', user.id)

    // ── ENV KEYS ──
    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    const tavilyKey = Deno.env.get('TAVILY_API_KEY');

    if (!geminiKey) throw new Error('GEMINI_API_KEY not set');
    // Tavily is only required for paid users — free tier bypasses all searches
    if (!tavilyKey && isPaid) throw new Error('TAVILY_API_KEY not set');

    const { ticker, currentPrice, companyName } = await req.json();
    if (!ticker) return new Response(JSON.stringify({ error: 'Ticker required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const searchBase = companyName ? `"${companyName}" ${ticker}` : `${ticker} stock`;
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    console.log(`[ValuationCrucible] Starting pipeline for ${ticker} @ $${currentPrice}`);

    let sourcesContext = '';
    const allResults: any[] = [];
    
    if (isPaid) {
      // ── STAGE 1: Parallel Tavily searches for financial data + catalysts ──────
      const queries = [
        // Financial data
        `${searchBase} free cash flow FCF TTM 2025 2024 annual`,
        `${searchBase} revenue growth rate CAGR 2023 2024 2025`,
        `${searchBase} EBITDA operating margin gross margin net income 2024 2025`,
        `${searchBase} market capitalization shares outstanding enterprise value`,
        `${searchBase} WACC cost of capital beta debt equity ratio`,
        // Catalysts & events
        `${searchBase} upcoming catalysts 2026 earnings date product launch FDA approval`,
        `${searchBase} analyst price target consensus estimate 2026`,
        // Short interest (Shkreli edge)
        `${searchBase} short interest percent float short squeeze days to cover`,
        // Competitive position
        `${searchBase} competitors market share industry position moat`,
      ];

      console.log(`[ValuationCrucible] Executing ${queries.length} Tavily searches...`);
      const searchResults = await Promise.all(queries.map(q => tavilySearch(q, tavilyKey, 4)));

      // Flatten & deduplicate
      const seenUrls = new Set<string>();
      for (const batch of searchResults) {
        for (const r of batch) {
          if (r.url && !seenUrls.has(r.url)) {
            seenUrls.add(r.url);
            allResults.push(r);
          }
        }
      }

      sourcesContext = allResults.slice(0, 30).map((r, i) =>
        `[${i + 1}] ${r.title || 'Untitled'} (${r.url ? new URL(r.url).hostname.replace('www.', '') : 'unknown'})\nExcerpt: ${(r.content || '').slice(0, 600)}`
      ).join('\n\n');

      console.log(`[ValuationCrucible] Compiled ${allResults.length} unique sources. Sending to Gemini...`);
    } else {
      console.log(`[ValuationCrucible] Free tier: Bypassing Tavily searches to save costs.`);
      sourcesContext = "NOTE: User is on the free tier. Do NOT use external search. Rely entirely on your own internal knowledge to estimate the financials and build the valuation model based on historical context. Be explicit if you are estimating.";
    }

    // ── STAGE 2: Gemini structured extraction ─────────────────────────────────
    const genAI = new GoogleGenerativeAI(geminiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const systemPrompt = `You are a quantitative equity analyst. You ONLY output valid JSON.
You NEVER output markdown, prose, or commentary.
You NEVER use the words "significant", "substantial", "strong", or "global" unless followed by a number.
If you cannot find a data point, use null — NEVER fabricate numbers.
Today is ${today}.`;

    const userPrompt = `
TASK: Extract financial data and build a valuation model for ${ticker} (${companyName || 'Unknown'}).
Current stock price: $${currentPrice || 'unknown'}.

SEARCH RESULTS (USE THESE — DO NOT HALLUCINATE):
${sourcesContext}

OUTPUT STRICT JSON matching this schema exactly. No markdown. No backticks. Just raw JSON:

{
  "companyName": "string",
  "ticker": "${ticker}",
  "currentPrice": number or null,
  "marketCap": number or null (in billions, e.g. 150.5),
  "enterpriseValue": number or null (in billions),
  
  "financials": {
    "revenueTTM": number or null (in billions),
    "revenueGrowthRate": number or null (as decimal, e.g. 0.15 for 15%),
    "fcfTTM": number or null (in billions),
    "fcfMargin": number or null (as decimal),
    "ebitdaTTM": number or null (in billions),
    "ebitdaMargin": number or null (as decimal),
    "grossMargin": number or null (as decimal),
    "netIncome": number or null (in billions),
    "sharesOutstanding": number or null (in billions)
  },
  
  "dcfInputs": {
    "estimatedWACC": number (as decimal, e.g. 0.10 for 10%. Use 0.08-0.12 for large cap, 0.10-0.15 for mid cap, 0.12-0.20 for small/biotech. Estimate based on sector risk.),
    "terminalGrowthRate": number (as decimal, typically 0.02-0.03),
    "impliedGrowthRate": number or null (as decimal — what growth rate does the current price imply given a 2-stage DCF with 10-year horizon?)
  },
  
  "scenarios": [
    {
      "name": "BEAR",
      "probability": number (0-1, e.g. 0.20),
      "targetPrice": number,
      "returnPct": number (as decimal, e.g. -0.35 for -35%),
      "thesis": "string (1-2 sentences, specific, no fluff)",
      "catalyst": "string (specific event with approximate date)",
      "catalystDate": "string (ISO date or 'Q2 2026' format)",
      "keyAssumptions": {
        "revenueGrowth": number (as decimal),
        "fcfMargin": number (as decimal),
        "multiple": number (EV/EBITDA or P/E used)
      }
    },
    {
      "name": "BASE",
      "probability": number,
      "targetPrice": number,
      "returnPct": number,
      "thesis": "string",
      "catalyst": "string",
      "catalystDate": "string",
      "keyAssumptions": {
        "revenueGrowth": number,
        "fcfMargin": number,
        "multiple": number
      }
    },
    {
      "name": "BULL",
      "probability": number,
      "targetPrice": number,
      "returnPct": number,
      "thesis": "string",
      "catalyst": "string",
      "catalystDate": "string",
      "keyAssumptions": {
        "revenueGrowth": number,
        "fcfMargin": number,
        "multiple": number
      }
    }
  ],
  
  "shortInterest": {
    "shortPercentFloat": number or null (as decimal),
    "daysToCover": number or null,
    "shortSqueezePotential": "LOW" | "MEDIUM" | "HIGH" | null
  },
  
  "peerComparison": {
    "peers": ["string", "string", "string"],
    "currentMultiple": number or null (EV/EBITDA or P/E — specify which),
    "multipleType": "EV/EBITDA" | "P/E" | "EV/Revenue",
    "peerAvgMultiple": number or null,
    "premiumDiscount": number or null (as decimal, positive = premium, negative = discount)
  },
  
  "catalysts": [
    {
      "event": "string",
      "expectedDate": "string",
      "impact": "POSITIVE" | "NEGATIVE" | "NEUTRAL",
      "magnitude": "LOW" | "MEDIUM" | "HIGH"
    }
  ],
  
  "verdictSignal": "STRONG_BUY" | "BUY" | "HOLD" | "SELL" | "STRONG_SELL",
  "expectedReturn": number (probability-weighted return as decimal),
  "annualizedIRR": number or null (as decimal — based on nearest catalyst date)
}

RULES:
1. Probabilities across scenarios MUST sum to 1.0
2. Bear targetPrice MUST be below currentPrice, Bull MUST be above
3. Each catalyst MUST have a specific date (even if approximate like "Q2 2026")
4. For impliedGrowthRate: solve for the growth rate g where currentPrice = FCF*(1+g)/(WACC-g) approximately
5. verdictSignal is derived from expectedReturn: >15% = STRONG_BUY, 5-15% = BUY, -5% to 5% = HOLD, -15% to -5% = SELL, <-15% = STRONG_SELL
6. annualizedIRR = ((1 + expectedReturn) ^ (1 / yearsToNearestCatalyst)) - 1
`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      systemInstruction: systemPrompt,
    });

    const rawText = result.response.text();
    // Strip markdown fences if present
    const jsonString = rawText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

    let parsed: any;
    try {
      parsed = JSON.parse(jsonString);
    } catch (parseErr) {
      console.error('[ValuationCrucible] JSON parse failed. Raw:', jsonString.slice(0, 500));
      throw new Error('Model returned invalid JSON. Retry.');
    }

    // ── STAGE 3: Server-side math validation & enrichment ─────────────────────
    // Re-calculate expectedReturn from scenarios to prevent hallucinated math
    if (parsed.scenarios && Array.isArray(parsed.scenarios)) {
      let sumProb = 0;
      let weightedReturn = 0;
      for (const s of parsed.scenarios) {
        sumProb += s.probability || 0;
        weightedReturn += (s.probability || 0) * (s.returnPct || 0);
      }
      // Normalize probabilities if they don't sum to 1
      if (Math.abs(sumProb - 1.0) > 0.05 && sumProb > 0) {
        for (const s of parsed.scenarios) {
          s.probability = (s.probability || 0) / sumProb;
        }
        weightedReturn = parsed.scenarios.reduce((acc: number, s: any) => acc + (s.probability || 0) * (s.returnPct || 0), 0);
      }
      parsed.expectedReturn = Math.round(weightedReturn * 10000) / 10000;

      // Re-derive verdictSignal
      if (parsed.expectedReturn > 0.15) parsed.verdictSignal = 'STRONG_BUY';
      else if (parsed.expectedReturn > 0.05) parsed.verdictSignal = 'BUY';
      else if (parsed.expectedReturn > -0.05) parsed.verdictSignal = 'HOLD';
      else if (parsed.expectedReturn > -0.15) parsed.verdictSignal = 'SELL';
      else parsed.verdictSignal = 'STRONG_SELL';

      // Re-calculate annualizedIRR from nearest catalyst
      const nearestDate = parsed.scenarios
        .map((s: any) => s.catalystDate)
        .filter((d: any) => d)
        .map((d: string) => {
          // Parse Q-format dates
          const qMatch = d.match(/Q(\d)\s*(\d{4})/);
          if (qMatch) {
            const month = (parseInt(qMatch[1]) - 1) * 3 + 1;
            return new Date(parseInt(qMatch[2]), month, 1);
          }
          const parsed = new Date(d);
          return isNaN(parsed.getTime()) ? null : parsed;
        })
        .filter((d: any) => d !== null)
        .sort((a: Date, b: Date) => a.getTime() - b.getTime())[0];

      if (nearestDate) {
        const yearsToEvent = Math.max((nearestDate.getTime() - Date.now()) / (365.25 * 24 * 60 * 60 * 1000), 0.04);
        const er = parsed.expectedReturn;
        if (er > -1) {
          parsed.annualizedIRR = Math.round((Math.pow(1 + er, 1 / yearsToEvent) - 1) * 10000) / 10000;
        }
      }
    }

    // Build source list for frontend
    const sources = allResults.slice(0, 15).map((r, i) => ({
      id: i + 1,
      title: r.title || 'Untitled',
      url: r.url || '',
      publisher: r.url ? new URL(r.url).hostname.replace('www.', '') : 'Unknown',
    }));

    console.log(`[ValuationCrucible] Success. Verdict: ${parsed.verdictSignal}, E[R]: ${(parsed.expectedReturn * 100).toFixed(1)}%`);

    return new Response(
      JSON.stringify({ model: parsed, sources }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('[ValuationCrucible] Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

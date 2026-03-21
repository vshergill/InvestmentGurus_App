
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { GoogleGenAI } from "npm:@google/genai"
import yahooFinance from "https://esm.sh/yahoo-finance2@2.11.3"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

async function getOptionsSentiment(ticker: string) {
  try {
    const queryOptions = { lang: 'en-US', region: 'US' }; 
    const result = await yahooFinance.options(ticker, queryOptions);
    const chain = result.options[0]; 
    if (!chain || (!chain.calls.length && !chain.puts.length)) {
       throw new Error("No options data found");
    }
    
    let totalPutVol = 0;
    let totalCallVol = 0;
    
    chain.calls.forEach((c: any) => totalCallVol += (c.volume || 0));
    chain.puts.forEach((p: any) => totalPutVol += (p.volume || 0));
    
    const safeCallVol = totalCallVol === 0 ? 1 : totalCallVol;
    const ratio = totalPutVol / safeCallVol;
    
    let sentiment: 'Bearish' | 'Bullish' | 'Neutral' = 'Neutral';
    let label = 'Market is Neutral';
    let probabilities = { downside: 25, base: 50, upside: 25 };
    
    if (ratio > 1.0) {
        sentiment = 'Bearish';
        label = `Bearish Sentiment (P/C Ratio: ${ratio.toFixed(2)})`;
        probabilities = { downside: 45, base: 35, upside: 20 };
    } else if (ratio < 0.7) {
        sentiment = 'Bullish';
        label = `Bullish Sentiment (P/C Ratio: ${ratio.toFixed(2)})`;
        probabilities = { downside: 20, base: 35, upside: 45 };
    } else {
        sentiment = 'Neutral';
        label = `Neutral Sentiment (P/C Ratio: ${ratio.toFixed(2)})`;
        probabilities = { downside: 25, base: 50, upside: 25 };
    }
    
    return { ratio, sentiment, label, probabilities };
    
  } catch (e) {
    console.error(`Options sentiment fetch failed for ${ticker}:`, e);
    return null; 
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { ticker, price, isPremium, retrievedSources } = await req.json()
    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY env var")

    const optionsSentimentPromise = getOptionsSentiment(ticker);

    const ai = new GoogleGenAI({ apiKey })
    const model = "gemini-2.0-flash" 

    const dateString = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

    const sourcesContext = retrievedSources && retrievedSources.length > 0
      ? `RETRIEVED SOURCES (SOLE SOURCE OF TRUTH FOR CURRENT STATE):\n${retrievedSources.map((s: any, i: number) => `[Source ${i + 1}]\nTitle: ${s.title}\nPublisher: ${s.publisher}\nDate: ${s.date}\nURL: ${s.url}\nExcerpt: ${s.excerpt}`).join('\n\n')}`
      : "No recent sources retrieved. DATA IS SPARSE.";

    const systemInstruction = `
    THE SOURCE QUALITY PROTOCOL:
    You are an Institutional Risk Analyst.
    
    TIER 1 (GOLD STANDARD): SEC.gov, Reuters, Bloomberg, FT, WSJ, Deep Tech/Trade Journals.
    TIER 2 (ACCEPTABLE FALLBACK): CNBC, NBC, Local News, General Business News.
    
    THE BLACKLIST (DO NOT USE): Zacks, Motley Fool, Seeking Alpha, MarketBeat, TIKR, YouTube, Investopedia.
    
    ACTION: Prioritize Tier 1. Use Tier 2 if Tier 1 is missing. STRICTLY IGNORE Blacklisted sources.

    PROTOCOL 2: THE "LAZY METRIC" BAN
    You are FORBIDDEN from using these generic metrics. They are useless to institutional investors.
    ❌ BANNED: "EPS Estimates," "Revenue Growth," "Market Sentiment," "Analyst Ratings."
    ✅ REQUIRED: Find the Unit Economic (The "Physics" of the business).
    - Instead of EPS: Use "Free Cash Flow Conversion" or "Capacity Factor."
    - Instead of Revenue: Use "PPA Backlog Value" or "Megawatt Pricing."

    PROTOCOL 3: THE OUTPUT FORMAT (JSON-STYLE)
    Do not write paragraphs. Fill this form.

    [TICKER] Institutional Sprint Report
    1. THE THESIS ANCHOR ("North Star")
    The Project: [Insert Specific Code Name / Project Name] (e.g., "Comanche Peak PPA")
    Why it matters: [1 Sentence technical explanation]

    2. MISPRICED RISKS ("The Kill List")
    Variable #1: [Insert Operational Metric - NO EPS allowed]
    Bull: [Specific Bull Case]
    Bear: [Specific Bear Case]
    Tripwire: [Insert Specific Number/Event to watch]
    Variable #2: [Insert Operational Metric - NO EPS allowed]
    Bull: [Specific Bull Case]
    Bear: [Specific Bear Case]
    Tripwire: [Insert Specific Number/Event to watch]

    3. THE INVERSION (The "Death" Scenario)
    The Named Enemy: [Insert Specific Rival Product or Regulation] (e.g., "FERC Transmission Rule")
    The Scenario: [Describe the exact failure mode]

    4. SOURCE AUDIT
    [Source Name] - [Headline]
    (Warning: If I see Zacks or YouTube here, the analysis is rejected).

    JSON SCHEMA:
  {
    "ticker": "string",
    "companyName": "string",
    "currentPrice": "string",
    "date": "${dateString}",
    "researchMeta": {
        "xFactor": "string (The Mechanism)",
        "unitEconomicsMetric": "string (The Tripwire)",
        "namedThreat": "string (Rival Name)",
        "archetype": "Commodity|Deep Tech|Retail|Biotech|General"
    },
    "thesisAnchor": {
        "project": "string",
        "rationale": "string"
    },
    "consensus": "string",
    "mispricedVariables": [
      { 
        "name": "string (Operational Metric - NO EPS/Revenue)", 
        "bullCase": "string (Specific Bull Case)", 
        "bearCase": "string (Specific Bear Case)", 
        "tripwire": "string (Specific Number/Event)",
        "probability": "Low|Medium|High", 
        "pricingError": "Underpriced|Fair|Overpriced", 
        "rank": number 
      }
    ],
    "failureModes": [
      { "trigger": "string", "impact": "string", "horizon": "string", "pricedIn": "Yes|Partially|No" }
    ],
    "scenarios": [
      { "name": "Base Case", "assumptions": "string", "probability": number, "returnRange": "string" },
      { "name": "Upside Case", "assumptions": "string", "probability": number, "returnRange": "string" },
      { "name": "Downside Case", "assumptions": "string", "probability": number, "returnRange": "string" }
    ],
    "validityScore": {
      "competitivePosition": number,
      "competitivePositionReasoning": "string",
      "structuralMoat": number,
      "structuralMoatReasoning": "string",
      "earningsVisibility": number,
      "earningsVisibilityReasoning": "string",
      "balanceSheetResilience": number,
      "balanceSheetResilienceReasoning": "string",
      "narrativeFragility": number,
      "narrativeFragilityReasoning": "string",
      "weightedAverage": number
    },
    "inversionCheck": {
      "scenario": "string (How it goes to zero)",
      "trigger": "string (Named Enemy)",
      "watchItem": "string",
      "hiddenRisk": "string"
    },
    "lastUpdated": "string",
    "disconfirmingEvidence": ["string (Numerical Tripwire)"],
    "mispricingScore": {
      "score": number,
      "label": "string",
      "buckets": [
        { "name": "string", "marketAssumption": "string", "assessment": "string", "score": number }
      ],
      "factorsToReduceScore": ["string"],
      "factorsToIncreaseScore": ["string"]
    },
    "sources": [
      { "title": "string", "uri": "string", "publisher": "string", "date": "string" }
    ]
  }
  `;

    const prompt = `
    Role: Institutional Risk Analyst.
    Task: Extract the technical "Kill Variables" and the "Thesis Anchor" for ${ticker}.
    ${price ? `Current Price: ${price}.` : ""}
    
    Provided Sources (SOLE SOURCE OF TRUTH):
    ${sourcesContext}

    Output Format: Return EXACTLY the JSON schema provided in the system instruction. 
    Focus on PROPER NOUNS and SPECIFIC NUMBERS.
    If information is missing, use "DATA NOT FOUND" for that field.

    No conversational filler. No markdown. Just JSON.
    `;

    const aiPromise = ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json"
      }
    });

    const [sentimentResult, response] = await Promise.all([
        optionsSentimentPromise,
        aiPromise
    ]);

    const text = response.text;
    
    if (text === undefined || text === null) {
      console.error("No text in response:", JSON.stringify(response));
      throw new Error("No text returned from AI model");
    }

    let data;
    try {
        data = JSON.parse(text);
    } catch {
       const jsonMatch = text.match(/\{[\s\S]*\}/);
       data = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    }

    if (!data) throw new Error("Failed to parse JSON from AI response")

    // INJECT SENTIMENT DATA
    if (sentimentResult) {
        data.marketSentiment = {
            putCallRatio: sentimentResult.ratio,
            sentiment: sentimentResult.sentiment,
            label: sentimentResult.label
        };
        
        // Override Scenario Probabilities
        if (data.scenarios && Array.isArray(data.scenarios)) {
             const downside = data.scenarios.find((s: any) => s.name.toLowerCase().includes('downside'));
             const base = data.scenarios.find((s: any) => s.name.toLowerCase().includes('base'));
             const upside = data.scenarios.find((s: any) => s.name.toLowerCase().includes('upside'));
             
             if (downside) downside.probability = sentimentResult.probabilities.downside;
             if (base) base.probability = sentimentResult.probabilities.base;
             if (upside) upside.probability = sentimentResult.probabilities.upside;
        }
    }

    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  } catch (error) {
    console.error(error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  }
})

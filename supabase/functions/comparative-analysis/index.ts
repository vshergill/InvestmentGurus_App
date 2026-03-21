
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { GoogleGenAI } from "npm:@google/genai"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { ticker1: rawT1, ticker2: rawT2, isPremium } = await req.json()
    
    // Strict Input Sanitization
    const ticker1 = (rawT1 || '').trim().toUpperCase().replace(/[^A-Z]/g, '')
    const ticker2 = (rawT2 || '').trim().toUpperCase().replace(/[^A-Z]/g, '')

    if (!ticker1 || !ticker2) {
      throw new Error("Valid tickers are required (A-Z only)")
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY env var")

    const ai = new GoogleGenAI({ apiKey })
    const model = "gemini-3.0-pro" 

    const dateString = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

    const systemInstruction = `
    INSTITUTIONAL COMPARATIVE FRAGILITY ANALYSIS:
    Compare ${ticker1} and ${ticker2} through the lens of "Narrative Fragility" and "Assumption Stretch".
    
    CRITICAL FOCUS:
    - Instead of identifying who is "better", identify who is more FRAGILE.
    - Focus exclusively on: Assumption Stretch, Timeline Dependencies, and Narrative Vulnerability.
    
    JSON SCHEMA:
    {
      "tickers": ["${ticker1}", "${ticker2}"],
      "companyNames": ["string", "string"],
      "date": "${dateString}",
      "comparisonTable": [
        { "factor": "Growth Assumption", "ticker1Value": "string", "ticker2Value": "string", "fragilityImpact": "string" },
        { "factor": "Margin Dependency", "ticker1Value": "string", "ticker2Value": "string", "fragilityImpact": "string" },
        { "factor": "Regulatory / Exogenous", "ticker1Value": "string", "ticker2Value": "string", "fragilityImpact": "string" }
      ],
      "assumptionStretch": [
        { "ticker": "${ticker1}", "score": number, "reasoning": "string" },
        { "ticker": "${ticker2}", "score": number, "reasoning": "string" }
      ],
      "winner": {
        "ticker": "string",
        "rationale": "Which stock's price is more fragile based on current market narratives?"
      },
      "narrativeFragilitySummary": "string"
    }
  `;

    const prompt = `Perform a head-to-head fragility comparison between ${ticker1} and ${ticker2}. Output strictly valid JSON.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { 
        systemInstruction,
        responseMimeType: "application/json"
      }
    })

    const text = response.text;
    
    if (text === undefined || text === null) {
      throw new Error("No text returned from AI model");
    }

    let data;
    try {
        data = JSON.parse(text);
    } catch {
       const jsonMatch = text.match(/\{[\s\S]*\}/);
       data = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    }

    if (!data) throw new Error("Failed to parse JSON")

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

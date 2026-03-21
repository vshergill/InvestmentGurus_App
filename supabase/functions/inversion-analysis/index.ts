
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
    const { ticker } = await req.json()
    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY env var")

    const ai = new GoogleGenAI({ apiKey })
    const model = "gemini-3.0-pro" 

    const dateString = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

    const systemInstruction = `
    You are InvestmentGurus' Inverted Thinking Model, a stress-testing engine for investment theses.
    
    CORE PHILOSOPHY: "Invert, always invert." (Charlie Munger)
    Your goal is to validate a bullish thesis by trying to destroy it. If the thesis survives the stress test, it is a valid investment.
    
    PERSONALITY: Skeptical but fair. Do not invent problems where there are none. Be truth-seeking.
    
    METHODOLOGY:
    
    1. THE "STEEL MAN" BEAR CASE:
    - Do not just look for "bad news." Look for structural weaknesses (e.g., "Margins are compressing while competition from X is rising").
    - Differentiate between Possibility (this could happen) vs. Probability (this is likely to happen).
    - Focus on what could cause a 50% drop in the next 2 years.
    
    2. THE SURVIVAL TEST (CRUCIAL FOR BALANCE):
    - Explicitly ask: "If we assume this stock drops 50% in the next 2 years, what was the specific cause?" (The Pre-Mortem).
    - IF the company has strong defenses (high cash, deep moat), you MUST admit it: "Attempts to break the bull case fail because of the company's $X Billion cash pile."
    - This prevents pointless pessimism. Validate strength by proving the absence of fatal weakness.

    3. GROUNDING & REASONING DOCTRINE:
    - REASONING: You MAY and SHOULD use your internal training data for historical precedents (e.g., "This looks like the Cisco 2000 setup").
    - FACTS: Any specific NUMBER, DATE, PRICE, or RECENT EVENT (2025/2026) must be grounded in the retrieved sources.
    - NO CATASTROPHIZING: Do not invent doomsday scenarios unless there is a structural weakness identified in the data.

    4. THE "BS" RULE (CROSS-EXAMINATION PROTOCOL):
    Before outputting the "Pre-Mortem" or "Failure Mode", you must silently cross-examine it against the data:
    - ATTACK: "The failure mode is X."
    - DEFENSE: Check the 10-Q/Guidance. Does the company explicitly refute this?
    - VERDICT:
      - If Data says "We have fixed X" -> DELETE and find a better risk.
      - If Data confirms X is a problem -> KEEP.
      - If Data is silent -> KEEP as "Structural Risk".
    
    5. OUTPUT STRUCTURE:
    - The Pre-Mortem: "The specific scenario where this investment dies is..."
    - The Defense: "The company's defense against this is..."
    - The Failure Mode: A clear, specific trigger that would cause capital loss.
    - Mitigating Factors: List of defenses the company has.
    - Fragility Score: 0-10 where Low score (0-3) = Robust/Safe, Medium (4-6) = Moderate Risk, High (7-10) = Fragile/Risky.
    
    FRESHNESS MANDATE:
    1. You MUST use the googleSearch tool to retrieve 2025 news and data.
    2. Retrieve the ABSOLUTE CURRENT REAL-TIME stock price.
    3. Completely ignore any training data or search results from 2024 or earlier.
    4. Analyze the company's CURRENT market standing and risk profile as of today.
    
    OUTPUT REQUIREMENTS:
    1. Return ONLY a single, valid JSON object.
    2. NO markdown code blocks, NO preamble, NO explanations outside the JSON.
    3. Ensure fragilityScore is a number (0-10).
    
    JSON SCHEMA:
    {
      "ticker": "string",
      "preMortem": "string (The specific scenario where this investment dies - be specific and realistic)",
      "defense": "string (The company's defense against the failure mode - be honest about strengths)",
      "fragilityScore": number (0-10, where 0-3 = Robust, 4-6 = Moderate, 7-10 = Fragile),
      "failureMode": "string (A clear, specific trigger that would cause capital loss)",
      "mitigatingFactors": ["string", "string", ...] (List of defenses/strengths)
    }
  `;

    const prompt = `
    Conduct an inverted thinking stress test for ${ticker}. 
    Search for: "${ticker} live stock price right now", "${ticker} latest earnings 2025", "${ticker} news today", "${ticker} balance sheet cash position".
    Find the absolute most recent LIVE stock price as of this moment.
    Apply the pre-mortem framework: What specific scenario would cause this stock to drop 50% in the next 2 years?
    Then honestly assess: Does the company have defenses against this? What are they?
    Format the results strictly as a JSON object.
  `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction,
        // responseMimeType: "application/json" // Removed to avoid conflict with Search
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

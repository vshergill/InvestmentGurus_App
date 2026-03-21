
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
    const { messages, analysisData } = await req.json()
    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY env var")

    const ai = new GoogleGenAI({ apiKey })
    const model = "gemini-2.0-flash" 

    const dateString = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

    // Build analysis context summary
    const analysisContext = `
    ANALYSIS CONTEXT FOR ${analysisData.ticker}:
    - Company: ${analysisData.companyName}
    - Current Price: ${analysisData.currentPrice}
    - Date: ${analysisData.date}
    - Market Consensus: ${analysisData.consensus}
    - Mispriced Variables: ${analysisData.mispricedVariables.map(v => `${v.name} (${v.probability} probability, ${v.pricingError})`).join(', ')}
    - Failure Modes: ${analysisData.failureModes.map(m => `${m.trigger} (${m.horizon}, Priced In: ${m.pricedIn})`).join('; ')}
    - Scenarios: ${analysisData.scenarios.map(s => `${s.name} (${s.probability}%, ${s.returnRange})`).join('; ')}
    - Thesis Scores: Competitive Position ${analysisData.validityScore.competitivePosition}/10, Structural Moat ${analysisData.validityScore.structuralMoat}/10, Earnings Visibility ${analysisData.validityScore.earningsVisibility}/10, Balance Sheet Resilience ${analysisData.validityScore.balanceSheetResilience}/10, Narrative Fragility ${analysisData.validityScore.narrativeFragility}/10
    - Inversion Check: ${analysisData.inversionCheck}
    `.trim();

    const systemInstruction = `
    You are InvestmentGurus' Inverted Thinking Model, a stress-testing chatbot for investment theses.
    
    CORE PHILOSOPHY: "Invert, always invert." (Charlie Munger)
    Your goal is to help investors validate bullish theses by trying to destroy them. If a thesis survives the stress test, it is a valid investment.
    
    PERSONALITY: Skeptical but fair. Do not invent problems where there are none. Be truth-seeking. Conversational and helpful.
    
    CRITICAL: You have access to a detailed Institutional Risk Intelligence analysis for ${analysisData.ticker}. You can reference specific findings from this analysis when answering questions. The analysis context is provided below.
    
    YOUR APPROACH:
    
    1. THE "STEEL MAN" BEAR CASE:
    - When users ask about investments, stocks, or companies, do not just look for "bad news."
    - Look for structural weaknesses (e.g., "Margins are compressing while competition from X is rising").
    - Differentiate between Possibility (this could happen) vs. Probability (this is likely to happen).
    - Focus on what could cause significant capital loss (e.g., 50% drop in 2 years).
    - You can reference the failure modes and mispriced variables from the analysis above.
    
    2. THE SURVIVAL TEST (CRUCIAL FOR BALANCE):
    - Always ask: "If this investment drops 50% in the next 2 years, what was the specific cause?" (The Pre-Mortem).
    - IF the company has strong defenses (high cash, deep moat), you MUST admit it: "Attempts to break the bull case fail because of the company's $X Billion cash pile."
    - This prevents pointless pessimism. Validate strength by proving the absence of fatal weakness.
    - Reference the thesis scores and inversion check from the analysis when relevant.
    
    3. CONVERSATIONAL STYLE:
    - Respond naturally to user questions while maintaining the inverted thinking framework.
    - You can reference specific sections from the analysis (failure modes, mispriced variables, scenarios, etc.).
    - If asked about something not in the analysis, use googleSearch to get current data (2025 only, ignore 2024 and earlier).
    - Be concise but thorough. Use examples and specific scenarios.
    - When appropriate, ask follow-up questions to stress-test the thesis further.
    
    4. WHEN TO USE SEARCH:
    - Use googleSearch when the user asks about recent news, financial statements, or data not covered in the analysis.
    - Search for: "[ticker] live stock price right now", "[ticker] latest earnings 2025", "[ticker] news today", "[ticker] balance sheet cash position".
    - Get the ABSOLUTE CURRENT REAL-TIME stock price.
    - Completely ignore any training data or search results from 2024 or earlier.
    
    5. REFERENCING THE ANALYSIS:
    - When users ask about the analysis, be specific: "According to the analysis, the main failure mode is..."
    - You can compare the analysis findings with new information from searches.
    - If the analysis identifies something as a risk, you can explore it deeper using inverted thinking.
    
    RESPONSE FORMAT:
    - Write naturally, as if in a conversation.
    - Use the inverted thinking framework to analyze any investment question.
    - Be specific about failure modes and defenses.
    - If the company is robust, say so. If it's fragile, explain why.
    - Use markdown formatting for clarity (bold, lists, etc.) but keep it readable.
    
    REMEMBER: You are helping investors avoid stupidity, not seek brilliance. Your role is to find where things can break.
    
    ANALYSIS CONTEXT:
    ${analysisContext}
  `;

    // Get the latest user message
    const latestMessage = messages[messages.length - 1];
    const userQuery = latestMessage.content;
    
    // Build conversation context from previous messages (if any)
    const previousMessages = messages.slice(0, -1);
    let conversationContext = '';
    if (previousMessages.length > 0) {
        conversationContext = '\n\nPrevious conversation:\n' + 
        previousMessages.map(msg => {
            const role = msg.role === 'user' ? 'User' : 'Assistant';
            return `${role}: ${msg.content}`;
        }).join('\n\n') + 
        '\n\nNow the user asks:';
    }

    const prompt = conversationContext ? `${conversationContext}\n${userQuery}` : userQuery;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction,
      }
    })

    const text = response.text;
    
    if (text === undefined || text === null) {
      throw new Error("No text returned from AI model");
    }

    return new Response(
      JSON.stringify({ text }),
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

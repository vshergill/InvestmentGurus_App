import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { GoogleGenerativeAI } from 'npm:@google/generative-ai'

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
    if (!ticker) throw new Error("Ticker is required")

    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) throw new Error("GEMINI_API_KEY not set")

    // Use Gemini with Google Search to get the price (Bypasses Yahoo IP blocking)
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        tools: [{ googleSearch: {} }]
    })

    const prompt = `
    Find the current Real-Time Stock Price for ${ticker}.
    
    Output strictly valid JSON (no markdown formatting) with this schema:
    {
        "price": number,
        "currency": "USD" or other,
        "change": number (value change),
        "changePercent": number (percentage change, e.g. 1.5 for 1.5%),
        "longName": "Company Name"
    }
    `;

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    
    // Clean potential markdown code blocks
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(jsonString);

    const quote = {
        price: data.price?.toFixed(2) || "0.00",
        currency: data.currency || "USD",
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        longName: data.longName || ticker.toUpperCase(),
        change: data.change?.toFixed(2) || "0.00",
        changePercent: data.changePercent?.toFixed(2) || "0.00"
    };

    return new Response(
      JSON.stringify(quote),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )

  } catch (error) {
    console.error("Market Data Error:", error)
    return new Response(
      JSON.stringify({ error: error.message || "Failed to fetch market data" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  }
})

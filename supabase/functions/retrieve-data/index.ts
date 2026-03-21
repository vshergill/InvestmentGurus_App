
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Function to perform real web search using Tavily API
async function performTavilySearch(query: string, apiKey: string): Promise<any[]> {
  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        api_key: apiKey,
        query: query,
        search_depth: 'advanced',
        include_answer: false,
        max_results: 10
      })
    });
    
    if (!response.ok) {
      console.error(`Tavily search failed for "${query}": ${response.status}`);
      return [];
    }
    
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error(`Tavily search error for "${query}":`, error);
    return [];
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { ticker, companyName } = await req.json()
    const tavilyKey = Deno.env.get('TAVILY_API_KEY')
    
    if (!tavilyKey) throw new Error("Missing TAVILY_API_KEY env var")
    if (!ticker) throw new Error("Ticker is required")
    
    // Disambiguation Priority: Use Full Name if available
    const searchTerm = companyName ? `${companyName} (${ticker})` : `${ticker} stock`;

    console.log(`Starting Tavily searches for ${ticker}...`);

    // Execute multiple targeted searches in parallel
    const searchQueries = [
      `${searchTerm} SEC filing 10-K 10-Q 2025 2026 financial statements`,
      `${searchTerm} CEO Chairman CFO executive leadership 2025 2026`,
      `${searchTerm} earnings revenue guidance 2025 2026`,
      `${searchTerm} investor presentation business model competitive advantage`,
      `${searchTerm} risks regulatory concerns 2025 2026`
    ];

    const searchResultsArrays = await Promise.all(
      searchQueries.map(query => performTavilySearch(query, tavilyKey))
    );

    // Flatten and deduplicate results
    const allResults = searchResultsArrays.flat();
    const seenUrls = new Set<string>();
    
    // --- INSTITUTIONAL BLACKLIST ENFORCEMENT ---
    const BANNED_PATTERNS = [
        'zacks', 'fool.com', 'motley', 
        'seekingalpha', 'marketbeat', 'tipranks', 'stocktitan', 'barchart', 'gurufocus',
        'investorplace', 'investopedia', 'yahoo',
        'youtube', 'tiktok', 'facebook', 'instagram', 'reddit', 'twitter', 'x.com'
    ];

    const sources = allResults
      .filter((result: any) => {
        const url = (result.url || '').toLowerCase();
        
        // Deduplicate
        if (seenUrls.has(url)) return false;
        seenUrls.add(url);
        
        // Check blacklist
        const isBanned = BANNED_PATTERNS.some(term => url.includes(term));
        if (isBanned) console.log(`FIREWALL: Blocked banned source: ${url}`);
        return !isBanned;
      })
      .map((result: any) => ({
        title: result.title || 'Untitled',
        publisher: new URL(result.url).hostname.replace('www.', ''),
        date: result.published_date || 'Recent',
        url: result.url,
        excerpt: result.content || result.snippet || ''
      }))
      .slice(0, 15); // Limit to 15 sources

    console.log(`Retrieved ${sources.length} filtered sources for ${ticker}`);

    const result = {
        sources,
        isSparse: sources.length < 10
    }

    return new Response(
      JSON.stringify(result),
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

import { supabase } from "../src/lib/supabaseClient";

export interface YFinanceQuote {
    price: string;
    currency: string;
    timestamp: string;
    longName: string;
}

export const fetchYFinancePrice = async (ticker: string): Promise<YFinanceQuote> => {
    try {
        // Use raw fetch with explicit Anon Key to avoid stale session issues causing 401s
        const token = import.meta.env.VITE_SUPABASE_ANON_KEY;
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

        console.log("Using Supabase URL:", supabaseUrl);

        const response = await fetch(`${supabaseUrl}/functions/v1/get-market-data`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ticker })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Function returned ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        return data as YFinanceQuote;
    } catch (error: any) {
        console.error('Market Data Service Error Details:', error);
        // Throw the actual error message to help with debugging
        throw new Error(`Market Data Error: ${error.message || JSON.stringify(error)}`);
    }
};

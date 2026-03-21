import os
import datetime
import requests
import json
import re
from duckduckgo_search import DDGS

class InstitutionalSearch:
    def __init__(self, brave_api_key=None):
        self.brave_api_key = brave_api_key or os.getenv("BRAVE_API_KEY")
        
        # Source Whitelists - The Hierarchy of Truth
        self.primary_sources = "site:sec.gov OR site:investor.shareholder.com OR site:reports.jpmorgan.com"
        self.tier1_news = "site:reuters.com OR site:bloomberg.com OR site:wsj.com OR site:ft.com OR site:cnbc.com"
        self.black_list = "-site:reddit.com -site:quora.com -site:motleyfool.com -site:seekingalpha.com -site:zacks.com -site:stocktwits.com"

    def verify_freshness(self, snippet):
        """
        Returns False if the text clearly refers to an old year.
        """
        current_year = datetime.datetime.now().year
        # Regex to find 4-digit years
        years_found = re.findall(r'\b(20\d{2})\b', snippet)
        
        for year_str in years_found:
            year = int(year_str)
            # If we find a year more than 1 year in the past, flag it.
            # Allowing current year and previous year as "fresh enough" context, 
            # but user requirement example says "In 2021..." so let's be strict if it's very old.
            # But snippet might mention "founded in 1999". Context matters.
            # For now, following strict requirement: "returns False if the text clearly refers to an old year"
            # Let's say anything older than current_year - 2 is definitely "old" in a fast moving market context?
            # Or if the user wants strictly current functionality.
            # The prompt says: "strictly want to avoid the AI reading a 'Bankruptcy Rumor' from 2023 and thinking it is happening today" (assuming today is 2026).
            if year < current_year - 1:
                return False
        return True

    def _construct_query(self, ticker, query_type):
        current_year = datetime.datetime.now().year
        today_formatted = f"{current_year}-01-01"
        
        if query_type == "financials":
            # Focus: 10-Ks, 8-Ks, Investor Presentations
            return f"{ticker} 10-K 10-Q earnings report {self.primary_sources} filetype:pdf"
        
        elif query_type == "news":
            # News with freshness operator
            return f"{ticker} stock news {self.tier1_news} {self.black_list} after:{today_formatted}"
        
        elif query_type == "management":
             # Management quotes/transcripts
            return f"{ticker} CEO CFO comments transcript {self.tier1_news}"
        
        else:
            # General fallback
            return f"{ticker} {query_type} {self.tier1_news}"

    def _execute_tier1(self, query):
        """
        Execute search using DuckDuckGo (Tier 1)
        """
        print(f"[*] Executing Tier 1 (DuckDuckGo): {query}")
        try:
            results = []
            with DDGS() as ddgs:
                # timelimit='y' for past year, safesearch='off'
                ddg_gen = ddgs.text(query, timelimit='y', safesearch='off', max_results=10)
                for r in ddg_gen:
                    if self.verify_freshness(r.get('body', '')):
                         results.append({
                            "title": r.get('title'),
                            "link": r.get('href'),
                            "snippet": r.get('body'),
                            "date":  "Recent (Tier 1)", # DDG doesn't always give exact date in basic text search easily without more parsing
                            "source_engine": "DuckDuckGo"
                        })
            return results
        except Exception as e:
            print(f"[!] Tier 1 Failed: {e}")
            raise e # Trigger fallback

    def _execute_tier2(self, query):
        """
        Execute search using Brave Search API (Tier 2 - Fallback)
        """
        print(f"[*] Executing Tier 2 (Brave Search Fallback): {query}")
        
        if not self.brave_api_key:
            print("[!] Brave API Key missing. Returning empty.")
            return []

        url = "https://api.search.brave.com/res/v1/web/search"
        headers = {
            "Accept": "application/json",
            "X-Subscription-Token": self.brave_api_key
        }
        params = {"q": query, "count": 10}
        
        try:
            response = requests.get(url, headers=headers, params=params)
            response.raise_for_status()
            data = response.json()
            
            results = []
            if 'web' in data and 'results' in data['web']:
                for r in data['web']['results']:
                    snippet = r.get('description', '')
                    if self.verify_freshness(snippet):
                        results.append({
                            "title": r.get('title'),
                            "link": r.get('url'),
                            "snippet": snippet,
                            "date": r.get('age', 'Unknown'),
                            "source_engine": "Brave API"
                        })
            return results
        except Exception as e:
            print(f"[!] Tier 2 Failed: {e}")
            return []

    def search(self, ticker, query_type="general"):
        query = self._construct_query(ticker, query_type)
        
        # Try Tier 1
        try:
            results = self._execute_tier1(query)
            if results:
                return results
            else:
                print("[*] Tier 1 returned 0 results. Switching to Tier 2.")
                # Fall through to Tier 2
        except Exception:
            # Fall through to Tier 2
            pass
            
        # Execute Tier 2
        return self._execute_tier2(query)

if __name__ == "__main__":
    # Simple manual test if run directly
    searcher = InstitutionalSearch()
    # Mocking a ticker search
    print(json.dumps(searcher.search("AAPL", "news"), indent=2))

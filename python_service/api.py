from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from .institutional_search import InstitutionalSearch
import os

app = FastAPI()

# Initialize Search Engine
# Note: Ensure BRAVE_API_KEY is set in environment if you want fallback
search_engine = InstitutionalSearch()

class SearchRequest(BaseModel):
    ticker: str
    query_type: str = "general"

@app.post("/search")
async def search_endpoint(request: SearchRequest):
    try:
        print(f"[*] Received search request for {request.ticker} ({request.query_type})")
        results = search_engine.search(request.ticker, request.query_type)
        return {"results": results}
    except Exception as e:
        print(f"[!] Error processing request: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

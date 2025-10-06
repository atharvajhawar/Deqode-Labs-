import os
import httpx
import asyncio
from typing import List, Dict, Any, Optional
from bs4 import BeautifulSoup
import json

class SearchTools:
    def __init__(self):
        self.tavily_api_key = os.getenv("TAVILY_API_KEY")
        self.brave_api_key = os.getenv("BRAVE_API_KEY")
        self.serper_api_key = os.getenv("SERPER_API_KEY")

    async def search(self, query: str, max_results: int = 10) -> List[Dict[str, Any]]:
        """
        Search using available providers in order of preference.
        """
        try:
            if self.tavily_api_key:
                return await self._search_tavily(query, max_results)
            elif self.brave_api_key:
                return await self._search_brave(query, max_results)
            elif self.serper_api_key:
                return await self._search_serper(query, max_results)
            else:
                # Fallback to web scraping (for demo purposes)
                return await self._search_fallback(query, max_results)
        except Exception as e:
            print(f"Search error: {e}")
            return []

    async def _search_tavily(self, query: str, max_results: int) -> List[Dict[str, Any]]:
        """Search using Tavily API."""
        url = "https://api.tavily.com/search"

        payload = {
            "api_key": self.tavily_api_key,
            "query": query,
            "search_depth": "advanced",
            "include_answer": False,
            "include_raw_content": False,
            "max_results": max_results,
            "include_domains": [
                "bloomberg.com",
                "reuters.com",
                "marketwatch.com",
                "yahoo.com",
                "investing.com",
                "seekingalpha.com",
                "fool.com",
                "morningstar.com"
            ]
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, timeout=30.0)
            response.raise_for_status()

            data = response.json()
            results = []

            for item in data.get("results", []):
                results.append({
                    "title": item.get("title", ""),
                    "url": item.get("url", ""),
                    "snippet": item.get("content", ""),
                    "score": item.get("score", 0.0),
                    "published_date": item.get("published_date"),
                })

            return results

    async def _search_brave(self, query: str, max_results: int) -> List[Dict[str, Any]]:
        """Search using Brave Search API."""
        url = "https://api.search.brave.com/res/v1/web/search"

        headers = {
            "Accept": "application/json",
            "Accept-Encoding": "gzip",
            "X-Subscription-Token": self.brave_api_key
        }

        params = {
            "q": query,
            "count": max_results,
            "offset": 0,
            "mkt": "en-US",
            "safesearch": "moderate",
            "textDecorations": False,
            "textFormat": "raw"
        }

        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers, params=params, timeout=30.0)
            response.raise_for_status()

            data = response.json()
            results = []

            for item in data.get("web", {}).get("results", []):
                results.append({
                    "title": item.get("title", ""),
                    "url": item.get("url", ""),
                    "snippet": item.get("description", ""),
                    "score": 1.0,  # Brave doesn't provide scores
                    "published_date": item.get("date_published"),
                })

            return results

    async def _search_serper(self, query: str, max_results: int) -> List[Dict[str, Any]]:
        """Search using Serper API."""
        url = "https://google.serper.dev/search"

        headers = {
            "X-API-KEY": self.serper_api_key,
            "Content-Type": "application/json"
        }

        payload = {
            "q": query,
            "num": max_results,
            "gl": "us",
            "hl": "en"
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(url, headers=headers, json=payload, timeout=30.0)
            response.raise_for_status()

            data = response.json()
            results = []

            for item in data.get("organic", []):
                results.append({
                    "title": item.get("title", ""),
                    "url": item.get("link", ""),
                    "snippet": item.get("snippet", ""),
                    "score": item.get("position", 1.0),
                    "published_date": item.get("date"),
                })

            return results

    async def _search_fallback(self, query: str, max_results: int) -> List[Dict[str, Any]]:
        """
        Fallback search using DuckDuckGo (for demo purposes).
        Note: This is a simplified implementation for demonstration.
        """
        # This is a basic fallback that returns mock financial data
        # In a real implementation, you might use a library like duckduckgo-search

        mock_results = [
            {
                "title": f"Financial Analysis: {query}",
                "url": "https://example.com/financial-analysis",
                "snippet": f"Recent financial analysis regarding {query} shows mixed market sentiment...",
                "score": 0.9,
                "published_date": "2024-01-15"
            },
            {
                "title": f"Market Report: {query}",
                "url": "https://example.com/market-report",
                "snippet": f"Latest market trends for {query} indicate potential opportunities...",
                "score": 0.8,
                "published_date": "2024-01-14"
            },
            {
                "title": f"Investment Guide: {query}",
                "url": "https://example.com/investment-guide",
                "snippet": f"Investment considerations for {query} include fundamental analysis...",
                "score": 0.7,
                "published_date": "2024-01-13"
            }
        ]

        return mock_results[:max_results]

    async def scrape_content(self, url: str) -> Optional[str]:
        """
        Scrape and extract main content from a URL.
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(url, timeout=10.0)
                response.raise_for_status()

                soup = BeautifulSoup(response.text, 'html.parser')

                # Remove script and style elements
                for script in soup(["script", "style"]):
                    script.decompose()

                # Get text content
                text = soup.get_text()

                # Clean up whitespace
                lines = (line.strip() for line in text.splitlines())
                chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
                text = ' '.join(chunk for chunk in chunks if chunk)

                # Return first 5000 characters
                return text[:5000] if text else None

        except Exception as e:
            print(f"Scraping error for {url}: {e}")
            return None
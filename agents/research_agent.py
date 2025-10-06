import asyncio
from typing import Dict, List, Any, Optional, TypedDict, AsyncIterator
from langgraph.graph import StateGraph, END
from langchain_core.messages import HumanMessage, AIMessage
from langchain_openai import ChatOpenAI
from langchain_anthropic import ChatAnthropic
from langchain_google_genai import ChatGoogleGenerativeAI
import os
import json

from search_tools import SearchTools
from memory_manager import MemoryManager

class ResearchState(TypedDict):
    query: str
    thread_id: str
    user_id: str
    context: Dict[str, Any]
    search_results: List[Dict]
    analysis: str
    sources: List[Dict]
    thinking: str
    final_answer: str
    citations: List[str]

class ResearchAgent:
    def __init__(self):
        self.search_tools = SearchTools()
        self.memory_manager = MemoryManager()
        self.llm = self._setup_llm()
        self.graph = self._build_graph()

    def _setup_llm(self):
        """Setup the primary LLM based on available API keys."""
        if os.getenv("OPENAI_API_KEY"):
            return ChatOpenAI(model="gpt-4-turbo-preview", temperature=0.1)
        elif os.getenv("ANTHROPIC_API_KEY"):
            return ChatAnthropic(model="claude-3-sonnet-20240229", temperature=0.1)
        elif os.getenv("GOOGLE_AI_API_KEY"):
            return ChatGoogleGenerativeAI(model="gemini-pro", temperature=0.1)
        else:
            raise ValueError("No LLM API key configured")

    def _build_graph(self):
        """Build the research workflow graph."""
        workflow = StateGraph(ResearchState)

        # Add nodes
        workflow.add_node("search", self._search_step)
        workflow.add_node("analyze", self._analyze_step)
        workflow.add_node("synthesize", self._synthesize_step)
        workflow.add_node("cite", self._citation_step)

        # Define edges
        workflow.set_entry_point("search")
        workflow.add_edge("search", "analyze")
        workflow.add_edge("analyze", "synthesize")
        workflow.add_edge("synthesize", "cite")
        workflow.add_edge("cite", END)

        return workflow.compile()

    async def _search_step(self, state: ResearchState) -> ResearchState:
        """Step 1: Search for relevant financial information."""
        state["thinking"] += "🔍 Searching for financial information...\n"

        # Generate search queries
        search_queries = await self._generate_search_queries(state["query"])

        all_results = []
        for query in search_queries:
            results = await self.search_tools.search(query, max_results=5)
            all_results.extend(results)

        # Deduplicate and rank results
        state["search_results"] = self._deduplicate_sources(all_results)[:15]
        state["thinking"] += f"Found {len(state['search_results'])} relevant sources\n"

        return state

    async def _analyze_step(self, state: ResearchState) -> ResearchState:
        """Step 2: Analyze the search results for financial insights."""
        state["thinking"] += "📊 Analyzing financial data and trends...\n"

        # Get relevant memories
        memories = await self.memory_manager.get_relevant_memories(
            state["user_id"],
            state["query"],
            state.get("thread_id")
        )

        memory_context = "\n".join([m.get("content", "") for m in memories[:3]]) if memories else "No relevant history"

        analysis_prompt = f"""
As a financial analyst, analyze the following search results for the query: "{state["query"]}"

Search Results:
{json.dumps(state["search_results"][:5], indent=2)}

Context from previous conversations:
{memory_context}

Additional Context:
{json.dumps(state.get("context", {}), indent=2)}

Provide a detailed financial analysis including:
1. Key financial metrics and ratios
2. Market trends and comparisons
3. Risk factors and opportunities
4. Quantitative data where available
5. Expert opinions and analyst views

Focus on factual, data-driven insights with specific numbers and dates.
        """

        response = await self.llm.ainvoke([HumanMessage(content=analysis_prompt)])
        state["analysis"] = response.content
        state["thinking"] += "✅ Financial analysis completed\n"

        return state

    async def _synthesize_step(self, state: ResearchState) -> ResearchState:
        """Step 3: Synthesize findings into a comprehensive answer."""
        state["thinking"] += "🧠 Synthesizing comprehensive financial report...\n"

        synthesis_prompt = f"""
Based on your financial analysis, provide a comprehensive answer to: "{state["query"]}"

Your Analysis:
{state["analysis"]}

Create a well-structured response that:
1. Directly answers the question
2. Provides supporting evidence with specific data
3. Includes quantitative metrics where relevant
4. Mentions timeframes and sources
5. Discusses implications and recommendations
6. Uses clear, professional financial language

Structure your response with clear sections and bullet points where appropriate.
        """

        response = await self.llm.ainvoke([HumanMessage(content=synthesis_prompt)])
        state["final_answer"] = response.content
        state["thinking"] += "✅ Comprehensive report synthesized\n"

        return state

    async def _citation_step(self, state: ResearchState) -> ResearchState:
        """Step 4: Add proper citations and format sources."""
        state["thinking"] += "📚 Adding citations and formatting sources...\n"

        # Create source list with proper formatting
        sources = []
        citations = []

        for i, result in enumerate(state["search_results"], 1):
            source = {
                "id": i,
                "title": result.get("title", "Unknown Title"),
                "url": result.get("url", ""),
                "snippet": result.get("snippet", ""),
                "description": result.get("description", ""),
                "content": result.get("content", ""),
                "domain": result.get("url", "").split("//")[-1].split("/")[0] if result.get("url") else "",
                "relevance_score": result.get("score", 0.0),
                "metadata": result.get("metadata", {})
            }
            sources.append(source)
            citations.append(f"[{i}] {source['title']} - {source['domain']}")

        state["sources"] = sources
        state["citations"] = citations
        state["thinking"] += f"✅ Added {len(citations)} citations\n"

        return state

    async def _generate_search_queries(self, original_query: str) -> List[str]:
        """Generate multiple search queries for comprehensive research."""
        query_prompt = f"""
Generate 3-4 specific search queries for comprehensive financial research on: "{original_query}"

Make queries specific and include:
- Company names and stock symbols
- Financial metrics (PE ratio, ROE, etc.)
- Time periods (quarterly, yearly)
- Comparison terms (vs peers, sector average)

Return only the queries, one per line.
        """

        response = await self.llm.ainvoke([HumanMessage(content=query_prompt)])
        queries = [q.strip() for q in response.content.split('\n') if q.strip()]
        return [original_query] + queries[:3]  # Include original + 3 variations

    def _deduplicate_sources(self, sources: List[Dict]) -> List[Dict]:
        """Remove duplicate sources based on URL."""
        seen_urls = set()
        unique_sources = []

        for source in sources:
            url = source.get("url", "")
            # Normalize URL for deduplication
            normalized_url = url.lower().rstrip('/').replace('www.', '')

            if normalized_url and normalized_url not in seen_urls:
                seen_urls.add(normalized_url)
                unique_sources.append(source)

        # Sort by relevance score if available
        return sorted(unique_sources, key=lambda x: x.get("score", 0), reverse=True)

    async def research(self, query: str, thread_id: str, user_id: str, context: Dict = None) -> Dict[str, Any]:
        """
        Conduct comprehensive financial research.
        """
        # Initialize state
        state: ResearchState = {
            "query": query,
            "thread_id": thread_id,
            "user_id": user_id,
            "context": context or {},
            "search_results": [],
            "analysis": "",
            "sources": [],
            "thinking": "",
            "final_answer": "",
            "citations": []
        }

        # Run the research workflow
        result = await self.graph.ainvoke(state)

        # Store memory
        await self.memory_manager.store_interaction(
            user_id,
            thread_id,
            query,
            result["final_answer"],
            result["sources"]
        )

        return {
            "content": result["final_answer"],
            "sources": result["sources"],
            "thinking": result["thinking"],
            "citations": result["citations"],
            "analysis": result["analysis"]
        }

    async def research_stream(
        self,
        query: str,
        thread_id: str,
        user_id: str,
        context: Dict = None
    ) -> AsyncIterator[Dict[str, Any]]:
        """
        Conduct research with streaming output.
        """
        # Initialize state
        state: ResearchState = {
            "query": query,
            "thread_id": thread_id,
            "user_id": user_id,
            "context": context or {},
            "search_results": [],
            "analysis": "",
            "sources": [],
            "thinking": "",
            "final_answer": "",
            "citations": []
        }

        # Stream thinking events
        yield {"type": "thinking", "content": "Starting research workflow...\n"}

        # Run search step
        yield {"type": "thinking", "content": "🔍 Searching for information...\n"}
        state = await self._search_step(state)
        yield {"type": "thinking", "content": state["thinking"]}

        # Run analyze step
        yield {"type": "thinking", "content": "📊 Analyzing data...\n"}
        state = await self._analyze_step(state)

        # Run synthesize step with streaming
        yield {"type": "thinking", "content": "🧠 Generating answer...\n"}
        state = await self._synthesize_step(state)

        # Stream the final answer token by token
        for char in state["final_answer"]:
            yield {"type": "content", "content": char}
            await asyncio.sleep(0.01)  # Small delay for streaming effect

        # Run citation step
        state = await self._citation_step(state)

        # Send sources
        yield {"type": "sources", "sources": state["sources"]}
        yield {"type": "citations", "citations": state["citations"]}

        # Store memory
        await self.memory_manager.store_interaction(
            user_id,
            thread_id,
            query,
            state["final_answer"],
            state["sources"]
        )

        yield {"type": "complete"}

import pytest
import asyncio
from unittest.mock import Mock, AsyncMock, patch
from research_agent import ResearchAgent, ResearchState

@pytest.fixture
def research_agent():
    with patch.dict('os.environ', {'OPENAI_API_KEY': 'test-key'}):
        agent = ResearchAgent()
        return agent

@pytest.mark.asyncio
async def test_deduplicate_sources(research_agent):
    sources = [
        {"url": "https://example.com/page1", "title": "Test 1"},
        {"url": "https://example.com/page1/", "title": "Test 1 Duplicate"},
        {"url": "https://example.com/page2", "title": "Test 2"},
    ]

    result = research_agent._deduplicate_sources(sources)

    assert len(result) == 2
    assert result[0]["url"] == "https://example.com/page1"
    assert result[1]["url"] == "https://example.com/page2"

@pytest.mark.asyncio
async def test_search_step():
    with patch.dict('os.environ', {'OPENAI_API_KEY': 'test-key'}):
        agent = ResearchAgent()

        state: ResearchState = {
            "query": "test query",
            "thread_id": "thread1",
            "user_id": "user1",
            "context": {},
            "search_results": [],
            "analysis": "",
            "sources": [],
            "thinking": "",
            "final_answer": "",
            "citations": []
        }

        # Mock search tools
        agent.search_tools.search = AsyncMock(return_value=[
            {"url": "https://example.com", "title": "Test", "snippet": "Test snippet"}
        ])

        # Mock LLM
        agent.llm.ainvoke = AsyncMock(return_value=Mock(content="test query\nquery 2\nquery 3"))

        result = await agent._search_step(state)

        assert "Searching" in result["thinking"]
        assert len(result["search_results"]) > 0

def test_agent_initialization():
    with patch.dict('os.environ', {'OPENAI_API_KEY': 'test-key'}):
        agent = ResearchAgent()
        assert agent.llm is not None
        assert agent.search_tools is not None
        assert agent.memory_manager is not None
        assert agent.graph is not None

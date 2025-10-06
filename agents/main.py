from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import os
import json
from dotenv import load_dotenv

from research_agent import ResearchAgent
from memory_manager import MemoryManager
from search_tools import SearchTools

load_dotenv()

app = FastAPI(title="Deep Finance Research Agents", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
research_agent = ResearchAgent()
memory_manager = MemoryManager()
search_tools = SearchTools()

class ResearchRequest(BaseModel):
    thread_id: str
    query: str
    user_id: str
    context: Optional[Dict[str, Any]] = None
    stream: Optional[bool] = False

class ResearchResponse(BaseModel):
    content: str
    sources: List[Dict[str, Any]]
    thinking: str
    thread_id: str
    citations: List[str]

@app.get("/")
async def root():
    return {"message": "Deep Finance Research Agents API", "status": "running"}

@app.get("/health")
async def health_check():
    llm_configured = bool(
        os.getenv("OPENAI_API_KEY") or
        os.getenv("ANTHROPIC_API_KEY") or
        os.getenv("GOOGLE_AI_API_KEY")
    )

    search_configured = bool(
        os.getenv("TAVILY_API_KEY") or
        os.getenv("BRAVE_API_KEY") or
        os.getenv("SERPER_API_KEY")
    )

    return {
        "status": "healthy",
        "services": {
            "llm": "configured" if llm_configured else "missing",
            "search": "configured" if search_configured else "missing",
            "vector_store": "configured" if os.getenv("PINECONE_API_KEY") else "optional",
        }
    }

@app.post("/research")
async def conduct_research(request: ResearchRequest):
    """
    Conduct deep financial research.
    Supports both streaming and non-streaming modes.
    """
    try:
        if request.stream:
            # Return streaming response
            async def generate():
                async for event in research_agent.research_stream(
                    query=request.query,
                    thread_id=request.thread_id,
                    user_id=request.user_id,
                    context=request.context
                ):
                    # Format as Server-Sent Events
                    yield f"data: {json.dumps(event)}\n\n"

            return StreamingResponse(
                generate(),
                media_type="text/event-stream",
                headers={
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive",
                }
            )
        else:
            # Non-streaming mode
            result = await research_agent.research(
                query=request.query,
                thread_id=request.thread_id,
                user_id=request.user_id,
                context=request.context
            )

            return {
                **result,
                "thread_id": request.thread_id
            }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/search")
async def web_search(query: str, max_results: int = 10):
    """
    Perform web search for financial information.
    """
    try:
        results = await search_tools.search(query, max_results=max_results)
        return {
            "query": query,
            "results": results,
            "total": len(results)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/memory/store")
async def store_memory(
    user_id: str,
    thread_id: Optional[str],
    content: str,
    memory_type: str = "EPISODIC"
):
    """
    Store a memory for a user.
    """
    try:
        result = await memory_manager.store_memory(
            user_id=user_id,
            thread_id=thread_id,
            content=content,
            memory_type=memory_type
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/memory/search")
async def search_memory(
    user_id: str,
    query: str,
    thread_id: Optional[str] = None,
    limit: int = 10
):
    """
    Search relevant memories for a user.
    """
    try:
        memories = await memory_manager.get_relevant_memories(
            user_id=user_id,
            query=query,
            thread_id=thread_id,
            limit=limit
        )
        return {
            "user_id": user_id,
            "query": query,
            "memories": memories,
            "total": len(memories)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

import os
import json
import asyncio
from typing import List, Dict, Any, Optional
import redis.asyncio as redis
from datetime import datetime, timedelta
import hashlib

class MemoryManager:
    def __init__(self):
        self.redis_client = None
        self.vector_store = None
        self._initialize_stores()

    def _initialize_stores(self):
        """Initialize Redis and optionally vector store."""
        try:
            redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
            self.redis_client = redis.from_url(redis_url, decode_responses=True)
        except Exception as e:
            print(f"Redis connection failed: {e}")

        # Initialize vector store if Pinecone is configured
        if os.getenv("PINECONE_API_KEY"):
            try:
                import pinecone
                pinecone.init(
                    api_key=os.getenv("PINECONE_API_KEY"),
                    environment=os.getenv("PINECONE_ENVIRONMENT")
                )
                index_name = os.getenv("PINECONE_INDEX_NAME", "finance-research")
                self.vector_store = pinecone.Index(index_name)
            except Exception as e:
                print(f"Pinecone initialization failed: {e}")

    async def get_relevant_memories(self, user_id: str, query: str, thread_id: str = None, limit: int = 10) -> Dict[str, Any]:
        """
        Retrieve relevant memories for the given query.
        """
        memories = {
            "episodic": [],  # Specific conversations/events
            "semantic": [],  # Facts and knowledge
            "procedural": [], # How-to knowledge
            "working": []    # Recent context
        }

        try:
            # Get working memory (recent interactions)
            if thread_id:
                working_memory = await self._get_working_memory(thread_id)
                memories["working"] = working_memory

            # Get semantic memories using vector search if available
            if self.vector_store:
                semantic_memories = await self._vector_search(query, user_id, limit)
                memories["semantic"] = semantic_memories

            # Get episodic memories from Redis
            episodic_memories = await self._get_episodic_memories(user_id, query, limit)
            memories["episodic"] = episodic_memories

            # Get procedural memories (cached analysis patterns)
            procedural_memories = await self._get_procedural_memories(query)
            memories["procedural"] = procedural_memories

        except Exception as e:
            print(f"Memory retrieval error: {e}")

        return memories

    async def store_interaction(self, user_id: str, thread_id: str, query: str, response: str, sources: List[Dict]):
        """
        Store a new interaction in memory systems.
        """
        try:
            # Store in working memory (Redis)
            await self._store_working_memory(thread_id, {
                "timestamp": datetime.now().isoformat(),
                "query": query,
                "response": response[:500],  # Truncated for working memory
                "source_count": len(sources)
            })

            # Store in episodic memory
            await self._store_episodic_memory(user_id, {
                "thread_id": thread_id,
                "query": query,
                "response": response,
                "sources": sources,
                "timestamp": datetime.now().isoformat()
            })

            # Store in vector store if available
            if self.vector_store:
                await self._store_vector_memory(user_id, query, response, sources)

            # Update procedural memory (patterns)
            await self._update_procedural_memory(query, response)

        except Exception as e:
            print(f"Memory storage error: {e}")

    async def _get_working_memory(self, thread_id: str) -> List[Dict]:
        """Get recent interactions for a thread."""
        if not self.redis_client:
            return []

        try:
            key = f"working_memory:{thread_id}"
            data = await self.redis_client.lrange(key, 0, 10)  # Last 10 interactions
            return [json.loads(item) for item in data]
        except Exception as e:
            print(f"Working memory retrieval error: {e}")
            return []

    async def _store_working_memory(self, thread_id: str, interaction: Dict):
        """Store interaction in working memory."""
        if not self.redis_client:
            return

        try:
            key = f"working_memory:{thread_id}"
            await self.redis_client.lpush(key, json.dumps(interaction))
            await self.redis_client.ltrim(key, 0, 50)  # Keep last 50 interactions
            await self.redis_client.expire(key, 86400)  # 24 hours TTL
        except Exception as e:
            print(f"Working memory storage error: {e}")

    async def _get_episodic_memories(self, user_id: str, query: str, limit: int) -> List[Dict]:
        """Get episodic memories related to query."""
        if not self.redis_client:
            return []

        try:
            # Simple keyword matching for episodic memories
            pattern = f"episodic:{user_id}:*"
            keys = await self.redis_client.keys(pattern)

            memories = []
            for key in keys[:limit]:
                data = await self.redis_client.get(key)
                if data:
                    memory = json.loads(data)
                    # Simple relevance check
                    if any(word.lower() in memory.get("query", "").lower() for word in query.split()):
                        memories.append(memory)

            return memories[:limit]
        except Exception as e:
            print(f"Episodic memory retrieval error: {e}")
            return []

    async def _store_episodic_memory(self, user_id: str, interaction: Dict):
        """Store episodic memory."""
        if not self.redis_client:
            return

        try:
            # Create unique key based on content hash
            content_hash = hashlib.md5(interaction["query"].encode()).hexdigest()[:8]
            key = f"episodic:{user_id}:{content_hash}"

            await self.redis_client.set(key, json.dumps(interaction))
            await self.redis_client.expire(key, 604800)  # 7 days TTL
        except Exception as e:
            print(f"Episodic memory storage error: {e}")

    async def _get_procedural_memories(self, query: str) -> List[Dict]:
        """Get procedural memories (analysis patterns)."""
        if not self.redis_client:
            return []

        try:
            # Get cached analysis patterns
            patterns = await self.redis_client.get("procedural:analysis_patterns")
            if patterns:
                return json.loads(patterns)
            else:
                # Default procedural knowledge
                return [
                    {
                        "pattern": "financial_ratio_analysis",
                        "description": "When analyzing companies, always include P/E, ROE, debt-to-equity ratios",
                        "applies_to": ["stock analysis", "company valuation"]
                    },
                    {
                        "pattern": "peer_comparison",
                        "description": "Compare metrics against industry peers and sector averages",
                        "applies_to": ["valuation", "performance analysis"]
                    }
                ]
        except Exception as e:
            print(f"Procedural memory retrieval error: {e}")
            return []

    async def _update_procedural_memory(self, query: str, response: str):
        """Update procedural memory patterns."""
        if not self.redis_client:
            return

        try:
            # Simple pattern recognition and storage
            # In a full implementation, this would use ML to identify patterns
            key = "procedural:query_patterns"
            pattern = {
                "query_type": self._classify_query(query),
                "timestamp": datetime.now().isoformat(),
                "success": True
            }

            await self.redis_client.lpush(key, json.dumps(pattern))
            await self.redis_client.ltrim(key, 0, 100)  # Keep last 100 patterns
        except Exception as e:
            print(f"Procedural memory update error: {e}")

    async def _vector_search(self, query: str, user_id: str, limit: int) -> List[Dict]:
        """Search vector store for relevant memories."""
        if not self.vector_store:
            return []

        try:
            # This would use actual embeddings in a full implementation
            # For now, return empty list as vector search requires embeddings
            return []
        except Exception as e:
            print(f"Vector search error: {e}")
            return []

    async def _store_vector_memory(self, user_id: str, query: str, response: str, sources: List[Dict]):
        """Store memory in vector store."""
        if not self.vector_store:
            return

        try:
            # This would create embeddings and store in vector DB
            # Placeholder for actual implementation
            pass
        except Exception as e:
            print(f"Vector storage error: {e}")

    def _classify_query(self, query: str) -> str:
        """Classify the type of financial query."""
        query_lower = query.lower()

        if any(word in query_lower for word in ["valuation", "valued", "undervalued", "overvalued"]):
            return "valuation_analysis"
        elif any(word in query_lower for word in ["compare", "vs", "versus", "against"]):
            return "comparative_analysis"
        elif any(word in query_lower for word in ["trend", "performance", "growth"]):
            return "trend_analysis"
        elif any(word in query_lower for word in ["risk", "risks", "volatility"]):
            return "risk_analysis"
        else:
            return "general_inquiry"

    async def get_user_memories(self, user_id: str, limit: int = 50) -> List[Dict]:
        """Get all memories for a user."""
        if not self.redis_client:
            return []

        try:
            pattern = f"episodic:{user_id}:*"
            keys = await self.redis_client.keys(pattern)

            memories = []
            for key in keys[:limit]:
                data = await self.redis_client.get(key)
                if data:
                    memories.append(json.loads(data))

            return memories
        except Exception as e:
            print(f"User memory retrieval error: {e}")
            return []
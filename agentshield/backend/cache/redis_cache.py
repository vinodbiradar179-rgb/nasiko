import os
import json
import redis.asyncio as redis
from typing import Optional, Any

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

redis_client = redis.from_url(REDIS_URL, decode_responses=True)

async def get_cache(key: str) -> Optional[Any]:
    from monitoring.metrics import metrics_store
    val = await redis_client.get(key)
    if val:
        metrics_store["cache_hits"] += 1
        return json.loads(val)
    metrics_store["cache_misses"] += 1
    return None

async def set_cache(key: str, value: Any, ttl: int = 60):
    await redis_client.setex(key, ttl, json.dumps(value))

async def clear_cache():
    await redis_client.flushdb()

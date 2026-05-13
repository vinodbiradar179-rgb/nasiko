import time
from cache.redis_cache import redis_client
from services.agent_service import agent_manager

async def apply_rate_limit(agent_id: str) -> bool:
    """
    Applies a simple sliding window rate limit using Redis.
    Returns True if limited, False if allowed.
    """
    agent = agent_manager.get_agent(agent_id)
    if not agent or not agent["is_active"]:
        return True # Block inactive or unknown agents
        
    limit = agent["rate_limit"]
    now = time.time()
    window_start = now - 1.0 # 1 second window
    
    key = f"rate_limit:{agent_id}"
    
    # Remove old entries
    await redis_client.zremrangebyscore(key, 0, window_start)
    
    # Count current requests
    current_count = await redis_client.zcard(key)
    
    if current_count >= limit:
        return True # Rate limited
        
    # Add new request
    await redis_client.zadd(key, {str(now): now})
    # Set expiry to clean up old keys just in case
    await redis_client.expire(key, 2)
    
    return False

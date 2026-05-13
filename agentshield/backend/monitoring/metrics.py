from collections import deque
import time

metrics_store = {
    "cache_hits": 0,
    "cache_misses": 0,
    "total_requests": 0,
    "queued_requests": 0,
    "latency_history": deque(maxlen=20),
    "throughput_history": deque(maxlen=20),
    "requests_per_second": 0,
    "start_time": time.time(),
}

active_websockets = []

def track_request(agent_id: str, status: str, latency: float = 0.0):
    metrics_store["total_requests"] += 1
    if status == "queued":
        metrics_store["queued_requests"] += 1
    elif status == "cache_hit":
        metrics_store["latency_history"].append({"time": time.strftime("%H:%M:%S"), "latency": 5}) # Cache hits are fast
    else:
        # Simulate processing time 20-100ms
        import random
        metrics_store["latency_history"].append({"time": time.strftime("%H:%M:%S"), "latency": random.randint(20, 100)})

async def get_system_metrics():
    from services.agent_service import agent_manager
    from cache.redis_cache import redis_client
    
    # Calculate cache ratio
    total_cache_ops = metrics_store["cache_hits"] + metrics_store["cache_misses"]
    cache_ratio = round((metrics_store["cache_hits"] / total_cache_ops * 100), 2) if total_cache_ops > 0 else 0

    # Get Queue Size
    try:
        # Simple approximation of celery queue size in redis
        queue_size = await redis_client.llen("celery")
    except Exception:
        queue_size = metrics_store["queued_requests"]
        
    return {
        "uptime": round(time.time() - metrics_store["start_time"]),
        "total_requests": metrics_store["total_requests"],
        "cache_ratio": cache_ratio,
        "queue_size": queue_size,
        "rps": metrics_store["requests_per_second"],
        "latency_data": list(metrics_store["latency_history"]),
        "throughput_data": list(metrics_store["throughput_history"]),
        "agents": agent_manager.get_all_agents()
    }

import asyncio
from fastapi import FastAPI, Request, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from middleware.rate_limiter import apply_rate_limit
from cache.redis_cache import get_cache, set_cache, clear_cache
from task_queue.celery_app import queue_request
from monitoring.metrics import track_request, get_system_metrics, active_websockets
from services.agent_service import agent_manager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start simulated background traffic if enabled
    from services.simulator import start_simulation, stop_simulation
    start_simulation()
    yield
    # Shutdown
    stop_simulation()

app = FastAPI(title="AgentShield AI", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "AgentShield AI"}

@app.post("/route-request")
async def route_request(request: Request):
    data = await request.json()
    agent_id = data.get("agent_id")
    payload = data.get("payload")
    
    if not agent_id:
        raise HTTPException(status_code=400, detail="agent_id is required")
        
    # 1. Check Rate Limit
    is_limited = await apply_rate_limit(agent_id)
    if is_limited:
        # Enqueue request
        job = queue_request.delay(agent_id, payload)
        track_request(agent_id, status="queued")
        return {"status": "queued", "job_id": job.id, "message": "Rate limit exceeded. Request queued."}

    # 2. Check Cache
    cache_key = f"{agent_id}:{hash(str(payload))}"
    cached_response = await get_cache(cache_key)
    if cached_response:
        track_request(agent_id, status="cache_hit")
        return {"status": "success", "data": cached_response, "source": "cache"}

    # 3. Process Request (Simulate routing to agent)
    track_request(agent_id, status="processed")
    response_data = {"result": f"Processed by {agent_id}", "echo": payload}
    
    # 4. Save Cache
    await set_cache(cache_key, response_data)
    
    return {"status": "success", "data": response_data, "source": "agent"}

@app.get("/metrics")
async def get_metrics():
    return await get_system_metrics()

@app.get("/cache/stats")
async def cache_stats():
    from monitoring.metrics import metrics_store
    return {
        "hits": metrics_store["cache_hits"],
        "misses": metrics_store["cache_misses"],
        "ratio": metrics_store["cache_hits"] / max(1, (metrics_store["cache_hits"] + metrics_store["cache_misses"]))
    }

@app.delete("/cache/clear")
async def cache_clear():
    await clear_cache()
    return {"status": "success", "message": "Cache cleared"}

@app.get("/agents")
async def list_agents():
    return agent_manager.get_all_agents()

@app.post("/agents/configure")
async def configure_agent(request: Request):
    data = await request.json()
    agent_id = data.get("agent_id")
    limit = data.get("rate_limit")
    if not agent_id or not limit:
        raise HTTPException(status_code=400, detail="Missing parameters")
    agent_manager.update_rate_limit(agent_id, limit)
    return {"status": "success"}

@app.websocket("/ws/metrics")
async def websocket_metrics(websocket: WebSocket):
    await websocket.accept()
    active_websockets.append(websocket)
    try:
        while True:
            # Send real-time metrics every second
            metrics = await get_system_metrics()
            await websocket.send_json(metrics)
            await asyncio.sleep(1)
    except WebSocketDisconnect:
        active_websockets.remove(websocket)

@app.post("/simulate/incident")
async def simulate_incident():
    from services.simulator import trigger_incident
    trigger_incident()
    return {"status": "success", "message": "Incident simulation triggered"}

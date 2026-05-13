# AgentShield AI

AgentShield AI is a production-ready full-stack AI infrastructure platform. It acts as a resilient request management layer for multi-agent AI systems, sitting between your gateway and AI agents.

## Features
- **Intelligent Caching (Redis):** Deduplicate repeated requests instantly.
- **Adaptive Rate Limiting:** Sliding window token bucket throttling per agent to prevent cascading overloads.
- **Queue System (Celery):** Excess requests are queued instead of dropped and processed safely.
- **Real-time Monitoring:** Dark futuristic glassmorphic dashboard (React, Recharts, Framer Motion) with live WebSocket metrics.
- **Live Incident Mode:** Simulate DDoS attacks and watch the system gracefully handle spikes via rate-limiting and queuing.

## Architecture

1. **User Request** -> `Gateway` -> `AgentShield Middleware`
2. **Cache Check:** Hash incoming payloads. Return immediately if hit.
3. **Rate Limit Check:** If agent quota exceeded, route to **Celery Queue**.
4. **Queue / Process:** Forward to Agent.
5. **Cache Response:** Store in Redis.
6. **Return Response.**

## Setup Instructions

Make sure Docker and Docker Compose are installed.

1. Navigate to `agentshield/`.
2. Run `docker-compose up --build -d`

## Services
- **Frontend Dashboard:** `http://localhost:3000`
- **FastAPI Backend:** `http://localhost:8005`
  - Swagger Docs: `http://localhost:8005/docs`
- **Redis & Celery Worker:** Run silently in the background.

## Demo Flow
1. Open the **Frontend Dashboard** at `http://localhost:3000`.
2. View the Landing Page and click **View Live Demo**.
3. Observe the normal background traffic simulated across 4 agents.
4. Click **Simulate DDoS Incident** to trigger massive load.
5. Watch the **Throughput** spike, the **Queued Requests** increase, and the **Latency** adjust dynamically without dropping requests!

## API Endpoints
- `GET /metrics` - System statistics
- `GET /cache/stats` - Cache hit/miss ratio
- `DELETE /cache/clear` - Flush Redis cache
- `GET /agents` - List all registered AI agents
- `POST /agents/configure` - Update an agent's rate limit
- `POST /route-request` - Core routing logic (used by Gateway)

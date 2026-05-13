import asyncio
import random
import time
import httpx
from services.agent_service import agent_manager
from monitoring.metrics import metrics_store

_simulation_task = None
_incident_mode = False

async def simulate_traffic():
    global _incident_mode
    async with httpx.AsyncClient(base_url="http://localhost:8000") as client:
        while True:
            agents = agent_manager.get_all_agents()
            if not agents:
                await asyncio.sleep(1)
                continue
                
            # RPS Calculation
            requests_this_second = 0
            
            # Determine traffic volume based on mode
            if _incident_mode:
                # Spike traffic
                num_requests = random.randint(100, 300)
            else:
                # Normal traffic
                num_requests = random.randint(10, 50)
                
            for _ in range(num_requests):
                agent = random.choice(agents)
                payload = {"query": f"Test message {random.randint(1, 10)}"}
                try:
                    # Send to our own route-request endpoint to simulate real traffic
                    await client.post("/route-request", json={"agent_id": agent["id"], "payload": payload})
                    requests_this_second += 1
                except Exception:
                    pass
            
            metrics_store["requests_per_second"] = requests_this_second
            metrics_store["throughput_history"].append({
                "time": time.strftime("%H:%M:%S"), 
                "rps": requests_this_second
            })
            
            # End incident after 10 seconds automatically
            if _incident_mode and random.random() < 0.1:
                _incident_mode = False
                
            await asyncio.sleep(1)

def start_simulation():
    global _simulation_task
    loop = asyncio.get_event_loop()
    _simulation_task = loop.create_task(simulate_traffic())

def stop_simulation():
    global _simulation_task
    if _simulation_task:
        _simulation_task.cancel()

def trigger_incident():
    global _incident_mode
    _incident_mode = True

import os
from celery import Celery

redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "agentshield_queue",
    broker=redis_url,
    backend=redis_url
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

@celery_app.task(name="task_queue.tasks.queue_request")
def queue_request(agent_id: str, payload: dict):
    # Simulate processing the delayed request
    import time
    time.sleep(2)
    return {"status": "processed_from_queue", "agent_id": agent_id, "payload": payload}

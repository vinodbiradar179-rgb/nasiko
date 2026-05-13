class AgentManager:
    def __init__(self):
        self.agents = {
            "translator_agent": {"id": "translator_agent", "name": "Translator Agent", "rate_limit": 50, "is_active": True, "health": "healthy"},
            "summarizer_agent": {"id": "summarizer_agent", "name": "Summarizer Agent", "rate_limit": 30, "is_active": True, "health": "healthy"},
            "research_agent": {"id": "research_agent", "name": "Research Agent", "rate_limit": 20, "is_active": True, "health": "healthy"},
            "security_agent": {"id": "security_agent", "name": "Security Agent", "rate_limit": 100, "is_active": True, "health": "healthy"},
        }
        
    def get_all_agents(self):
        return list(self.agents.values())
        
    def get_agent(self, agent_id: str):
        return self.agents.get(agent_id)
        
    def update_rate_limit(self, agent_id: str, limit: int):
        if agent_id in self.agents:
            self.agents[agent_id]["rate_limit"] = limit

agent_manager = AgentManager()

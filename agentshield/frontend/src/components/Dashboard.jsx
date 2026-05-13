import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Shield, Zap, AlertTriangle, Activity, Settings, Cpu, Database, PlayCircle } from 'lucide-react';

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    uptime: 0,
    total_requests: 0,
    cache_ratio: 0,
    queue_size: 0,
    rps: 0,
    latency_data: [],
    throughput_data: [],
    agents: []
  });

  const [connected, setConnected] = useState(false);
  const [incidentLoading, setIncidentLoading] = useState(false);

  useEffect(() => {
    // Real-time websocket connection to FastAPI
    const ws = new WebSocket('ws://localhost:8005/ws/metrics');
    
    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMetrics(data);
    };

    return () => ws.close();
  }, []);

  const triggerIncident = async () => {
    setIncidentLoading(true);
    try {
      await fetch('http://localhost:8005/simulate/incident', { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => setIncidentLoading(false), 1000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex">
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-800 bg-slate-900/50 p-6 flex flex-col hidden md:flex">
        <div className="flex items-center gap-3 mb-10 text-blue-400">
          <Shield className="w-8 h-8" />
          <span className="text-xl font-bold tracking-tight">AgentShield</span>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <NavItem icon={<Activity />} label="Overview" active />
          <NavItem icon={<Cpu />} label="Agents" />
          <NavItem icon={<Database />} label="Cache & Queue" />
          <NavItem icon={<Settings />} label="Settings" />
        </nav>

        <div className="mt-auto">
          <div className={`flex items-center gap-2 text-sm ${connected ? 'text-green-400' : 'text-red-400'}`}>
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
            {connected ? 'System Online' : 'Disconnected'}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto h-screen relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex justify-between items-center mb-8 relative z-10">
          <div>
            <h1 className="text-3xl font-bold mb-2">Live Traffic Orchestration</h1>
            <p className="text-slate-400">Monitoring real-time multi-agent request flow.</p>
          </div>
          
          <button 
            onClick={triggerIncident}
            disabled={incidentLoading}
            className="flex items-center gap-2 bg-red-600/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg hover:bg-red-600/30 transition-all font-medium disabled:opacity-50"
          >
            {incidentLoading ? <Activity className="w-4 h-4 animate-spin" /> : <AlertTriangle className="w-4 h-4" />}
            Simulate DDoS Incident
          </button>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 relative z-10">
          <KpiCard title="Throughput" value={`${metrics.rps} req/s`} icon={<Zap className="text-yellow-400" />} />
          <KpiCard title="Cache Hit Ratio" value={`${metrics.cache_ratio}%`} icon={<Database className="text-blue-400" />} />
          <KpiCard title="Queued Requests" value={metrics.queue_size} icon={<Layers className="text-purple-400" />} highlight={metrics.queue_size > 0} />
          <KpiCard title="Total Processed" value={(metrics.total_requests / 1000).toFixed(1) + 'k'} icon={<Activity className="text-green-400" />} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 relative z-10">
          {/* Latency Chart */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4 text-slate-300">Response Latency (ms)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.latency_data}>
                  <defs>
                    <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                    itemStyle={{ color: '#60a5fa' }}
                  />
                  <Area type="monotone" dataKey="latency" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorLatency)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Throughput Chart */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4 text-slate-300">Requests Per Second</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.throughput_data}>
                  <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                    itemStyle={{ color: '#a78bfa' }}
                  />
                  <Line type="monotone" dataKey="rps" stroke="#a78bfa" strokeWidth={3} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Agents Status */}
        <div className="relative z-10">
          <h3 className="text-xl font-bold mb-6">Active Agents</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.agents.map(agent => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
            {metrics.agents.length === 0 && <p className="text-slate-500">Waiting for agent registry data...</p>}
          </div>
        </div>

      </div>
    </div>
  );
}

function NavItem({ icon, label, active }) {
  return (
    <button className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${active ? 'bg-blue-600/20 text-blue-400 font-medium' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
      {React.cloneElement(icon, { className: "w-5 h-5" })}
      {label}
    </button>
  );
}

function KpiCard({ title, value, icon, highlight }) {
  return (
    <motion.div 
      className={`glass-panel p-6 rounded-2xl ${highlight ? 'border-purple-500/50 shadow-lg shadow-purple-500/20' : ''}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="flex justify-between items-start mb-4">
        <h4 className="text-slate-400 font-medium">{title}</h4>
        <div className="p-2 bg-slate-800/50 rounded-lg">{icon}</div>
      </div>
      <div className="text-3xl font-bold">{value}</div>
    </motion.div>
  );
}

function AgentCard({ agent }) {
  return (
    <div className="glass-panel p-5 rounded-2xl border-t-4 border-t-green-500">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-semibold truncate">{agent.name}</h4>
        <div className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full font-medium flex items-center gap-1">
          <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
          {agent.health}
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Rate Limit</span>
          <span className="font-mono bg-slate-800 px-2 py-0.5 rounded">{agent.rate_limit}/s</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          {/* Simulated load bar */}
          <motion.div 
            className="bg-blue-500 h-full" 
            initial={{ width: "20%" }}
            animate={{ width: `${Math.random() * 60 + 20}%` }}
            transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
          />
        </div>
      </div>
    </div>
  );
}

function Layers({ className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
      <polyline points="2 12 12 17 22 12"></polyline>
      <polyline points="2 17 12 22 22 17"></polyline>
    </svg>
  );
}

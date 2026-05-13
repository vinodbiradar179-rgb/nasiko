import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Activity, Layers, ArrowRight } from 'lucide-react';

export default function LandingPage({ onEnter }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 overflow-hidden relative">
      {/* Background decorations */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-3xl" />
      
      <div className="max-w-7xl mx-auto px-6 py-20 relative z-10">
        {/* Header */}
        <header className="flex justify-between items-center mb-32">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-500" />
            <span className="text-2xl font-bold tracking-tight">AgentShield AI</span>
          </div>
          <button 
            onClick={onEnter}
            className="px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full font-medium transition-all"
          >
            Launch Dashboard
          </button>
        </header>

        {/* Hero Section */}
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight mb-8 bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
              Orchestrate AI Traffic <br /> at Enterprise Scale.
            </h1>
          </motion.div>
          
          <motion.p 
            className="text-xl text-slate-400 mb-12 max-w-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            A resilient request management layer for multi-agent AI systems. Intelligent caching, adaptive rate limiting, and queue-based overload handling.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="flex gap-4"
          >
            <button 
              onClick={onEnter}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-full font-semibold text-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-500/25"
            >
              View Live Demo <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32">
          <FeatureCard 
            icon={<Zap className="w-8 h-8 text-yellow-400" />}
            title="Intelligent Caching"
            desc="Deduplicate repeated requests using Redis. Drastically lower LLM costs and response times."
            delay={0.1}
          />
          <FeatureCard 
            icon={<Activity className="w-8 h-8 text-red-400" />}
            title="Adaptive Rate Limits"
            desc="Prevent cascading overloads with smart sliding-window token bucket throttling per agent."
            delay={0.2}
          />
          <FeatureCard 
            icon={<Layers className="w-8 h-8 text-green-400" />}
            title="Queue Overflow"
            desc="Never drop a request. Excess traffic is safely queued in Celery and processed when resources free up."
            delay={0.3}
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc, delay }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className="glass-panel p-8 rounded-2xl"
    >
      <div className="mb-6 p-4 bg-slate-800/50 w-max rounded-xl border border-white/5">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-slate-400 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

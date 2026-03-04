import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, ArrowRight, Target, Clock, Shield, Sparkles } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    goal: '',
    wake_time: '07:00',
    hours: 4,
    discipline: 3,
    preference: 'productivity'
  });
  const { token, updateUser, user } = useAuthStore();
  const navigate = useNavigate();

  const handleComplete = async () => {
    try {
      const res = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      
      if (res.ok) {
        // Update local user state before navigating
        updateUser({ onboarding_completed: true });
        navigate('/dashboard', { replace: true });
      }
    } catch (e) {
      console.error("Onboarding completion failed", e);
    }
  };

  const steps = [
    {
      id: 1,
      title: "Objetivo Principal",
      icon: <Target className="w-8 h-8 text-blue-400" />,
      content: (
        <div className="grid grid-cols-1 gap-3">
          {['Alta Performance', 'Clareza Mental', 'Saúde Física', 'Equilíbrio Vida-Trabalho'].map(g => (
            <button 
              key={g}
              onClick={() => { setData({...data, goal: g}); setStep(2); }}
              className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-left"
            >
              {g}
            </button>
          ))}
        </div>
      )
    },
    {
      id: 2,
      title: "Ritmo Circadiano",
      icon: <Clock className="w-8 h-8 text-blue-400" />,
      content: (
        <div className="flex flex-col gap-6">
          <p className="text-slate-400 text-sm">A que horas você costuma acordar?</p>
          <input 
            type="time" 
            value={data.wake_time}
            onChange={(e) => setData({...data, wake_time: e.target.value})}
            className="bg-slate-900 border border-white/10 rounded-xl p-4 text-2xl text-center text-white focus:outline-none focus:border-blue-500"
          />
          <button onClick={() => setStep(3)} className="w-full py-4 bg-blue-600 rounded-xl font-medium flex items-center justify-center gap-2">
            Próximo <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )
    },
    {
      id: 3,
      title: "Capacidade de Foco",
      icon: <Zap className="w-8 h-8 text-blue-400" />,
      content: (
        <div className="flex flex-col gap-8">
          <p className="text-slate-400 text-sm">Quantas horas de foco profundo por dia?</p>
          <div className="flex items-center justify-between">
            {[2, 4, 6, 8].map(h => (
              <button 
                key={h}
                onClick={() => { setData({...data, hours: h}); setStep(4); }}
                className={`w-14 h-14 rounded-full border ${data.hours === h ? 'bg-blue-600 border-blue-500' : 'bg-white/5 border-white/10'}`}
              >
                {h}h
              </button>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 4,
      title: "Finalizando Protocolo",
      icon: <Sparkles className="w-8 h-8 text-blue-400" />,
      content: (
        <div className="flex flex-col gap-6">
          <p className="text-slate-400 text-sm">Seu Vita está pronto para inicializar. Geramos seus primeiros 3 protocolos baseados no seu perfil.</p>
          <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl">
            <ul className="text-xs text-blue-400 space-y-2">
              <li>• Protocolo de Revisão Matinal</li>
              <li>• Sessão de Foco Profundo</li>
              <li>• Protocolo de Reflexão</li>
            </ul>
          </div>
          <button onClick={handleComplete} className="w-full py-4 bg-blue-600 rounded-xl font-medium shadow-lg shadow-blue-500/20">
            Inicializar VitaIA
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="flex justify-center mb-12">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/40">
            <Zap className="text-white w-6 h-6" />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-slate-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-xl"
          >
            <div className="mb-8">
              <div className="mb-4">{steps[step-1].icon}</div>
              <h2 className="text-2xl font-semibold tracking-tight">{steps[step-1].title}</h2>
            </div>
            {steps[step-1].content}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-center gap-2 mt-8">
          {steps.map((_, i) => (
            <div key={i} className={`h-1 w-8 rounded-full transition-colors ${step === i + 1 ? 'bg-blue-500' : 'bg-white/10'}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

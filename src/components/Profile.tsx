import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, CreditCard, LogOut, Shield, Zap, Check, ChevronRight, Sparkles, AlertCircle, ShoppingBag } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Navigation } from './Navigation';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logout, token, setAuth } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPlans, setShowPlans] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const plans = [
    { id: 'weekly', name: 'Semanal', price: 'R$ 9,90', features: ['Tarefas ilimitadas', '3 skins básicas', 'Estatísticas semanais'] },
    { id: 'monthly', name: 'Mensal', price: 'R$ 24,90', features: ['Tarefas ilimitadas', 'Todas skins básicas', 'Estatísticas avançadas', 'Customização de quarto'] },
    { id: 'annual', name: 'Anual', price: 'R$ 149,90', features: ['Tudo liberado', 'Itens exclusivos', 'Temas especiais', 'Prioridade em atualizações'] }
  ];

  const upgradePlan = async (planId: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/subscription/upgrade', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ plan: planId })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: `Plano ${planId} ativado!` });
        // Update local user
        const meRes = await fetch('/api/auth/me', { headers: { 'Authorization': `Bearer ${token}` } });
        const meData = await meRes.json();
        setAuth(token!, meData.user);
        setShowPlans(false);
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Erro ao processar assinatura' });
    } finally {
      setLoading(false);
    }
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="px-6 pt-8 pb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Perfil</h1>
        <button onClick={logout} className="p-2 text-red-500 hover:bg-red-500/10 rounded-full transition-all">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-32 space-y-8">
        {/* User Info */}
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="w-24 h-24 rounded-full border-4 border-blue-500/20 p-1 bg-slate-800 relative">
            <img 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} 
              alt="User" 
              className="w-full h-full rounded-full"
            />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center border-4 border-[#0B1220]">
              <Shield className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex flex-col items-center">
            <h2 className="text-lg font-bold text-white">{user?.name}</h2>
            <span className="text-xs text-slate-500">{user?.email}</span>
          </div>
        </div>

        {/* Subscription Status */}
        <div className="p-6 rounded-[32px] bg-gradient-to-br from-blue-600/20 to-violet-600/20 border border-white/5 relative overflow-hidden">
          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-400" />
              <span className="text-xs font-bold text-white uppercase tracking-widest">Seu Plano</span>
            </div>
            <div className="flex flex-col">
              <h3 className="text-2xl font-bold text-white capitalize">{user?.subscription_plan || 'Gratuito'}</h3>
              <p className="text-xs text-slate-400 mt-1">
                {user?.subscription_plan === 'free' ? 'Até 4 tarefas por dia' : 'Tarefas ilimitadas e benefícios premium'}
              </p>
            </div>
            <button 
              onClick={() => setShowPlans(true)}
              className="w-full py-3 bg-blue-600 text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/20"
            >
              {user?.subscription_plan === 'free' ? 'Fazer Upgrade' : 'Gerenciar Plano'}
            </button>
          </div>
          <Sparkles className="absolute top-4 right-4 w-12 h-12 text-white/5" />
        </div>

        {/* Menu Items */}
        <div className="space-y-3">
          {[
            { icon: ShoppingBag, label: 'Loja de Skins', value: 'Novo', action: () => navigate('/store') },
            { icon: User, label: 'Dados Pessoais', value: 'Editar' },
            { icon: CreditCard, label: 'Pagamento', value: 'Stripe' },
            { icon: Shield, label: 'Privacidade', value: 'Seguro' }
          ].map((item, i) => (
            <div 
              key={i} 
              onClick={() => item.action?.()}
              className="p-4 rounded-[24px] bg-[#111C2F] border border-white/5 flex items-center justify-between group cursor-pointer hover:bg-[#1F2D45] transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-white transition-all">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-white">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.value}</span>
                <ChevronRight className="w-4 h-4 text-slate-700" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <Navigation />

      {/* Plans Modal */}
      <AnimatePresence>
        {showPlans && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPlans(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[80]"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "100%" }}
              className="absolute inset-x-0 bottom-0 h-[90%] bg-[#0B1220] border-t border-white/5 rounded-t-[40px] z-[90] p-8 overflow-y-auto"
            >
              <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-8" />
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-white">Planos Premium</h2>
                <button onClick={() => setShowPlans(false)} className="p-2 text-slate-500">
                  <AlertCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {plans.map((plan) => (
                  <div 
                    key={plan.id}
                    className={`p-6 rounded-[32px] border-2 transition-all cursor-pointer ${
                      user?.subscription_plan === plan.id ? 'border-blue-500 bg-blue-500/10' : 'border-white/5 bg-[#111C2F]'
                    }`}
                    onClick={() => upgradePlan(plan.id)}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex flex-col">
                        <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                        <span className="text-2xl font-bold text-blue-400">{plan.price}</span>
                      </div>
                      {user?.subscription_plan === plan.id && (
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      {plan.features.map((f, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span className="text-xs text-slate-400">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[10px] text-slate-600 text-center mt-8 font-mono uppercase tracking-widest">
                Pagamento seguro via Stripe
              </p>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toast Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-24 left-1/2 -translate-x-1/2 p-4 rounded-2xl z-[100] shadow-2xl flex items-center gap-3 ${
              message.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
            }`}
          >
            {message.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="text-sm font-bold">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { CheckCircle2, Clock, Plus, Zap, Coins, X, Calendar, Bell, ChevronRight, AlertCircle, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Vita3D } from './vita/Vita3D';
import { Navigation } from './Navigation';
import { useAuthStore } from '../store/authStore';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Dashboard() {
  const { token, user, vita, setVita, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [routines, setRoutines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [jumpTrigger, setJumpTrigger] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const [newTask, setNewTask] = useState({
    title: '',
    category: 'productivity',
    priority: 'medium',
    time: '09:00'
  });

  const fetchData = async () => {
    try {
      const [profileRes, routinesRes] = await Promise.all([
        fetch('/api/user/profile', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/routines', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      
      const profileData = await profileRes.json();
      const routinesData = await routinesRes.json();
      
      setVita(profileData.vita);
      setRoutines(routinesData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const handleOpenModal = () => setIsModalOpen(true);
    window.addEventListener('open-create-modal', handleOpenModal);
    return () => window.removeEventListener('open-create-modal', handleOpenModal);
  }, []);

  const completeRoutine = async (id: string) => {
    const res = await fetch('/api/routines/complete', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ routineId: id })
    });
    if (res.ok) {
      setJumpTrigger(prev => prev + 1);
      fetchData();
    }
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/routines', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(newTask)
    });
    
    if (res.ok) {
      setIsModalOpen(false);
      setNewTask({ title: '', category: 'productivity', priority: 'medium', time: '09:00' });
      fetchData();
    } else {
      const data = await res.json();
      setError(data.message || data.error);
    }
  };

  const isRoutinesView = location.pathname === '/routines';

  if (loading) return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-[#0B1220] text-white gap-6">
      <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/40 animate-pulse">
        <Zap className="text-white w-8 h-8" />
      </div>
      <p className="text-slate-500 text-sm font-mono tracking-widest uppercase animate-pulse">Sincronizando...</p>
    </div>
  );

  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + i);
    return {
      name: format(d, 'EEE', { locale: ptBR }).toUpperCase(),
      day: d.getDate(),
      isToday: d.getDate() === new Date().getDate()
    };
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Topbar */}
      <header className="px-6 pt-8 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-blue-500/20 overflow-hidden bg-slate-800">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} alt="User" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold text-white leading-tight">Olá, {user?.name?.split(' ')[0]}</h1>
            <span className="text-[10px] text-slate-500 font-medium">
              {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => navigate('/store')}
            className="p-2.5 bg-[#111C2F] border border-white/5 rounded-full text-slate-400"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
          <button className="p-2.5 bg-[#111C2F] border border-white/5 rounded-full text-slate-400">
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Scrollable */}
      <div className="flex-1 overflow-y-auto px-6 pb-32 space-y-6">
        
        {!isRoutinesView ? (
          <>
            {/* Vita Card */}
            <div className="relative h-48 w-full bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-600 rounded-[32px] p-6 overflow-hidden shadow-xl shadow-blue-900/20">
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Seu Vita hoje</span>
              <h2 className="text-xl font-bold text-white mt-1">
                {vita?.mood === 'motivated' ? 'Super Motivado!' : 
                 vita?.mood === 'tired' ? 'Um pouco cansado' : 'Tudo sob controle'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-xs font-bold text-white">{vita?.coins}</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
                <Zap className="w-3.5 h-3.5 text-blue-300" />
                <span className="text-xs font-bold text-white">Nível {vita?.level}</span>
              </div>
            </div>
          </div>
          
          {/* Embedded Vita */}
          <div className="absolute top-1/2 -right-4 -translate-y-1/2 w-48 h-48 opacity-90 pointer-events-none">
            <Vita3D 
              mood={vita?.mood || 'neutral'} 
              skins={{
                shirt: vita?.active_skin_shirt,
                jacket: vita?.active_skin_jacket,
                glasses: vita?.active_skin_glasses
              }}
            />
          </div>
        </div>

        {/* Calendar */}
        <div className="flex justify-between items-center bg-[#111C2F] p-4 rounded-[24px] border border-white/5">
          {days.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <span className="text-[9px] font-bold text-slate-500 tracking-tighter">{d.name}</span>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                d.isToday ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400'
              }`}>
                {d.day}
              </div>
            </div>
          ))}
        </div>
        </>
        ) : null}

        {/* Routines Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">{isRoutinesView ? 'Todas as Rotinas' : 'Suas Rotinas'}</h3>
            {!isRoutinesView && (
              <button 
                onClick={() => navigate('/routines')}
                className="text-[10px] font-bold text-blue-500 uppercase tracking-widest"
              >
                Ver Todas
              </button>
            )}
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {routines.map((r) => (
                <motion.div
                  key={r.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-4 rounded-[24px] border border-white/5 flex items-center justify-between transition-all ${
                    r.completed ? 'bg-[#111C2F]/40 opacity-60' : 'bg-[#111C2F]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => !r.completed && completeRoutine(r.id)}
                      className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center transition-all ${
                        r.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-white/5 text-transparent hover:border-blue-500'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <div className="flex flex-col">
                      <span className={`text-sm font-bold text-white ${r.completed && 'line-through text-slate-500'}`}>
                        {r.title}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span className="text-[10px] font-medium text-slate-500">{r.scheduled_time}</span>
                        <div className={`w-1 h-1 rounded-full ${
                          r.priority === 'high' ? 'bg-red-500' : r.priority === 'medium' ? 'bg-blue-500' : 'bg-slate-500'
                        }`} />
                        <span className="text-[10px] font-medium text-slate-500 uppercase">{r.category}</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-700" />
                </motion.div>
              ))}
            </AnimatePresence>

            {routines.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-600 gap-2">
                <AlertCircle className="w-8 h-8 opacity-20" />
                <p className="text-xs font-mono uppercase tracking-widest">Nenhuma rotina pendente</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <Navigation />

      {/* Create Task Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute inset-x-0 bottom-0 h-[85%] bg-[#0B1220] border-t border-white/5 rounded-t-[40px] z-[70] p-8"
            >
              <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-8" />
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-white">Nova Rotina</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-500">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-red-500">Limite Atingido</span>
                    <p className="text-xs text-red-500/80 mt-1">{error}</p>
                  </div>
                </div>
              )}

              <form onSubmit={createTask} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Título</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: Treino de Manhã"
                    value={newTask.title}
                    onChange={e => setNewTask({...newTask, title: e.target.value})}
                    className="bg-[#111C2F] border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Horário</label>
                    <input 
                      type="time" 
                      required
                      value={newTask.time}
                      onChange={e => setNewTask({...newTask, time: e.target.value})}
                      className="bg-[#111C2F] border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Prioridade</label>
                    <select 
                      value={newTask.priority}
                      onChange={e => setNewTask({...newTask, priority: e.target.value})}
                      className="bg-[#111C2F] border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                    >
                      <option value="low">Baixa</option>
                      <option value="medium">Média</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="mt-4 w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-colors">
                  Criar Rotina
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

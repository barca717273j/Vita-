import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Coins, Check, Lock, Sparkles, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Navigation } from './Navigation';

export default function Store() {
  const { token, vita, setVita } = useAuthStore();
  const [skins, setSkins] = useState<any[]>([]);
  const [userSkins, setUserSkins] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const fetchStoreData = async () => {
    try {
      const res = await fetch('/api/store/skins', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setSkins(data.skins);
      setUserSkins(data.userSkins);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  const buySkin = async (skinId: string) => {
    try {
      const res = await fetch('/api/store/buy', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ skinId })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: 'Skin adquirida com sucesso!' });
        fetchStoreData();
        // Update local vita coins
        const profileRes = await fetch('/api/user/profile', { headers: { 'Authorization': `Bearer ${token}` } });
        const profileData = await profileRes.json();
        setVita(profileData.vita);
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Erro ao processar compra' });
    }
    setTimeout(() => setMessage(null), 3000);
  };

  const equipSkin = async (skinId: string, type: string) => {
    try {
      const res = await fetch('/api/vita/equip', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ skinId, type })
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Skin equipada!' });
        const profileRes = await fetch('/api/user/profile', { headers: { 'Authorization': `Bearer ${token}` } });
        const profileData = await profileRes.json();
        setVita(profileData.vita);
      }
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => setMessage(null), 3000);
  };

  if (loading) return (
    <div className="h-full w-full flex items-center justify-center bg-[#0B1220]">
      <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="px-6 pt-8 pb-4 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold text-white">Loja de Skins</h1>
          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">Personalize seu Vita</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-[#111C2F] border border-white/5 rounded-full">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-bold text-white">{vita?.coins}</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-32 space-y-8">
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`p-4 rounded-2xl flex items-center gap-3 ${
                message.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
              }`}
            >
              {message.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="text-sm font-bold">{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-2 gap-4">
          {skins.map((skin) => {
            const isOwned = userSkins.includes(skin.id);
            const isEquipped = vita?.active_skin_shirt === skin.id || 
                              vita?.active_skin_jacket === skin.id || 
                              vita?.active_skin_glasses === skin.id;

            return (
              <motion.div
                key={skin.id}
                whileTap={{ scale: 0.98 }}
                className={`p-4 rounded-[24px] border border-white/5 flex flex-col gap-4 transition-all ${
                  isEquipped ? 'bg-blue-600/10 border-blue-500/30' : 'bg-[#111C2F]'
                }`}
              >
                <div className="aspect-square rounded-2xl bg-slate-800/50 flex items-center justify-center relative overflow-hidden">
                  <div className={`w-16 h-16 rounded-xl ${
                    skin.type === 'shirt' ? 'bg-blue-500' : 
                    skin.type === 'jacket' ? 'bg-slate-700' : 'bg-amber-500'
                  } opacity-40`} />
                  <Sparkles className="absolute top-2 right-2 w-4 h-4 text-white/20" />
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-white">{skin.name}</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-tighter">{skin.type}</span>
                </div>

                {isOwned ? (
                  <button
                    onClick={() => equipSkin(isEquipped ? null : skin.id, skin.type)}
                    className={`w-full py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                      isEquipped ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {isEquipped ? 'Equipado' : 'Equipar'}
                  </button>
                ) : (
                  <button
                    onClick={() => buySkin(skin.id)}
                    className="w-full py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-500 transition-all"
                  >
                    <Coins className="w-3 h-3" />
                    {skin.price}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <Navigation />
    </div>
  );
}

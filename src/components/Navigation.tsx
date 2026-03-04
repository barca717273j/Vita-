import React from 'react';
import { Home, Calendar, Plus, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const items = [
    { icon: Home, path: '/dashboard', id: 'dashboard' },
    { icon: Calendar, path: '/routines', id: 'routines' },
    { icon: Plus, path: '/create', id: 'create' },
    { icon: User, path: '/profile', id: 'profile' },
  ];

  const handleAction = (path: string) => {
    if (path === '/create') {
      // We can trigger a custom event or use a global state to open the modal
      window.dispatchEvent(new CustomEvent('open-create-modal'));
      return;
    }
    navigate(path);
  };

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] h-16 bg-[#111C2F]/80 backdrop-blur-xl border border-white/5 rounded-[24px] flex items-center justify-around px-4 z-50">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <button
            key={item.id}
            onClick={() => handleAction(item.path)}
            className={`p-3 rounded-xl transition-all ${
              isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Icon className="w-6 h-6" />
          </button>
        );
      })}
    </div>
  );
};

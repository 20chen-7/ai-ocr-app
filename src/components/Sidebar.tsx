import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Settings, 
  LogOut,
  Menu
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: any) => void;
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const menuItems = [
    { id: 'history', label: '库存管理', icon: Package },
    { id: 'users', label: '用户管理', icon: Users },
    { id: 'profile', label: '个人设置', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex flex-col h-screen fixed left-0 top-0 bg-white border-r border-slate-200 w-64 z-50">
      <div className="px-6 py-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
            <div className="w-4 h-4 bg-white rounded-sm"></div>
          </div>
          <span className="font-bold text-xl tracking-tight uppercase font-public-sans text-slate-900">Studio.</span>
        </div>
        <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold px-1">Inventory Management</p>
      </div>

      <div className="px-4 mb-4">
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 shadow-sm">
            JS
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">Admin User</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Manager</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-200 rounded-xl group ${
              currentView === item.id 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors'
            }`}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-semibold tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 mt-auto">
        <div className="mb-6 p-4 bg-slate-900 rounded-2xl text-white shadow-xl">
           <p className="text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-[0.1em]">Cloud Sync</p>
           <div className="flex justify-between items-end mb-2">
             <span className="text-lg font-bold">82%</span>
             <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Online</span>
           </div>
           <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
             <div className="bg-indigo-500 w-[82%] h-full"></div>
           </div>
        </div>
        <button 
          onClick={() => onViewChange('login')}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm font-semibold tracking-tight">退出登录</span>
        </button>
      </div>
    </aside>
  );
}

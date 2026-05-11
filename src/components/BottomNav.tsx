import React from 'react';
import { 
  ScanQrCode, 
  Package, 
  History, 
  User,
  Users
} from 'lucide-react';

interface BottomNavProps {
  currentView: string;
  onViewChange: (view: any) => void;
}

export function BottomNav({ currentView, onViewChange }: BottomNavProps) {
  const tabs = [
    { id: 'scanner', label: '扫码', icon: ScanQrCode },
    { id: 'history', label: '库存', icon: Package },
    { id: 'users', label: '用户', icon: Users },
    { id: 'profile', label: '我的', icon: User },
  ];

  if (currentView === 'login') return null;

  return (
    <nav className="fixed bottom-0 w-full z-50 flex justify-around items-center lg:hidden bg-white/95 backdrop-blur-sm border-t border-outline-variant shadow-inner h-16 pb-safe">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onViewChange(tab.id)}
          className={`flex flex-col items-center justify-center pt-2 pb-1 transition-transform duration-100 active:scale-95 flex-1 ${
            currentView === tab.id ? 'text-primary' : 'text-outline'
          }`}
        >
          <tab.icon className={`w-6 h-6 ${currentView === tab.id ? 'fill-current' : ''}`} />
          <span className="font-public-sans text-[10px] font-semibold mt-1">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}

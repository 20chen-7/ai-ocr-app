import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  InventoryLogView, 
  ScannerView, 
  ScanVerificationView, 
  ManualAssignView, 
  ProfileView, 
  UserManagementView, 
  HistoryLogsView, 
  ModificationDetailView,
  LoginView 
} from './components/Views';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';

type ViewType = 
  | 'login'
  | 'audit-logs' 
  | 'scanner' 
  | 'verification' 
  | 'manual-assign' 
  | 'profile' 
  | 'users' 
  | 'history' 
  | 'mod-detail';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<string>('全部');

  const handleLogin = () => {
    setIsAuthenticated(true);
    setCurrentView('audit-logs');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentView('login');
  };

  const navigateToHistory = (filter?: string) => {
    if (filter) setHistoryFilter(filter);
    setCurrentView('history');
  };

  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'audit-logs': return <InventoryLogView onNavigateToHistory={navigateToHistory} />;
      case 'scanner': return <ScannerView onVerification={() => setCurrentView('verification')} />;
      case 'verification': return (
        <ScanVerificationView 
          onManual={() => setCurrentView('manual-assign')} 
          onSync={() => navigateToHistory('入库操作')}
          onDiscard={() => setCurrentView('scanner')}
        />
      );
      case 'manual-assign': return (
        <ManualAssignView 
          onBack={() => setCurrentView('verification')} 
          onAssign={() => setCurrentView('verification')}
        />
      );
      case 'profile': return <ProfileView onLogout={handleLogout} />;
      case 'users': return <UserManagementView />;
      case 'history': return (
        <HistoryLogsView 
          initialFilter={historyFilter}
          onSelect={() => setCurrentView('mod-detail')} 
          onAuditLogs={() => setCurrentView('audit-logs')} 
        />
      );
      case 'mod-detail': return <ModificationDetailView onBack={() => setCurrentView('history')} />;
      default: return <InventoryLogView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      {/* Main Content */}
      <main className="flex-1 transition-all duration-300 lg:pl-64 pb-16 lg:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Nav */}
      <BottomNav currentView={currentView} onViewChange={setCurrentView} />
    </div>
  );
}

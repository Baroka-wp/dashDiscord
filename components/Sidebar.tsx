import React from 'react';
import { DashboardIcon, ServerIcon, MembersIcon, BotIcon, AutomationIcon, CommandIcon, SettingsIcon } from './icons';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  isConnected: boolean;
}

const NavItem = ({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center w-full px-4 py-3 text-left transition-colors duration-200 rounded-lg ${
        isActive
          ? 'bg-indigo-600 text-white'
          : 'text-gray-400 hover:bg-gray-700 hover:text-white'
      }`}
    >
      {icon}
      <span className="ml-4 font-medium">{label}</span>
    </button>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isConnected }) => {
  const navItems = [
    { id: 'dashboard', icon: <DashboardIcon />, label: 'Dashboard' },
    { id: 'server', icon: <ServerIcon />, label: 'Structure du Serveur' },
    { id: 'members', icon: <MembersIcon />, label: 'Membres' },
    { id: 'automations', icon: <AutomationIcon />, label: 'Messages Auto' },
    { id: 'commands', icon: <CommandIcon />, label: 'Commandes' },
    { id: 'bot', icon: <BotIcon />, label: 'Bot Dia' },
  ];

  return (
    <div className="w-64 bg-gray-800 h-screen p-4 flex flex-col fixed">
      <div className="flex items-center mb-8">
        <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center font-bold text-white text-xl">
          D
        </div>
        <h1 className="ml-3 text-xl font-bold text-white">Discord Dash</h1>
      </div>
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            isActive={activeView === item.id}
            onClick={() => setActiveView(item.id)}
          />
        ))}
      </nav>
      <div className="mt-auto space-y-4">
        <NavItem
            icon={<SettingsIcon />}
            label="Paramètres"
            isActive={activeView === 'settings'}
            onClick={() => setActiveView('settings')}
        />

        <div className="flex items-center justify-center p-2 rounded-lg bg-gray-900/50">
          <span className={`w-3 h-3 rounded-full mr-2 transition-colors ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
          <span className="text-sm font-medium text-gray-300">
            {isConnected ? 'Connecté' : 'Déconnecté'}
          </span>
        </div>

        <div className="text-center text-gray-500 text-xs">
            <p>&copy; 2024 Your Server</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

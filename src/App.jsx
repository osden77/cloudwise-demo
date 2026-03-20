import { useState } from 'react';
import { Cloud, LayoutDashboard, MessageSquare, Zap, TrendingUp, Bell, ExternalLink } from 'lucide-react';
import Dashboard from './components/Dashboard';
import AICopilot from './components/AICopilot';
import Remediation from './components/Remediation';
import CostTrends from './components/CostTrends';
import Alerts from './components/Alerts';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard, Component: Dashboard },
  { id: 'copilot', label: 'AI Copilot', Icon: MessageSquare, Component: AICopilot },
  { id: 'remediation', label: 'Remediation', Icon: Zap, Component: Remediation },
  { id: 'trends', label: 'Cost Trends', Icon: TrendingUp, Component: CostTrends },
  { id: 'alerts', label: 'Alerts', Icon: Bell, Component: Alerts },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const activeTabData = TABS.find(t => t.id === activeTab);
  const ActiveComponent = activeTabData?.Component;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      {/* Top navigation bar */}
      <header className="bg-slate-900 border-b border-slate-700 px-6 py-3 flex items-center justify-between flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">CloudWise</span>
          <span className="bg-orange-500 text-white text-xs font-bold rounded px-1.5 py-0.5 ml-1">DEMO</span>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <span className="bg-slate-700 border border-slate-600 text-slate-300 text-sm rounded-full px-3 py-1 font-mono">
            acme-prod
          </span>
          <button className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg px-4 py-2 transition-colors">
            Upgrade to Agentic
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Tab bar */}
      <nav className="bg-slate-900 border-b border-slate-700 px-6 flex items-center gap-1 flex-shrink-0">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-blue-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : ''}`} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Tab content */}
      <main className="flex-1 overflow-y-auto">
        {ActiveComponent && <ActiveComponent />}
      </main>
    </div>
  );
}

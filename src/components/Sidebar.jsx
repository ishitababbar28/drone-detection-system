import React from 'react';
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  Video, 
  History, 
  Cpu, 
  BarChart3, 
  Radio, 
  ShieldAlert,
  Server
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, backendStatus }) {
  const navItems = [
    { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
    { id: 'image', label: 'Image Detection', icon: ImageIcon },
    { id: 'video', label: 'Video Detection', icon: Video },
    { id: 'history', label: 'Detection History', icon: History },
    { id: 'model-info', label: 'Model Architecture', icon: Cpu },
    { id: 'performance', label: 'Model Performance', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-navy-900 border-r border-navy-800 flex flex-col justify-between select-none">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-navy-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/30">
              <Radio className="w-5 h-5 text-navy-950 font-bold" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                AERO<span className="text-cyan-400 font-extrabold">SENTRY</span>
              </h1>
              <p className="text-xs text-slate-400 font-mono tracking-wider">YOLOv8 DRONE CV</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Control Center
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/15 to-blue-600/10 text-cyan-400 border border-cyan-500/30 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-navy-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Backend & Model Status Footer */}
      <div className="p-4 border-t border-navy-800 bg-navy-950/40">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-slate-400" />
            Backend Link
          </span>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
            backendStatus?.connected
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${backendStatus?.connected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            {backendStatus?.connected ? 'Connected' : 'Demo / Standby'}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-navy-900 border border-navy-800 text-xs space-y-1">
          <div className="flex justify-between text-slate-400">
            <span>Model:</span>
            <span className="font-mono text-cyan-400">YOLOv8s</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Weights:</span>
            <span className="font-mono text-slate-300">best.pt (Colab)</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Class:</span>
            <span className="font-mono text-emerald-400">drone (1)</span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
          <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
          <span>NJIT Roboflow Dataset</span>
        </div>
      </div>
    </aside>
  );
}

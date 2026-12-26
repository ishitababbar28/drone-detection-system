import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ImageDetection from './components/ImageDetection';
import VideoDetection from './components/VideoDetection';
import DetectionHistory from './components/DetectionHistory';
import ModelInfo from './components/ModelInfo';
import ModelPerformance from './components/ModelPerformance';
import { checkBackendHealth } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [backendStatus, setBackendStatus] = useState({ connected: false });
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('drone_detection_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [stats, setStats] = useState({
    totalDetections: 0,
    totalDronesFound: 0,
    imagesProcessed: 0,
    videosProcessed: 0,
  });

  // Calculate live statistics from history
  useEffect(() => {
    const imagesCount = history.filter((h) => h.type === 'image').length;
    const videosCount = history.filter((h) => h.type === 'video').length;
    const totalDrones = history.reduce((acc, h) => acc + (h.dronesCount || 0), 0);

    setStats({
      totalDetections: history.length,
      totalDronesFound: totalDrones,
      imagesProcessed: imagesCount,
      videosProcessed: videosCount,
    });

    try {
      localStorage.setItem('drone_detection_history', JSON.stringify(history));
    } catch (e) {
      console.warn('Could not save history to localStorage:', e);
    }
  }, [history]);

  // Periodic health check with Flask backend
  useEffect(() => {
    let isMounted = true;
    const verifyHealth = async () => {
      const status = await checkBackendHealth();
      if (isMounted) {
        setBackendStatus(status);
      }
    };
    verifyHealth();
    const interval = setInterval(verifyHealth, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleDetectionComplete = (newEntry) => {
    const entry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...newEntry,
    };
    setHistory((prev) => [entry, ...prev]);
  };

  const handleClearHistory = () => {
    if (window.confirm('Clear all local detection history records?')) {
      setHistory([]);
      localStorage.removeItem('drone_detection_history');
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-navy-950 font-sans text-slate-100">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        backendStatus={backendStatus} 
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-navy-800 bg-navy-900/60 backdrop-blur-md px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400">
              Airspace Security System
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-xs font-mono font-semibold text-cyan-400">
              YOLOv8s &bull; NJIT Dataset
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-mono px-3 py-1 rounded-full bg-navy-950 border border-navy-800">
              <span className="text-slate-400">Threshold:</span>
              <span className="text-amber-400 font-bold">0.25</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">Size:</span>
              <span className="text-cyan-400 font-bold">640&times;640</span>
            </div>

            <div className="text-xs font-mono text-slate-400">
              {backendStatus.connected ? (
                <span className="text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  Flask Backend Live
                </span>
              ) : (
                <span className="text-slate-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  Demo Mode (Colab Training)
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Main View */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && (
              <Dashboard 
                stats={stats} 
                history={history} 
                setActiveTab={setActiveTab} 
                backendStatus={backendStatus} 
              />
            )}
            {activeTab === 'image' && (
              <ImageDetection 
                onDetectionComplete={handleDetectionComplete} 
                backendStatus={backendStatus} 
              />
            )}
            {activeTab === 'video' && (
              <VideoDetection 
                onDetectionComplete={handleDetectionComplete} 
                backendStatus={backendStatus} 
              />
            )}
            {activeTab === 'history' && (
              <DetectionHistory 
                history={history} 
                onClearHistory={handleClearHistory} 
              />
            )}
            {activeTab === 'model-info' && <ModelInfo />}
            {activeTab === 'performance' && <ModelPerformance />}
          </div>
        </main>
      </div>
    </div>
  );
}

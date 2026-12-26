import React from 'react';
import { 
  History, 
  Layers, 
  Film, 
  Trash2, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

export default function DetectionHistory({ history, onClearHistory }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-navy-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            Detection Session History
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Audit log of all image and video drone inference sessions with timestamp and detected target counts.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-navy-800 hover:border-rose-900/60 text-xs font-semibold transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-navy-900 border border-navy-800 rounded-2xl p-12 text-center text-slate-500 space-y-3">
          <History className="w-12 h-12 mx-auto text-slate-700" />
          <h3 className="text-base font-semibold text-slate-300">No detection logs found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Run image or video detections from the control panel to generate history records.
          </p>
        </div>
      ) : (
        <div className="bg-navy-900 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-navy-950/70 text-slate-400 uppercase tracking-wider font-mono border-b border-navy-800">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Type</th>
                  <th className="py-3.5 px-4 font-semibold">File Name</th>
                  <th className="py-3.5 px-4 font-semibold">Drones Detected</th>
                  <th className="py-3.5 px-4 font-semibold">Date &amp; Time</th>
                  <th className="py-3.5 px-4 font-semibold">Status / Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800/60 text-slate-300">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-navy-850/50 transition-colors">
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-medium ${
                        item.type === 'video'
                          ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                          : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                      }`}>
                        {item.type === 'video' ? <Film className="w-3 h-3" /> : <Layers className="w-3 h-3" />}
                        {item.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-white max-w-xs truncate">
                      {item.filename}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        item.dronesCount > 0 
                          ? 'text-cyan-400 bg-cyan-500/10' 
                          : 'text-slate-400 bg-navy-950'
                      }`}>
                        {item.dronesCount} drone{item.dronesCount !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                        <Clock className="w-3 h-3 text-slate-500 ml-1.5" />
                        <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {item.dronesCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Target Localized
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 text-[11px]">
                          <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
                          Zero Targets
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

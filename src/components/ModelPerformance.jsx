import React, { useState } from 'react';
import { 
  BarChart3, 
  Clock, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  FileText,
  Upload
} from 'lucide-react';

export default function ModelPerformance() {
  // Honest reporting: initial state is null/placeholders until actual Colab run finishes
  const [metrics, setMetrics] = useState({
    precision: null,
    recall: null,
    f1Score: null,
    map50: null,
    map50_95: null,
  });

  const [inputVal, setInputVal] = useState({
    precision: '',
    recall: '',
    f1Score: '',
    map50: '',
    map50_95: '',
  });

  const [isEditing, setIsEditing] = useState(false);

  const metricCards = [
    {
      name: 'Precision (B)',
      key: 'precision',
      formula: 'TP / (TP + FP)',
      desc: 'Proportion of localized detections that are genuine drones rather than false positives (birds, aircraft, clouds).',
      value: metrics.precision,
    },
    {
      name: 'Recall (B)',
      key: 'recall',
      formula: 'TP / (TP + FN)',
      desc: 'Proportion of all real drones present in the sky that were successfully detected by the model.',
      value: metrics.recall,
    },
    {
      name: 'F1 Score',
      key: 'f1Score',
      formula: '2 * (P * R) / (P + R)',
      desc: 'Harmonic mean of Precision and Recall, measuring overall balanced detection efficacy.',
      value: metrics.f1Score,
    },
    {
      name: 'mAP@0.5',
      key: 'map50',
      formula: 'IoU Threshold = 0.50',
      desc: 'Mean Average Precision calculated at an Intersection over Union (IoU) match threshold of 50%.',
      value: metrics.map50,
    },
    {
      name: 'mAP@0.5:0.95',
      key: 'map50_95',
      formula: 'IoU Steps 0.50 to 0.95 (step 0.05)',
      desc: 'Primary COCO benchmark metric averaging mAP across 10 progressive IoU thresholds.',
      value: metrics.map50_95,
    },
  ];

  const handleSaveMetrics = (e) => {
    e.preventDefault();
    setMetrics({
      precision: inputVal.precision ? parseFloat(inputVal.precision) : null,
      recall: inputVal.recall ? parseFloat(inputVal.recall) : null,
      f1Score: inputVal.f1Score ? parseFloat(inputVal.f1Score) : null,
      map50: inputVal.map50 ? parseFloat(inputVal.map50) : null,
      map50_95: inputVal.map50_95 ? parseFloat(inputVal.map50_95) : null,
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-navy-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            Model Performance &amp; Evaluation Metrics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real evaluation metrics calculated via <code className="text-cyan-400 font-mono">best_model.val()</code> on validation/test splits.
          </p>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-cyan-400 border border-navy-800 text-xs font-semibold transition-all"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{isEditing ? 'Cancel Input' : 'Sync Colab Evaluation Results'}</span>
        </button>
      </div>

      {/* Honest Status Notice Banner */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
        <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-semibold text-amber-300">
            Awaiting Final Epochs from Google Colab (Strict No-Fabrication Policy)
          </div>
          <p className="text-slate-300 leading-relaxed">
            Per project specification, placeholders are maintained until your Google Colab training run finishes all 30 epochs and generates the validation summary in Cell 9. Once training concludes, you can paste the exact output or stream it automatically via the Flask backend.
          </p>
        </div>
      </div>

      {/* Colab Results Input Drawer (when user wishes to sync Colab cell results) */}
      {isEditing && (
        <form onSubmit={handleSaveMetrics} className="bg-navy-900 border border-cyan-500/40 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Enter Metrics from Colab Cell 9 / Cell 11</h3>
            <span className="text-[11px] font-mono text-slate-400">Values between 0.0000 and 1.0000</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Precision</label>
              <input
                type="number"
                step="0.0001"
                min="0"
                max="1"
                placeholder="e.g. 0.892"
                value={inputVal.precision}
                onChange={(e) => setInputVal({ ...inputVal, precision: e.target.value })}
                className="w-full bg-navy-950 border border-navy-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Recall</label>
              <input
                type="number"
                step="0.0001"
                min="0"
                max="1"
                placeholder="e.g. 0.865"
                value={inputVal.recall}
                onChange={(e) => setInputVal({ ...inputVal, recall: e.target.value })}
                className="w-full bg-navy-950 border border-navy-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">F1 Score</label>
              <input
                type="number"
                step="0.0001"
                min="0"
                max="1"
                placeholder="e.g. 0.878"
                value={inputVal.f1Score}
                onChange={(e) => setInputVal({ ...inputVal, f1Score: e.target.value })}
                className="w-full bg-navy-950 border border-navy-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">mAP@0.5</label>
              <input
                type="number"
                step="0.0001"
                min="0"
                max="1"
                placeholder="e.g. 0.912"
                value={inputVal.map50}
                onChange={(e) => setInputVal({ ...inputVal, map50: e.target.value })}
                className="w-full bg-navy-950 border border-navy-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">mAP@0.5:0.95</label>
              <input
                type="number"
                step="0.0001"
                min="0"
                max="1"
                placeholder="e.g. 0.684"
                value={inputVal.map50_95}
                onChange={(e) => setInputVal({ ...inputVal, map50_95: e.target.value })}
                className="w-full bg-navy-950 border border-navy-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs"
            >
              Update Metrics
            </button>
          </div>
        </form>
      )}

      {/* 5 Primary Evaluation Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {metricCards.map((item, idx) => (
          <div key={idx} className="bg-navy-900 border border-navy-800 rounded-xl p-4 flex flex-col justify-between hover:border-cyan-500/40 transition-colors">
            <div>
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">{item.name}</span>
                <HelpCircle className="w-3.5 h-3.5 text-slate-500" title={item.formula} />
              </div>
              <div className="text-2xl font-bold font-mono text-white mb-2">
                {item.value !== null ? (
                  <span className="text-cyan-400">{(item.value * 100).toFixed(1)}%</span>
                ) : (
                  <span className="text-slate-600 tracking-wider">--.-- %</span>
                )}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mb-2">
                {item.formula}
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug pt-2 border-t border-navy-800/80">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Evaluation Protocol Documentation */}
      <div className="bg-navy-900 border border-navy-800 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          Validation &amp; Test Protocol from Notebook
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-2">
            <div className="font-semibold text-cyan-400">Section 9 &amp; 10: Validation Evaluation</div>
            <p className="text-slate-400 leading-relaxed">
              Validation is performed automatically across epochs and finalized with:
              <br />
              <code className="text-slate-200 font-mono text-[11px] block mt-1 p-1.5 bg-navy-900 rounded">
                best_model.val(data=DATA_YAML, split='val', imgsz=640)
              </code>
              Generates Confusion Matrix, BoxPR curve, and BoxF1 curve under <code className="text-slate-300">/content/runs/val*</code>.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-2">
            <div className="font-semibold text-emerald-400">Section 11: Final Test Set Evaluation</div>
            <p className="text-slate-400 leading-relaxed">
              Evaluated once at the conclusion of training using strictly unseen test samples:
              <br />
              <code className="text-slate-200 font-mono text-[11px] block mt-1 p-1.5 bg-navy-900 rounded">
                test_metrics = get_metrics('test')
              </code>
              Provides unbiased generalization scores across camera angles, altitudes, and lighting conditions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

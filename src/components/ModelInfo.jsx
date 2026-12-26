import React from 'react';
import { 
  Cpu, 
  Database, 
  Layers, 
  Sliders, 
  FileCode, 
  ShieldCheck, 
  Terminal, 
  GitFork 
} from 'lucide-react';

export default function ModelInfo() {
  const specs = [
    {
      title: 'Neural Architecture',
      value: 'YOLOv8s (Small)',
      desc: 'Single-stage anchor-free CNN detector with C2f modules, Path Aggregation Network (PANet) neck, and decoupled head.',
      icon: Cpu,
      accent: 'cyan'
    },
    {
      title: 'Transfer Learning Base',
      value: 'COCO Pretrained (yolov8s.pt)',
      desc: 'Pretrained on 80 common object categories to initialize backbone feature extractors before fine-tuning.',
      icon: GitFork,
      accent: 'blue'
    },
    {
      title: 'Dataset Source',
      value: 'NJIT Drone Detection (Roboflow)',
      desc: 'Workspace `njit-6mjxn/drone-detection-fmgs5` version 1, licensed under CC BY 4.0.',
      icon: Database,
      accent: 'purple'
    },
    {
      title: 'Dataset Scale',
      value: '~9,510 Images',
      desc: 'Partitioned across train, valid, and test splits with annotated bounding boxes in normalized YOLO format.',
      icon: Layers,
      accent: 'emerald'
    },
    {
      title: 'Target Classes',
      value: '1 Class (drone)',
      desc: 'Focused single-class object detection identifying bounding box spatial coordinates [xc, yc, w, h].',
      icon: ShieldCheck,
      accent: 'cyan'
    },
    {
      title: 'Inference Configuration',
      value: '640 × 640 @ conf=0.25',
      desc: 'Standardized square resolution with letterboxing; detections below 0.25 confidence are pruned.',
      icon: Sliders,
      accent: 'amber'
    }
  ];

  const trainingCode = `# Ground truth training invocation from Drone_Detection_YOLOv8_NJIT.ipynb
from ultralytics import YOLO

model = YOLO("yolov8s.pt")  # Transfer learning from COCO weights

results = model.train(
    data=DATA_YAML,
    epochs=30,
    imgsz=640,
    batch=16,
    project="/content/runs",
    name="drone_yolov8s",
    seed=42,
    patience=10,
    plots=True
)

# Best weights checkpoint saved to /content/runs/drone_yolov8s/weights/best.pt`;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-navy-800">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-400" />
          Model Architecture &amp; Dataset Specifications
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Exact technical characteristics and training setup extracted from the project notebook.
        </p>
      </div>

      {/* 6 Key Architectural Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {specs.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="bg-navy-900 border border-navy-800 rounded-xl p-5 hover:border-cyan-500/40 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-navy-800 text-cyan-400">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">{item.title}</h3>
                  <div className="text-sm font-bold text-white font-mono">{item.value}</div>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Code Snippet: Ground truth from Colab */}
      <div className="bg-navy-900 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-5 py-3 bg-navy-950 border-b border-navy-800">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-semibold text-slate-200">
              Drone_Detection_YOLOv8_NJIT.ipynb &bull; Cell 7 (Model Training)
            </span>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            Training Config: 30 Epochs
          </span>
        </div>
        <div className="p-5 overflow-x-auto bg-[#0a0f1d]">
          <pre className="text-xs font-mono text-slate-300 leading-relaxed">
            <code>{trainingCode}</code>
          </pre>
        </div>
      </div>

      {/* Technical Difference Notice */}
      <div className="p-4 rounded-xl bg-navy-900 border border-navy-800 flex items-start gap-3">
        <Terminal className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1">
          <div className="font-semibold text-white">Object Detection vs. Binary Classification Notice</div>
          <p className="text-slate-400 leading-relaxed">
            This system performs regression and classification over spatial bounding boxes rather than assigning a single global label to an entire image. Bounding box coordinates allow security systems to localize drone coordinates inside dynamic airspace and calculate trajectories.
          </p>
        </div>
      </div>
    </div>
  );
}

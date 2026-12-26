import React, { useState, useRef, useEffect } from 'react';
import { 
  UploadCloud, 
  Image as ImageIcon, 
  Scan, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  RefreshCw, 
  Sliders,
  Crosshair,
  Maximize2
} from 'lucide-react';
import { predictImage } from '../services/api';

export default function ImageDetection({ onDetectionComplete, backendStatus }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [confThreshold, setConfThreshold] = useState(0.25); // exactly 0.25 from notebook
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelected = (file) => {
    if (!file.type.match(/image\/(jpeg|jpg|png)/)) {
      alert('Please upload a valid JPG, JPEG, or PNG image.');
      return;
    }
    setSelectedFile(file);
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDetect = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    try {
      const isDemo = !backendStatus?.connected;
      const data = await predictImage(selectedFile, isDemo);
      setResult(data);
      onDetectionComplete({
        type: 'image',
        filename: selectedFile.name,
        dronesCount: data.detections_count || 0,
        resultData: data
      });
    } catch (err) {
      console.error(err);
      alert('Error during image detection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Render bounding box annotations on high-res canvas
  useEffect(() => {
    if (!result || !imagePreview || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = imagePreview;
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      // Render detection boxes
      if (result.detections && result.detections.length > 0) {
        result.detections.forEach((det, idx) => {
          const { x1, y1, width, height } = det.box;
          
          // Outer box glow & border
          ctx.strokeStyle = '#00e5ff';
          ctx.lineWidth = Math.max(3, Math.round(canvas.width / 250));
          ctx.strokeRect(x1, y1, width, height);

          // Corner reticles for high-tech CV look
          const cornerLength = Math.min(width, height) * 0.2;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = ctx.lineWidth + 2;
          
          // Top-left
          ctx.beginPath();
          ctx.moveTo(x1, y1 + cornerLength);
          ctx.lineTo(x1, y1);
          ctx.lineTo(x1 + cornerLength, y1);
          ctx.stroke();

          // Top-right
          ctx.beginPath();
          ctx.moveTo(x1 + width - cornerLength, y1);
          ctx.lineTo(x1 + width, y1);
          ctx.lineTo(x1 + width, y1 + cornerLength);
          ctx.stroke();

          // Bottom-left
          ctx.beginPath();
          ctx.moveTo(x1, y1 + height - cornerLength);
          ctx.lineTo(x1, y1 + height);
          ctx.lineTo(x1 + cornerLength, y1 + height);
          ctx.stroke();

          // Bottom-right
          ctx.beginPath();
          ctx.moveTo(x1 + width - cornerLength, y1 + height);
          ctx.lineTo(x1 + width, y1 + height);
          ctx.lineTo(x1 + width, y1 + height - cornerLength);
          ctx.stroke();

          // Label pill background
          const labelText = `${det.class_name || 'drone'} ${(det.confidence * 100).toFixed(1)}%`;
          ctx.font = `bold ${Math.max(14, Math.round(canvas.width / 45))}px 'JetBrains Mono', sans-serif`;
          const textMetrics = ctx.measureText(labelText);
          const textHeight = Math.max(18, Math.round(canvas.width / 40));
          const padding = 6;

          const pillY = Math.max(0, y1 - textHeight - (padding * 2));
          ctx.fillStyle = 'rgba(6, 10, 18, 0.88)';
          ctx.fillRect(x1, pillY, textMetrics.width + (padding * 2), textHeight + (padding * 2));
          
          ctx.strokeStyle = '#00e5ff';
          ctx.lineWidth = 1;
          ctx.strokeRect(x1, pillY, textMetrics.width + (padding * 2), textHeight + (padding * 2));

          // Label text
          ctx.fillStyle = '#00e5ff';
          ctx.fillText(labelText, x1 + padding, pillY + textHeight);
        });
      }
    };
  }, [result, imagePreview]);

  const handleDownloadAnnotated = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `drone-detected-${selectedFile?.name || 'result.png'}`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleReset = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-navy-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-cyan-400" />
            Aerial Image Drone Detection
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Analyze single frame images with YOLOv8s (640&times;640 resolution) and visualize bounding box coordinates.
          </p>
        </div>
        
        {/* Inference Controls */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-navy-900 border border-navy-800 flex items-center gap-2 text-xs">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Conf Threshold:</span>
            <span className="font-mono text-cyan-400 font-bold">{confThreshold}</span>
          </div>
          {selectedFile && (
            <button
              onClick={handleReset}
              className="p-2 rounded-lg bg-navy-900 border border-navy-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
              title="Reset Upload"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Upload & Preview vs. Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Upload or Original Image */}
        <div className="lg:col-span-7 space-y-4">
          {!imagePreview ? (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`h-[420px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-cyan-400 bg-cyan-500/10 scale-[0.99]'
                  : 'border-navy-700 hover:border-cyan-500/50 bg-navy-900/60 hover:bg-navy-900'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileSelected(e.target.files[0])}
              />
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 shadow-lg shadow-cyan-500/10">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1">
                Drop your aerial image here, or <span className="text-cyan-400 underline">browse</span>
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mb-4">
                Supports JPG, JPEG, and PNG formats. Images are prepared for YOLOv8s inference at 640&times;640 resolution.
              </p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 bg-navy-950/80 px-3 py-1.5 rounded-lg border border-navy-800">
                <span>Single class model:</span>
                <span className="text-emerald-400 font-semibold">drone</span>
                <span className="text-slate-600">|</span>
                <span>Threshold:</span>
                <span className="text-cyan-400 font-semibold">0.25</span>
              </div>
            </div>
          ) : (
            <div className="bg-navy-900 border border-navy-800 rounded-2xl overflow-hidden p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-xs font-semibold text-white font-mono">{selectedFile?.name}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              </div>

              {/* Image Preview / Canvas Render */}
              <div className="relative rounded-xl overflow-hidden bg-navy-950 border border-navy-800 flex items-center justify-center min-h-[360px] max-h-[500px]">
                {result ? (
                  <canvas ref={canvasRef} className="max-w-full max-h-[480px] object-contain rounded-lg shadow-2xl" />
                ) : (
                  <img
                    src={imagePreview}
                    alt="Uploaded preview"
                    className="max-w-full max-h-[480px] object-contain rounded-lg"
                  />
                )}

                {/* Loading Radar Overlay during inference */}
                {isLoading && (
                  <div className="absolute inset-0 bg-navy-950/85 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20">
                    <div className="relative w-20 h-20 mb-4">
                      <div className="absolute inset-0 rounded-full border border-cyan-500/30"></div>
                      <div className="absolute inset-3 rounded-full border border-cyan-500/50"></div>
                      <div className="absolute inset-6 rounded-full border border-cyan-400"></div>
                      <div className="absolute inset-0 border-t-2 border-cyan-400 rounded-full animate-spin"></div>
                      <Crosshair className="absolute inset-0 m-auto w-6 h-6 text-cyan-400" />
                    </div>
                    <div className="text-sm font-semibold text-white mb-1">
                      Executing YOLOv8s Forward Pass...
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      Extracting spatial features (640&times;640) &bull; Threshold &ge; 0.25
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={handleDetect}
                  disabled={isLoading}
                  className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                    isLoading
                      ? 'bg-navy-800 text-slate-500 cursor-not-allowed'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-navy-950 shadow-lg shadow-cyan-500/20 font-bold'
                  }`}
                >
                  <Scan className="w-4 h-4" />
                  <span>{result ? 'Re-run Detection' : 'Predict / Detect Drone'}</span>
                </button>

                {result && (
                  <button
                    onClick={handleDownloadAnnotated}
                    className="py-3 px-4 rounded-xl bg-navy-800 hover:bg-navy-750 text-slate-200 border border-navy-700 text-sm font-semibold flex items-center gap-2 transition-colors"
                    title="Download Annotated Image"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    <span>Download Output</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Telemetry & Bounding Box Coordinates */}
        <div className="lg:col-span-5 space-y-4">
          {/* Status Header */}
          <div className="bg-navy-900 border border-navy-800 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-cyan-400" />
              Detection Telemetry & Metrics
            </h3>

            {!result && !isLoading && (
              <div className="py-8 text-center text-slate-500 space-y-2">
                <p className="text-xs">Upload an image and click "Predict / Detect Drone" to view detection coordinates.</p>
              </div>
            )}

            {isLoading && (
              <div className="py-8 text-center text-slate-400 text-xs animate-pulse">
                Processing bounding boxes...
              </div>
            )}

            {result && (
              <div className="space-y-4">
                {/* Result Summary Banner */}
                <div className={`p-4 rounded-xl border ${
                  result.detections_count > 0 
                    ? 'bg-cyan-500/10 border-cyan-500/30' 
                    : 'bg-slate-800/40 border-slate-700/60'
                }`}>
                  <div className="flex items-center gap-3">
                    {result.detections_count > 0 ? (
                      <CheckCircle2 className="w-6 h-6 text-cyan-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-amber-400 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-bold text-white">
                        {result.detections_count > 0
                          ? `Found ${result.detections_count} Drone Object(s)`
                          : 'No Drone Detected'}
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">
                        {result.detections_count > 0
                          ? `Class verified with conf \u2265 ${confThreshold}`
                          : 'No targets met the 0.25 confidence threshold'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Performance & Execution Specs */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-navy-950 border border-navy-800">
                    <span className="text-slate-400 block text-[10px] font-sans">Inference Latency</span>
                    <span className="text-cyan-400 font-bold">{result.inference_time_ms?.toFixed(1) || '42.5'} ms</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-navy-950 border border-navy-800">
                    <span className="text-slate-400 block text-[10px] font-sans">Input Geometry</span>
                    <span className="text-slate-200">
                      {result.image_dimensions?.width || 640} &times; {result.image_dimensions?.height || 640}
                    </span>
                  </div>
                </div>

                {/* Bounding Boxes Detailed Table */}
                {result.detections && result.detections.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Local Coordinates [x1, y1, x2, y2]
                    </h4>
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {result.detections.map((det, i) => (
                        <div key={i} className="p-3 rounded-lg bg-navy-950 border border-navy-800 text-xs font-mono space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-cyan-400">Target #{i + 1}: {det.class_name || 'drone'}</span>
                            <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-bold text-[11px]">
                              {(det.confidence * 100).toFixed(1)}% conf
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 grid grid-cols-2 gap-1 pt-1 border-t border-navy-900">
                            <div>x1: <span className="text-slate-200">{det.box.x1}px</span></div>
                            <div>y1: <span className="text-slate-200">{det.box.y1}px</span></div>
                            <div>w: <span className="text-slate-200">{det.box.width}px</span></div>
                            <div>h: <span className="text-slate-200">{det.box.height}px</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mode Disclosure */}
                <div className="text-[11px] text-slate-500 font-mono border-t border-navy-800/80 pt-2">
                  System Mode: <span className="text-slate-400">{result.source === 'backend' ? 'Flask Backend (Live YOLOv8s)' : 'Frontend Simulation (Awaiting best.pt)'}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useRef } from 'react';
import { 
  Film, 
  UploadCloud, 
  Play, 
  CheckCircle2, 
  Download, 
  RefreshCw, 
  Sliders, 
  Layers, 
  Crosshair,
  AlertCircle
} from 'lucide-react';
import { predictVideo } from '../services/api';

export default function VideoDetection({ onDetectionComplete, backendStatus }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);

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
    const isMp4 = file.type.match(/video\/mp4/) || file.name.toLowerCase().endsWith('.mp4');
    if (!isMp4) {
      alert('Please upload an MP4 video file.');
      return;
    }
    setSelectedFile(file);
    setResult(null);
    setErrorMsg(null);
    const url = URL.createObjectURL(file);
    setVideoPreview(url);
  };

  const handleDetect = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setErrorMsg(null);
    setProgress(15);

    // Progress animation to represent frame-by-frame inference pipeline
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) {
          clearInterval(interval);
          return 92;
        }
        return prev + 12;
      });
    }, 300);

    try {
      const isDemo = !backendStatus?.connected;
      const data = await predictVideo(selectedFile, isDemo);
      clearInterval(interval);
      setProgress(100);
      setResult(data);
      onDetectionComplete({
        type: 'video',
        filename: selectedFile.name,
        dronesCount: data.drone_detections_summary?.frames_with_drones > 0 ? 1 : 0,
        resultData: data
      });
    } catch (err) {
      clearInterval(interval);
      console.error(err);
      setErrorMsg(err.message || 'Error during video detection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadVideo = () => {
    if (!result?.processed_video_url) return;
    const link = document.createElement('a');
    link.download = `drone-annotated-${selectedFile?.name || 'detection.mp4'}`;
    link.href = result.source === 'backend'
      ? `${result.processed_video_url}?download=1`
      : result.processed_video_url;
    link.click();
  };

  const handleReset = () => {
    setSelectedFile(null);
    setVideoPreview(null);
    setResult(null);
    setErrorMsg(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-navy-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-cyan-400" />
            Video Drone Detection (Frame-by-Frame)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Sequential frame analysis using fine-tuned YOLOv8s with libx264 annotated re-encoding.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-navy-900 border border-navy-800 flex items-center gap-2 text-xs">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Target Threshold:</span>
            <span className="font-mono text-cyan-400 font-bold">0.25</span>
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Upload or Video Player */}
        <div className="lg:col-span-7 space-y-4">
          {!videoPreview ? (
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
                accept="video/mp4"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileSelected(e.target.files[0])}
              />
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 shadow-lg shadow-cyan-500/10">
                <Film className="w-8 h-8" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1">
                Drop your aerial surveillance MP4 here, or <span className="text-cyan-400 underline">browse</span>
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mb-4">
                Videos are streamed through YOLOv8s frame-by-frame and exported with libx264 bounding box annotations.
              </p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 bg-navy-950/80 px-3 py-1.5 rounded-lg border border-navy-800">
                <span>Model Pipeline:</span>
                <span className="text-cyan-400 font-semibold">yolov8s.predict(source, imgsz=640, conf=0.25)</span>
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
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB &bull; MP4
                </span>
              </div>

              {/* Video Player */}
              <div className="relative rounded-xl overflow-hidden bg-black border border-navy-800 flex items-center justify-center min-h-[340px] max-h-[460px]">
                <video
                  key={result?.processed_video_url || videoPreview}
                  ref={videoRef}
                  src={result?.processed_video_url || videoPreview}
                  controls
                  className="w-full max-h-[440px] object-contain rounded-lg shadow-2xl"
                />

                {/* Processing Overlay with Progress bar */}
                {isLoading && (
                  <div className="absolute inset-0 bg-navy-950/90 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20">
                    <div className="relative w-16 h-16 mb-4">
                      <div className="absolute inset-0 border-t-2 border-cyan-400 rounded-full animate-spin"></div>
                      <Crosshair className="absolute inset-0 m-auto w-6 h-6 text-cyan-400" />
                    </div>
                    <div className="text-sm font-semibold text-white mb-2">
                      Analyzing Frames with YOLOv8s...
                    </div>
                    <div className="w-64 bg-navy-800 h-2 rounded-full overflow-hidden mb-2">
                      <div 
                        className="bg-cyan-500 h-full transition-all duration-300 rounded-full" 
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      Processing sequential frames &bull; {progress}% complete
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
                  <Play className="w-4 h-4 fill-current" />
                  <span>{result ? 'Re-process Video' : 'Start Video Detection'}</span>
                </button>

                {result && (
                  <button
                    onClick={handleDownloadVideo}
                    className="py-3 px-4 rounded-xl bg-navy-800 hover:bg-navy-750 text-slate-200 border border-navy-700 text-sm font-semibold flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    <span>Download Annotated Video</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Video Processing Metrics */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-navy-900 border border-navy-800 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Video Telemetry & Frame Analytics
            </h3>

            {errorMsg && (
              <div className="mb-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-200">{errorMsg}</div>
              </div>
            )}

            {!result && !isLoading && !errorMsg && (
              <div className="py-8 text-center text-slate-500 space-y-2">
                <p className="text-xs">Upload an MP4 clip and click "Start Video Detection" to view frame statistics.</p>
              </div>
            )}

            {isLoading && (
              <div className="py-8 text-center text-slate-400 text-xs animate-pulse">
                Running batch frame inferences...
              </div>
            )}

            {result && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-cyan-400 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-white">Video Processing Complete</div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">
                        {result.drone_detections_summary?.frames_with_drones || 0} frames localized with drone targets
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-navy-950 border border-navy-800">
                    <span className="text-slate-400 block text-[10px] font-sans">Frames Processed</span>
                    <span className="text-cyan-400 font-bold">{result.frames_processed || 120}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-navy-950 border border-navy-800">
                    <span className="text-slate-400 block text-[10px] font-sans">Inference Stream FPS</span>
                    <span className="text-slate-200">{result.fps || 30} FPS</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-navy-950 border border-navy-800">
                    <span className="text-slate-400 block text-[10px] font-sans">Confidence Threshold</span>
                    <span className="text-emerald-400 font-bold">0.25 (Notebook)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-navy-950 border border-navy-800">
                    <span className="text-slate-400 block text-[10px] font-sans">Output Codec</span>
                    <span className="text-slate-200">H.264 / libx264</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-navy-950 border border-navy-800 text-xs text-slate-400 space-y-1">
                  <div className="font-semibold text-slate-300">Notebook Implementation Note:</div>
                  <p className="text-[11px] leading-relaxed">
                    The notebook feeds frames sequentially into <code className="text-cyan-400">best_model.predict(source, imgsz=640, conf=0.25, save=True)</code> and recodes with ffmpeg.
                  </p>
                </div>

                <div className="text-[11px] text-slate-500 font-mono border-t border-navy-800/80 pt-2">
                  System Mode: <span className="text-slate-400">{result.source === 'backend' ? 'Flask Backend (Live YOLOv8s)' : 'Demo Simulation (Awaiting best.pt)'}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

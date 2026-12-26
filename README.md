# Drone Detection System (YOLOv8s) - Frontend & Backend Architecture

This project is a deep learning-based object detection frontend and integration suite built for aerial drone localization using **YOLOv8s** fine-tuned on the **NJIT Drone Detection Dataset** from Roboflow Universe.

---

## 1. Project Directory Structure

```
drone-detection-frontend/
├── backend/                               # Flask backend integration blueprint
│   ├── app.py                            # Flask REST API endpoints matching notebook params
│   ├── requirements.txt                  # Python dependencies (Flask, Ultralytics, OpenCV)
│   └── weights/                          # Place your trained best.pt here once training finishes
│       └── README.md
├── public/                               # Static assets and icons
├── src/
│   ├── assets/                           # Branding and graphic assets
│   ├── components/
│   │   ├── Dashboard.jsx                 # Main Dashboard overview, real activity feed & cards
│   │   ├── DetectionHistory.jsx          # Session audit table for image & video runs
│   │   ├── ImageDetection.jsx            # Drag-and-drop image upload, canvas bounding boxes
│   │   ├── ModelInfo.jsx                 # Architectural specs & training code from notebook
│   │   ├── ModelPerformance.jsx          # Precision, Recall, F1, mAP@0.5, mAP@0.5:0.95 cards
│   │   └── Sidebar.jsx                   # Modern dark navy CV navigation & backend link badge
│   ├── services/
│   │   └── api.js                        # Modular service layer (health, predictImage, predictVideo)
│   ├── App.jsx                           # Primary application shell & tab routing
│   ├── index.css                         # Custom dark navy theme, telemetry scrolls & radar animations
│   └── main.jsx                          # React 18 DOM mount
├── index.html                            # Application HTML with Inter and JetBrains Mono fonts
├── package.json                          # Vite, React 18, Tailwind CSS, Lucide icons
├── postcss.config.js
├── tailwind.config.js                    # Custom navy/charcoal palette & cyan accents
└── vite.config.js                        # Dev server configuration with /api proxy to Flask (:5000)
```

---

## 2. Completed Features

### Main Dashboard
- **Header Overview**: High-tech computer vision aesthetic with live telemetry badge.
- **Model Status Indicator**: Dynamically polls backend status (connected vs demo standby mode).
- **Metric Cards**: Total detections logged, real drone targets localized, images processed, and videos processed.
- **Activity Feed**: Real-time session history showing files analyzed and target counts.
- **Notebook Ground-Truth Reference**: Architecture hyperparameters (YOLOv8s, COCO weights, 640x640, 0.25 confidence, 30 epochs).

### Image Detection
- **Drag-and-Drop & File Browser**: Supports JPG, JPEG, and PNG.
- **Dual Visualizer**: Toggle between original source image and high-resolution HTML5 canvas rendering bounding boxes.
- **Object Detection Reticles**: Cyberpunk / military-grade corner-accented bounding boxes labeled with class (`drone`) and confidence percentage.
- **Detailed Bounding Box Telemetry**: Exact pixel coordinates (`x1`, `y1`, `width`, `height`, confidence).
- **Download Output**: Instant client-side download of the annotated image.
- **Zero-Target Handling**: Clean message when no drones meet the 0.25 confidence threshold.

### Video Detection
- **MP4 Upload & HTML5 Preview**: Real-time video player with custom controls.
- **Sequential Processing Telemetry**: Animated progress indicator simulating frame-by-frame inference.
- **Frame Summary**: Displays total frames processed, FPS, and frames with localized drone targets.
- **Download Annotated Video**: One-click export for annotated video clips.

### Detection History
- **Audit Table**: Persistent local storage log of all image and video detections.
- **Metadata Logged**: File name, inference type (Image / Video), detection timestamp, drone count, and status badge.
- **History Management**: Option to clear session history.

### Model Architecture
- **Pillars**: Explains YOLOv8s architecture, C2f modules, PANet neck, anchor-free decoupled head, COCO transfer learning, and the NJIT dataset (~9,510 images).
- **Notebook Code Display**: Formatted Colab training invocation snippet.
- **Object Detection vs. Classification Clarification**: Highlights why bounding box regression is essential for airspace defense.

### Model Performance
- **Evaluation Metrics Grid**: Dedicated cards for **Precision (B)**, **Recall (B)**, **F1 Score**, **mAP@0.5**, and **mAP@0.5:0.95**.
- **No-Fabrication Guarantee**: Displays placeholder indicators until your actual Google Colab training finishes.
- **Sync Colab Results**: Allows manual entry of final metrics directly from notebook Cell 9 / Cell 11 or automatic sync via backend.

---

## 3. How to Run the Frontend Locally

### Prerequisites
- Node.js (v18+)

### Step 1: Open Terminal in the Frontend Directory
```bash
cd "C:\Users\ISHITA BABBAR\.gemini\antigravity\scratch\drone-detection-frontend"
```

### Step 2: Start the Vite Development Server
```cmd
npm run dev
```

The application will launch at:
```
http://localhost:3000
```

---

## 4. Planned Flask Backend Integration

A production-ready blueprint has already been generated in `backend/app.py`.

### Endpoints Implemented:
1. `GET /api/health`: Returns model status, loaded weights file, confidence threshold (0.25), and image size (640).
2. `POST /api/predict/image`: Accepts `multipart/form-data` with an image file, runs `model.predict(source, imgsz=640, conf=0.25)`, and returns JSON containing bounding box coordinates and confidence scores.
3. `POST /api/predict/video`: Accepts an MP4 file, processes frames sequentially with `save=True`, and exports the annotated video.

### Once your Colab training finishes:
1. Download `best.pt` from your Colab runtime (`/content/runs/drone_yolov8s/weights/best.pt`).
2. Move `best.pt` into `drone-detection-frontend/backend/best.pt`.
3. In a separate terminal, run:
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```
4. The frontend will automatically detect the Flask backend on `http://127.0.0.1:5000` via the Vite proxy and switch from Demo Mode to **Connected (Live YOLOv8s)**.

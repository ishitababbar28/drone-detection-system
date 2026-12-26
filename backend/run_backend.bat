@echo off
title Drone Detection Flask Backend
echo ==============================================
echo   YOLOv8 Drone Detection Flask Server
echo   Model: best.pt (YOLOv8s, NJIT Dataset)
echo ==============================================
cd /d "%~dp0"
python app.py
pause

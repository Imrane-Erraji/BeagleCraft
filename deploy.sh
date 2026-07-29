#!/bin/bash

set -e

APP_DIR="/home/imraneerraji/Documents/BeagleCraft(Coding)/Backend"
APP_NAME="app"

echo "==============================="
echo " Updating $APP_NAME..."
echo "==============================="

cd "$APP_DIR"

echo "[1/5] Stopping application..."
pm2 stop "$APP_NAME"

echo "[2/5] Pulling latest changes..."
git pull origin main

echo "[3/5] Installing dependencies..."
npm install 

echo "[4/5] Starting application..."
pm2 start Backend/server.js --name app

echo "[5/5] Saving PM2..."
pm2 save

echo ""
echo "✅ Deployment completed successfully!"
pm2 status
#!/usr/bin/env bash
# exit on error
set -o errexit

echo "Installing Python dependencies..."
pip install -r requirements.txt

echo "Building React Frontend..."
cd ui
npm install
npm run build
echo "Build complete!"

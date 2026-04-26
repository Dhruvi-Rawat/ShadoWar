#!/bin/bash

echo "==================================================="
echo "   SHADOWAR: ADVANCED DETECTION ENGINE"
echo "==================================================="
echo

# Check for Python 3
if ! command -v python3 &> /dev/null
then
    echo "[ERROR] Python 3 is not installed."
    echo "Please install Python from python.org or using 'brew install python'"
    exit 1
fi

echo "[*] Python detected."
echo "[*] Ensuring pip is up to date and installing dependencies..."
python3 -m pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to install dependencies."
    exit 1
fi

echo
echo "[*] Dependencies verified."
echo "[*] Checking for Engine Data (engine_data.bin)..."

if [ ! -f "engine_data.bin" ]; then
    echo "[CRITICAL ERROR] engine_data.bin not found!"
    echo "The Logic Engine is missing. Please ensure engine_data.bin is in this directory."
    exit 1
fi

echo "[*] Detection Engine and Logic detected."
echo "[*] Starting Shadowar Detection Server..."
echo
echo "---------------------------------------------------"
echo "SERVING ON: http://localhost:5000"
echo "PRESS CTRL+C TO SHUT DOWN THE ENGINE"
echo "---------------------------------------------------"
python3 app.py

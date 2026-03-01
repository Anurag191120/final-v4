#!/bin/bash

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║   🎮 ANURAG GAMING ZONE — MULTIPLAYER    ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &>/dev/null; then
    echo "❌ Node.js not found!"
    echo ""
    echo "Please install Node.js from: https://nodejs.org"
    echo "  (Download the LTS version)"
    echo ""
    read -p "Press Enter to exit..."
    exit 1
fi

NODE_VER=$(node -v)
echo "✅ Node.js found: $NODE_VER"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo ""
    echo "📦 Installing dependencies (first time only)..."
    npm install
    echo "✅ Dependencies installed!"
fi

echo ""
echo "🚀 Starting servers..."
echo ""
echo "  📂 Game files: http://localhost:8000"
echo "  🌐 Multiplayer: ws://localhost:8080"
echo ""

# Get local IP for LAN
if [[ "$OSTYPE" == "darwin"* ]]; then
    LOCAL_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)
else
    LOCAL_IP=$(hostname -I 2>/dev/null | awk '{print $1}')
fi

if [ -n "$LOCAL_IP" ]; then
    echo "  🌍 LAN Access: http://$LOCAL_IP:8000"
    echo "  📡 LAN WS:     ws://$LOCAL_IP:8080"
    echo ""
    echo "  👆 Share the LAN address with your friend on the same WiFi!"
fi

echo ""
echo "  Opening browser..."
sleep 1

# Open browser
if command -v xdg-open &>/dev/null; then
    xdg-open "http://localhost:8000" &>/dev/null &
elif command -v open &>/dev/null; then
    open "http://localhost:8000"
fi

echo "╔══════════════════════════════════════════╗"
echo "║  Press Ctrl+C to stop the server         ║"
echo "╚══════════════════════════════════════════╝"
echo ""

node server.js

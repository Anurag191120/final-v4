# 🌐 ANURAG GAMING ZONE — Multiplayer Guide

## ✅ What's New in v2.0

### 🎮 Multiplayer Features
- **Real-time 2-player multiplayer** over WebSockets
- **Room system** — Create or join with a 4-letter code
- **Live opponent preview** — Mini PiP window (like Google Meet) showing opponent's game in real-time
- **Live scoreboard** — Floating VS scoreboard during gameplay
- **Match results** — Winner announcement with confetti 🎉
- **In-game chat** — Text chat + emoji reactions during game
- **Floating emojis** — Reactions fly up on screen during gameplay
- **Ping display** — See your connection latency

### 🔧 Bug Fixes
- ✅ **Play button aligned** on all game cards (Bubble Pop Kids now matches others)

---

## 🚀 How to Start Multiplayer

### Step 1: Install Node.js
Download from **https://nodejs.org** (LTS version)

### Step 2: Run the Server
- **Mac/Linux**: Double-click `START_MULTIPLAYER.sh` (or run `bash START_MULTIPLAYER.sh`)
- **Windows**: Double-click `START_MULTIPLAYER.bat`

The server will:
- Auto-install dependencies on first run
- Start the game website on `http://localhost:8000`  
- Start the WebSocket server on `ws://localhost:8080`
- Open your browser automatically

### Step 3: Play!
Go to `http://localhost:8000` in your browser.

---

## 🎯 How Multiplayer Works

### Same Computer (Testing)
Open two browser tabs to `http://localhost:8000`

### LAN Multiplayer (Recommended)
Both players must be on the **same WiFi network**.

1. **Your PC**: Run `START_MULTIPLAYER.sh` / `.bat`
2. **Find your IP**: The server shows it (e.g., `192.168.1.10`)
3. **Friend's PC**: Open `http://192.168.1.10:8000`
4. Both players click **🌐 Multiplayer** in the top nav

### Internet Multiplayer
For internet play, you need to deploy the server online (Render, Railway, Heroku, etc.) or use a tool like **ngrok** to expose your local server.

---

## 📖 Step-by-Step Game Flow

### Player 1 (Host):
1. Click **🌐 Multiplayer** button in top nav
2. Enter your name
3. Click **"Create Game Room"**
4. Share the **4-letter room code** with your friend
5. Wait for friend to join
6. Select a game
7. Click **"⚡ Ready to Play"**
8. When both are ready → game launches automatically!

### Player 2 (Guest):
1. Click **🌐 Multiplayer** button
2. Enter your name
3. Click **"Join Room"** tab
4. Enter the **4-letter code** from Player 1
5. Click **"Join Room"**
6. Wait for host to select game
7. Click **"⚡ Ready to Play"**
8. Game launches!

---

## 🖥️ In-Game Features

### Mini PiP Preview
- A small window (top-right) shows your **opponent's game in real-time**
- Shows their live score at the top
- Shows ping/latency at the bottom
- **Draggable** — click and drag the header to move it anywhere
- Updates every ~280ms (real-time video-like experience)

### Live Scoreboard
- Floating VS scoreboard at the **bottom of screen**
- Shows both players' scores updating live
- Color-coded lead bar shows who's winning

### Chat & Reactions
- Open the **Multiplayer panel** to see the chat box
- Send messages or tap emoji buttons (👍 🔥 🎮 😂 etc.)
- Emoji reactions **float up on screen** during gameplay

### Ping Badge
- Bottom-right corner shows your connection latency
- 🟢 < 80ms = Excellent
- 🟡 < 200ms = Good  
- 🔴 > 200ms = Poor

---

## 🏆 Game Modes

All 4 games support multiplayer — players play **simultaneously**:

| Game | Multiplayer Style |
|------|-------------------|
| 🎈 Bubble Pop | Race: pop the most bubbles in 60s |
| 🏎️ Pixel Racer | Score race: who gets further/more coins |
| 🥷 Ninja Runner | Score race: who collects more coins |
| 🎯 Pinball Master | Score race: highest score wins |

### After Both Players Finish:
- **Match Results** modal shows up with winner announcement
- 🏆 Winner gets confetti animation!
- 🤝 Tie → Draw screen
- Options: **Play Again** or **Close**

---

## 🔧 Troubleshooting

**"Cannot reach server" in multiplayer panel**
→ Make sure `START_MULTIPLAYER.sh` / `.bat` is running
→ Check that port 8080 is not blocked by firewall

**Friend can't connect**
→ Make sure they're on the same WiFi
→ Use your LAN IP address (shown in server startup), not `localhost`
→ Check Windows Firewall: allow Node.js through

**Latency/lag**
→ Use wired ethernet if possible
→ Close other bandwidth-heavy apps

**Game starts but no opponent preview**
→ Both players need to click Start in their game
→ The canvas preview only sends when game is running

---

## 📁 File Structure

```
📁 ANURAG GAMING ZONE/
├── index.html          ← Main game page (updated)
├── app.js              ← Game logic (updated with MP hooks)
├── multiplayer.js      ← Multiplayer client module (NEW)
├── server.js           ← WebSocket + static file server (NEW)
├── package.json        ← Node.js dependencies (NEW)
├── manifest.json       ← PWA manifest
├── service-worker.js   ← Offline support
├── START_MULTIPLAYER.sh   ← Mac/Linux launcher (NEW)
├── START_MULTIPLAYER.bat  ← Windows launcher (NEW)
└── MULTIPLAYER_GUIDE.md   ← This file
```

---

**ANURAG GAMING ZONE v2.0** — 4 Games + Real Multiplayer! 🎮🌐

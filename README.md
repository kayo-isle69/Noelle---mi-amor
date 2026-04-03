# NOELLE — v0.1.0
> Your local AI. No cloud. No leaks.

---

## What is Noelle?

Noelle is an offline-first PWA chat interface that connects to a locally running Ollama instance on your device (Android/Termux). It currently works with **qwen2.5-coder** and is designed to be installable as a standalone app via PWABuilder or Bubblewrap.

---

## File Structure

```
noelle/
├── index.html        ← Landing page (status check + launch)
├── app.html          ← Main chat interface
├── manifest.json     ← PWA manifest
├── sw.js             ← Service worker (offline caching)
├── icons/
│   ├── icon-192.png
│   └── icon-512.png
└── README.md
```

---

## Requirements

- **Android phone** with Termux installed
- **Ollama** installed in Termux
- **qwen2.5-coder** model pulled
- A browser that supports PWAs (Chrome for Android recommended)

---

## Setup: Termux Side

### 1. Install Ollama in Termux

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### 2. Pull the model

```bash
ollama pull qwen2.5-coder
```

### 3. Start the server

```bash
ollama serve
```

Ollama will listen on `http://localhost:11434`.

---

## Setup: Auto-Start with Termux:Boot

So Ollama starts automatically when your phone boots:

1. Install **Termux:Boot** from F-Droid
2. Run it once to grant boot permissions
3. Create the boot script:

```bash
mkdir -p ~/.termux/boot
nano ~/.termux/boot/start-ollama.sh
```

Paste this:

```bash
#!/data/data/com.termux/files/usr/bin/bash
# Keep phone awake
termux-wake-lock

# Start Ollama server in background
ollama serve &
```

Make it executable:

```bash
chmod +x ~/.termux/boot/start-ollama.sh
```

Now Ollama auto-starts on every reboot. Noelle will detect it automatically.

---

## Serving the PWA

### Option A — Python HTTP server (quickest)

```bash
cd /path/to/noelle
python3 -m http.server 8080
```

Then open `http://localhost:8080` in Chrome.

### Option B — Host on GitHub Pages

Push the `noelle/` folder to a GitHub repo, enable GitHub Pages, then open the URL in Chrome. 

> ⚠️ When served over HTTPS (GitHub Pages), Chrome will block requests to `http://localhost:11434` due to mixed-content policy. Use **Option A** for local use.

---

## Installing as a PWA

1. Open Chrome on Android
2. Navigate to `http://localhost:8080`
3. Tap the 3-dot menu → **Add to Home Screen**
4. Tap **Install**

Noelle will appear as a standalone app on your home screen.

---

## Converting to APK

### Via PWABuilder (web-based, easier)

1. Go to [pwabuilder.com](https://pwabuilder.com)
2. Enter your app URL (must be HTTPS for this method)
3. Choose **Android → Generate Package**
4. Download the `.apk` or `.aab`

### Via Bubblewrap (CLI, more control)

Requirements: Node.js, Java JDK, Android SDK

```bash
npm install -g @bubblewrap/cli

bubblewrap init --manifest https://your-url/manifest.json
bubblewrap build
```

Output will be `app-release-signed.apk`.

> For local-only use (localhost server), use the APK approach with a localhost URL — Bubblewrap supports this with `--skipPwaValidation`.

---

## Features — v0.1.0

- [x] Landing page with live Ollama connection status
- [x] Chat interface with streaming responses
- [x] Markdown + code block rendering
- [x] Voice input (Web Speech API)
- [x] Light / Dark mode with glitch aesthetic
- [x] Offline-first service worker
- [x] PWA manifest with shortcuts
- [x] Clear chat with confirmation
- [x] Auto-resize textarea
- [x] CRT scanline + grid aesthetic

---

## Roadmap

### v0.2 — Model Selection
- Fetch all locally available Ollama models
- Model picker in the chat header
- Per-model system prompts

### v0.3 — Chat History
- IndexedDB persistence
- Multiple named sessions
- Search across history

### v0.4 — Skills Page (foundation)
- Skill definition schema
- Skill browser UI
- Manual skill trigger from chat

### v1.0 — Full Skills + Tools
- AI-driven skill invocation (n8n, file gen, image gen)
- PowerPoint / Word / Excel creation
- Tools page with enable/disable toggles
- Mudarabah-style session isolation (future)

---

## Notes on CORS

When Ollama runs in Termux and you access it from the same device (localhost), there are **no CORS issues**. If you later want to access Noelle from another device on the same WiFi:

```bash
# Set Ollama to listen on all interfaces
OLLAMA_HOST=0.0.0.0 ollama serve
```

Then update `OLLAMA_URL` in `index.html` and `app.html` to use your phone's local IP (e.g., `http://192.168.1.x:11434`).

---

## Built by

**Komino Dev Studio** — kayo-isle69  
*Build instead of scroll.*

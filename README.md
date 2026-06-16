# ContextLens

A lightweight AI overlay assistant that explains user-selected content from ANY software using a single LLM API.

## Features

- **Text Selection Capture** (Ctrl+Shift+E) - Capture selected text from any application
- **Screenshot Explain** (Ctrl+Shift+S) - Capture a screen region and explain it with OCR
- **Clipboard Explain** (Ctrl+Shift+V) - Explain current clipboard content
- **Streaming Responses** - Real-time LLM response streaming
- **Markdown Rendering** - Beautiful formatted responses
- **Voice Readout** - Optional text-to-speech
- **Auto Intent Detection** - Automatically detects intent (define, debug, summarize, etc.)
- **Dark/Light Mode** - System theme support
- **Persistent Settings** - Remembers your configuration

## Prerequisites

### Windows
- [Rust](https://rustup.rs/) - Install via rustup (run: `rustup default stable`)
- Node.js 18+
- npm

### Verify Rust Installation
```powershell
rustc --version
cargo --version
```

## Setup

1. **Install Node Dependencies**
```bash
npm install
```

2. **Generate Icons** (Required for Tauri build)
```bash
# Generate placeholder icons using Node.js
node scripts/generate-icons.js
```

3. **Configure API Key**
   - Get an API key from [OpenRouter](https://openrouter.ai/)
   - Launch the app and go to Settings
   - Enter your API key

## Development

### Run Frontend Only
```bash
npm run dev
```

### Run with Tauri (Full App)
```bash
npm run tauri dev
```

This will:
- Start the frontend dev server
- Compile and run the Tauri backend
- Launch the desktop application

## Build

### Build for Production
```bash
npm run tauri build
```

This will:
- Build the frontend (Vite + TypeScript)
- Compile the Rust backend
- Package the application as an .exe installer

The built executable will be located at:
```
src-tauri/target/release/bundle/nsis/ContextLens_1.0.0_x64-setup.exe
```

Or the standalone executable at:
```
src-tauri/target/release/contextlens.exe
```

## Project Structure

```
contextlens/
├── src/                    # React frontend
│   ├── components/         # UI components (Overlay, Settings)
│   ├── hooks/              # Custom hooks (useLlm, useHotkeys)
│   ├── stores/             # Zustand state management
│   ├── services/           # API and OCR services
│   ├── lib/                # Utilities
│   └── types/              # TypeScript types
├── src-tauri/              # Tauri/Rust backend
│   ├── src/
│   │   ├── lib.rs         # Main Tauri app logic
│   │   ├── clipboard.rs   # Clipboard operations
│   │   ├── screenshot.rs # Screenshot capture
│   │   └── window.rs      # Window detection
│   └── Cargo.toml         # Rust dependencies
├── package.json            # Node dependencies
└── SPEC.md                 # Application specification
```

## Usage

1. **Capture Selected Text**
   - Select text in any application
   - Press `Ctrl+Shift+E`
   - View the explanation in the overlay

2. **Capture Screenshot**
   - Press `Ctrl+Shift+S`
   - Drag to select a region
   - OCR extracts text and sends to LLM

3. **Explain Clipboard**
   - Copy text to clipboard
   - Press `Ctrl+Shift+V`
   - Get instant explanation

4. **Custom Instructions**
   - Type additional context in the input field
   - Example: "Explain this in simple terms"

## Preset Modes

- **Auto** - Automatically detects intent
- **Explain** - Explain what the content is
- **Define** - Define terms/words
- **Summarize** - Summarize long text
- **Debug** - Help debug errors/stack traces
- **Simplify** - Simplify complex content

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+Shift+E | Capture selection |
| Ctrl+Shift+S | Capture screenshot |
| Ctrl+Shift+V | Explain clipboard |
| Ctrl+Enter | Submit to LLM |
| Ctrl+C | Copy response |
| ESC | Close overlay |

## Privacy

- No continuous screen monitoring
- No automatic data uploads
- Explicit user action required for all operations
- API key stored locally in browser storage
- Screenshots are processed in-memory only

## Troubleshooting

### "Failed to capture selection"
- Make sure text is actually selected in the target application
- Some applications may require using Ctrl+C manually

### "API key not configured"
- Open Settings and enter your OpenRouter API key

### "OCR failed"
- Ensure the screenshot contains readable text
- Try a different region with clearer text

## License

MIT License
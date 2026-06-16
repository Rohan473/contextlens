# ContextLens - AI Overlay Assistant Specification

## 1. Project Overview

**Project Name:** ContextLens
**Type:** Desktop Application (Tauri v2 + React)
**Core Feature:** Lightweight AI overlay assistant that explains user-selected content from ANY software using a single LLM API
**Target Users:** Developers, IT professionals, and knowledge workers who need quick explanations of content they're viewing

## 2. UI/UX Specification

### 2.1 Window Architecture

- **Overlay Window:** Frameless, always-on-top, appears near cursor position
  - Draggable, resizable
  - Does not steal focus aggressively
  - Closes on ESC key
  - Borderless with subtle shadow

- **Settings Window:** Standard window with close/minimize/maximize
  - Accessible via system tray or hotkey

- **Screenshot Overlay:** Fullscreen dimmed overlay for region selection
  - Lightweight selection mechanism

### 2.2 Visual Design

**Color Palette:**
- Primary Background: `#1a1b26` (dark navy)
- Secondary Background: `#24283b` (slate)
- Accent Color: `#7aa2f7` (soft blue)
- Text Primary: `#c0caf5` (light lavender)
- Text Secondary: `#565f89` (muted blue-gray)
- Success: `#9ece6a` (soft green)
- Error: `#f7768e` (coral red)
- Border: `#414868` (dark blue-gray)

**Typography:**
- Font Family: Inter, system-ui, sans-serif
- Heading Size: 18px (bold)
- Body Size: 14px (regular)
- Code Size: 13px (monospace)

**Spacing System:**
- Base unit: 4px
- Small: 8px
- Medium: 16px
- Large: 24px
- XLarge: 32px

**Visual Effects:**
- Border radius: 8px for overlay, 4px for buttons
- Box shadow: `0 4px 20px rgba(0, 0, 0, 0.4)`
- Subtle gradient on header: `linear-gradient(135deg, #1a1b26 0%, #24283b 100%)`

### 2.3 Components

**Overlay Components:**
1. **Header Bar**
   - App name "ContextLens"
   - Drag handle
   - Close button (X)
   - Pin toggle

2. **Context Display**
   - Source app name badge
   - Window title (truncated)
   - Context type indicator

3. **Preset Selector**
   - Horizontal pill buttons
   - Options: Auto, Explain, Define, Summarize, Debug, Simplify

4. **Instruction Input**
   - Text input for custom instructions
   - Placeholder: "Add context or ask a specific question..."

5. **Action Buttons**
   - Send/Submit button
   - Copy button
   - Regenerate button
   - Voice toggle button

6. **Response Area**
   - Markdown rendered content
   - Progressive streaming display
   - Typing indicator

**Settings Components:**
1. **API Configuration**
   - OpenRouter API Key input (password field)
   - Model selector dropdown

2. **Hotkey Configuration**
   - Text selection hotkey input
   - Screenshot hotkey input
   - Clipboard hotkey input

3. **Appearance**
   - Dark/Light mode toggle
   - Response length slider (50-500 words)

4. **Features**
   - Voice toggle
   - OCR toggle

5. **System**
   - Start minimized checkbox
   - Run at startup checkbox

## 3. Functional Specification

### 3.1 Core Features

**Text Selection Capture (CTRL+SHIFT+E)**
1. Detect active application using Win32 APIs
2. Capture window title and process name
3. Simulate copy shortcut (Ctrl+C or Ctrl+Shift+C based on app)
4. Read clipboard content
5. Restore original clipboard
6. Show overlay with captured text

**Screenshot Capture (CTRL+SHIFT+S)**
1. Show fullscreen dim overlay
2. User drags to select region
3. Capture only selected region
4. Run OCR via Tesseract.js
5. Send OCR text to LLM
6. Show overlay with explanation

**Clipboard Explain (CTRL+SHIFT+V)**
1. Read current clipboard content
2. Analyze content type
3. Show overlay with text

### 3.2 LLM Integration

**Provider:** OpenRouter API
**Endpoint:** `POST https://openrouter.ai/api/v1/chat/completions`
**Default Model:** `anthropic/claude-3.5-sonnet`
**Fallback Model:** `openai/gpt-4o-mini`

**Request Format:**
```json
{
  "model": "anthropic/claude-3.5-sonnet",
  "messages": [
    {
      "role": "system",
      "content": "You are a concise software and productivity assistant..."
    },
    {
      "role": "user",
      "content": "User prompt with context"
    }
  ],
  "stream": true
}
```

### 3.3 Auto Intent Detection

Implement heuristic detection BEFORE LLM request:
- Single short token (< 20 chars): → Define mode
- Contains stack trace keywords: → Debug mode
- Contains command patterns: → Explain mode
- Large text (> 500 chars): → Summarize mode

### 3.4 State Management

**Zustand Store Structure:**
```typescript
interface AppState {
  // Settings
  apiKey: string;
  selectedModel: string;
  darkMode: boolean;
  voiceEnabled: boolean;
  ocrEnabled: boolean;
  maxTokens: number;
  hotkeys: HotkeyConfig;

  // Runtime
  currentContext: ContextData | null;
  isOverlayVisible: boolean;
  isLoading: boolean;
  response: string;
  error: string | null;

  // Actions
  setApiKey: (key: string) => void;
  setSelectedModel: (model: string) => void;
  toggleDarkMode: () => void;
  showOverlay: (context: ContextData) => void;
  hideOverlay: () => void;
  setResponse: (text: string) => void;
  setLoading: (loading: boolean) => void;
}
```

### 3.5 Data Flow

```
User Action → Hotkey Handler → Platform Command →
Clipboard/Screenshot Capture → OCR (if needed) →
Intent Detection → LLM Request → Stream Response →
Render Markdown → Voice (optional) → Display
```

### 3.6 Key Modules

**Rust Backend:**
- `commands/clipboard.rs` - Clipboard operations
- `commands/hotkeys.rs` - Global hotkey registration
- `commands/screenshot.rs` - Screen capture
- `commands/window.rs` - Window management
- `commands/platform.rs` - Active window detection

**React Frontend:**
- `components/Overlay.tsx` - Main overlay UI
- `components/Settings.tsx` - Settings page
- `hooks/useLlm.ts` - LLM streaming hook
- `hooks/useHotkeys.ts` - Hotkey handling
- `stores/appStore.ts` - Zustand store
- `services/api.ts` - OpenRouter API client
- `services/ocr.ts` - Tesseract.js wrapper

## 4. Acceptance Criteria

### 4.1 Functional Requirements

- [ ] Global hotkey CTRL+SHIFT+E captures selected text
- [ ] Global hotkey CTRL+SHIFT+S captures screenshot region
- [ ] Global hotkey CTRL+SHIFT+V reads clipboard
- [ ] Overlay appears near cursor within 200ms
- [ ] LLM response streams progressively
- [ ] Markdown renders correctly
- [ ] Voice playback works when enabled
- [ ] Settings persist across restarts
- [ ] Preset modes work correctly

### 4.2 Performance Requirements

- [ ] Startup time < 3 seconds
- [ ] Idle RAM < 200MB
- [ ] Overlay opens instantly
- [ ] OCR completes < 2 seconds

### 4.3 Error Handling

- [ ] Empty clipboard shows appropriate message
- [ ] Failed selection capture shows error
- [ ] OCR failure handled gracefully
- [ ] Network timeout shows retry option
- [ ] Invalid API key shows configuration prompt

### 4.4 Security

- [ ] No continuous screen monitoring
- [ ] No automatic data uploads
- [ ] API key stored securely
- [ ] Markdown sanitized properly
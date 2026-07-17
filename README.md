# ✦ Prism

**The developer tool suite that actually ships good assets.**

Prism is a production-quality collection of four visual developer tools — code screenshots, glassmorphic UI generation, app icon creation, and syntax theme design — all sharing the same WebGL rendering engine, animated backgrounds, and export pipeline.

![Prism Homepage](docs/homepage.png)

---

## Tools

### ✦ Code → Image
Turn any code snippet into a production-ready image. Shiki-powered syntax highlighting with 8 themes, 6 animated WebGL backgrounds, real-time glass frame controls, and PNG export at 1×, 2×, and 4K.

![Code Tool Light](docs/code-tool-light.png)
![Code Tool Dark](docs/code-tool-dark.png)

### ◈ Glass UI Generator
Design glassmorphic components with live parameter controls. Preview 6 component types (Card, NavBar, Modal, Button, Badge, Input) and export production-ready CSS, React, Tailwind, or Figma variable code instantly.

![Glass UI Generator](docs/glass-ui.png)

### ⬡ Icon Maker
Generate app icons, favicons, and OG images from emoji or text. Gradient backgrounds, rounded corners, and one-click ZIP export at all standard sizes (16px → 512px + favicon pack).

![Icon Maker](docs/icon-maker.png)

### ◉ Theme Studio
Design VS Code syntax themes visually with a live token colour grid. WCAG AA contrast checking built in. Export directly to VS Code JSON format.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router, TypeScript |
| Rendering | Raw WebGL — 6 custom GLSL procedural shaders |
| Syntax highlighting | Shiki v1 with `bundledLanguages` / `bundledThemes` |
| UI primitives | Radix UI (Dialog, Select, Tabs, Slider, Switch) |
| Fonts | `next/font/google` — JetBrains Mono + Inter |
| State | Zustand with URL serialisation (`?s=` base64 param) |
| Export | html2canvas (PNG), JSZip (icon packs) |
| Theming | CSS custom properties, dual light/dark token system |

---

## Getting Started

```bash
git clone https://github.com/Tanweer-Ahmed-Chiktay/Prism.git
cd Prism
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Features

- **6 animated WebGL backgrounds** — Aurora, Mesh, Void, Liquid, Crystal, Flat — each a custom GLSL fragment shader running at 60fps
- **Glass frame rendering** — backdrop-filter blur, chromatic aberration, frost, and tint controls
- **Light & dark mode** — full dual-theme CSS custom property system, persisted to localStorage
- **Share links** — entire editor state serialised to a `?s=` URL param for one-click sharing
- **⌘K command palette** — fuzzy-search navigation across all tools
- **Export options** — PNG at 1×/2×/3×, copy to clipboard, copy as CSS, share link

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx          # Homepage — Aurora hero, tool cards
│   ├── code/page.tsx     # Code → Image editor
│   ├── glass/page.tsx    # Glass UI generator
│   ├── icons/page.tsx    # Icon maker
│   ├── theme/page.tsx    # Theme studio
│   └── gallery/page.tsx  # Community presets gallery
├── components/prism/
│   ├── AnimatedBackground.tsx   # WebGL canvas, 6 GLSL shaders
│   ├── CodePreviewCanvas.tsx    # Glass code window frame
│   ├── ControlsSidebar.tsx      # Left panel controls
│   ├── ExportPanel.tsx          # Right panel export actions
│   ├── CommandPalette.tsx       # ⌘K global palette
│   └── ThemeProvider.tsx        # Light/dark context + toggle
├── store/
│   └── editorStore.ts    # Zustand store with URL sync
└── hooks/
    └── useSpring.ts      # Euler-integrator spring physics
```

---

## License

MIT

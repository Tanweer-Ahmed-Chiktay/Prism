import { create } from 'zustand';
import type { BackgroundType } from '@/components/prism/AnimatedBackground';

export type WindowChrome = 'macos' | 'windows' | 'none' | 'browser';
export type FontFamily = 'monospace' | 'Menlo' | 'Courier New';
export type ShadowStyle = 'none' | 'soft' | 'hard' | 'float';

export interface EditorState {
  code: string;
  language: string;
  theme: string;

  // Background
  backgroundType: BackgroundType;
  bgPrimaryColor: string;
  bgSecondaryColor: string;
  bgSpeed: number;
  bgIntensity: number;

  // Font
  fontFamily: FontFamily;
  fontSize: number;
  lineHeight: number;

  // Layout
  padding: number;
  borderRadius: number;

  // Window
  windowChrome: WindowChrome;
  windowTitle: string;
  showLineNumbers: boolean;
  browserUrl: string;

  // Glass
  refractionStrength: number;
  chromaticAberration: number;
  frost: number;
  glassTint: string;

  // Shadow
  shadowStyle: ShadowStyle;

  // Actions
  setCode: (code: string) => void;
  setLanguage: (language: string) => void;
  setTheme: (theme: string) => void;
  setBackgroundType: (type: BackgroundType) => void;
  setBgPrimaryColor: (color: string) => void;
  setBgSecondaryColor: (color: string) => void;
  setBgSpeed: (speed: number) => void;
  setBgIntensity: (intensity: number) => void;
  setFontFamily: (family: FontFamily) => void;
  setFontSize: (size: number) => void;
  setLineHeight: (lh: number) => void;
  setPadding: (padding: number) => void;
  setBorderRadius: (r: number) => void;
  setWindowChrome: (chrome: WindowChrome) => void;
  setWindowTitle: (title: string) => void;
  setShowLineNumbers: (show: boolean) => void;
  setBrowserUrl: (url: string) => void;
  setRefractionStrength: (v: number) => void;
  setChromaticAberration: (v: number) => void;
  setFrost: (v: number) => void;
  setGlassTint: (color: string) => void;
  setShadowStyle: (s: ShadowStyle) => void;
  loadFromUrl: () => void;
  getShareUrl: () => string;
}

const DEFAULT_CODE = `async function fetchUserData(userId: string) {
  const response = await fetch(\`/api/users/\${userId}\`);
  if (!response.ok) {
    throw new Error(\`HTTP \${response.status}\`);
  }
  const data = await response.json();
  return data as User;
}`;

export const useEditorStore = create<EditorState>((set, get) => ({
  code: DEFAULT_CODE,
  language: 'typescript',
  theme: 'github-dark',
  backgroundType: 'mesh',
  bgPrimaryColor: '#7c3aed',
  bgSecondaryColor: '#2563eb',
  bgSpeed: 0.4,
  bgIntensity: 0.75,
  fontFamily: 'monospace' as FontFamily,
  fontSize: 14,
  lineHeight: 1.6,
  padding: 32,
  borderRadius: 12,
  windowChrome: 'macos',
  windowTitle: 'index.ts',
  showLineNumbers: true,
  browserUrl: 'https://prism.dev',
  refractionStrength: 0.4,
  chromaticAberration: 0.3,
  frost: 0.1,
  glassTint: 'transparent',
  shadowStyle: 'float',

  setCode: (code) => set({ code }),
  setLanguage: (language) => set({ language }),
  setTheme: (theme) => set({ theme }),
  setBackgroundType: (backgroundType) => set({ backgroundType }),
  setBgPrimaryColor: (bgPrimaryColor) => set({ bgPrimaryColor }),
  setBgSecondaryColor: (bgSecondaryColor) => set({ bgSecondaryColor }),
  setBgSpeed: (bgSpeed) => set({ bgSpeed }),
  setBgIntensity: (bgIntensity) => set({ bgIntensity }),
  setFontFamily: (fontFamily) => set({ fontFamily }),
  setFontSize: (fontSize) => set({ fontSize }),
  setLineHeight: (lineHeight) => set({ lineHeight }),
  setPadding: (padding) => set({ padding }),
  setBorderRadius: (borderRadius) => set({ borderRadius }),
  setWindowChrome: (windowChrome) => set({ windowChrome }),
  setWindowTitle: (windowTitle) => set({ windowTitle }),
  setShowLineNumbers: (showLineNumbers) => set({ showLineNumbers }),
  setBrowserUrl: (browserUrl) => set({ browserUrl }),
  setRefractionStrength: (refractionStrength) => set({ refractionStrength }),
  setChromaticAberration: (chromaticAberration) => set({ chromaticAberration }),
  setFrost: (frost) => set({ frost }),
  setGlassTint: (glassTint) => set({ glassTint }),
  setShadowStyle: (shadowStyle) => set({ shadowStyle }),

  loadFromUrl: () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const s = params.get('s');
    if (!s) return;
    try {
      const parsed = JSON.parse(atob(s));
      set(parsed);
    } catch {}
  },

  getShareUrl: () => {
    const s = get();
    const { setCode: _a, setLanguage: _b, setTheme: _c, setBackgroundType: _d, setBgPrimaryColor: _e,
      setBgSecondaryColor: _f, setBgSpeed: _g, setBgIntensity: _h, setFontFamily: _i, setFontSize: _j,
      setLineHeight: _k, setPadding: _l, setBorderRadius: _m, setWindowChrome: _n, setWindowTitle: _o,
      setShowLineNumbers: _p, setBrowserUrl: _q, setRefractionStrength: _r, setChromaticAberration: _s,
      setFrost: _t, setGlassTint: _u, setShadowStyle: _v, loadFromUrl: _w, getShareUrl: _x, ...state } = s;
    const encoded = btoa(JSON.stringify(state));
    return `${window.location.origin}/code?s=${encoded}`;
  },
}));

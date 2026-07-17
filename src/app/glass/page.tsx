'use client';

import { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Slider from '@radix-ui/react-slider';
import { AnimatedBackground } from '@/components/prism/AnimatedBackground';
import Link from 'next/link';

type ComponentType = 'Card' | 'NavBar' | 'Modal' | 'Button' | 'Badge' | 'Input';

interface GlassConfig {
  refraction: number;
  frost: number;
  borderRadius: number;
  bgAlpha: number;
  blur: number;
  borderAlpha: number;
}

const DEFAULTS: GlassConfig = { refraction: 0.4, frost: 0.1, borderRadius: 16, bgAlpha: 0.08, blur: 24, borderAlpha: 0.12 };

function generateCSS(cfg: GlassConfig, name = 'glass-card'): string {
  return `.${name} {
  background: rgba(255, 255, 255, ${cfg.bgAlpha.toFixed(2)});
  backdrop-filter: blur(${cfg.blur}px) saturate(180%);
  -webkit-backdrop-filter: blur(${cfg.blur}px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, ${cfg.borderAlpha.toFixed(2)});
  border-radius: ${cfg.borderRadius}px;
  box-shadow:
    0 0 0 0.5px rgba(255,255,255,0.1) inset,
    0 8px 32px rgba(0,0,0,0.3),
    0 2px 8px rgba(0,0,0,0.2);
}

/* Deep distortion via SVG filter */
.${name}--deep {
  filter: url(#glass-distortion);
}

/* Paste this in your HTML to activate the SVG filter:
<svg style="display:none"><defs>
  <filter id="glass-distortion">
    <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="3" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="${Math.round(cfg.refraction * 16)}" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</defs></svg> */`;
}

function generateReact(cfg: GlassConfig, type: ComponentType): string {
  return `import styles from './${type}Glass.module.css';

export function Glass${type}({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.glass${type}}>
      {children}
    </div>
  );
}

// ${type}Glass.module.css:
// .glass${type} {
//   background: rgba(255,255,255,${cfg.bgAlpha.toFixed(2)});
//   backdrop-filter: blur(${cfg.blur}px) saturate(180%);
//   border: 1px solid rgba(255,255,255,${cfg.borderAlpha.toFixed(2)});
//   border-radius: ${cfg.borderRadius}px;
// }`;
}

function generateTailwind(cfg: GlassConfig): string {
  return `{/* Tailwind glass component */}
<div className="
  bg-white/[${cfg.bgAlpha.toFixed(2)}]
  backdrop-blur-[${cfg.blur}px]
  border border-white/[${cfg.borderAlpha.toFixed(2)}]
  rounded-[${cfg.borderRadius}px]
  shadow-[0_8px_32px_rgba(0,0,0,0.3)]
">
  {/* Note: backdrop-blur value requires arbitrary value syntax */}
  {/* For exact blur, use CSS custom properties */}
  {children}
</div>`;
}

function generateFigma(cfg: GlassConfig): string {
  return JSON.stringify({
    variables: {
      "glass/background-alpha": { type: "FLOAT", value: cfg.bgAlpha },
      "glass/blur-radius": { type: "FLOAT", value: cfg.blur },
      "glass/border-alpha": { type: "FLOAT", value: cfg.borderAlpha },
      "glass/border-radius": { type: "FLOAT", value: cfg.borderRadius },
      "glass/refraction-strength": { type: "FLOAT", value: cfg.refraction },
      "glass/frost-intensity": { type: "FLOAT", value: cfg.frost },
      "glass/shadow/color": { type: "COLOR", value: { r: 0, g: 0, b: 0, a: 0.3 } },
      "glass/shadow/offset-y": { type: "FLOAT", value: 8 },
      "glass/shadow/blur": { type: "FLOAT", value: 32 },
    },
    collections: [{ name: "Glass System", modes: ["Default"], variables: ["glass/*"] }]
  }, null, 2);
}

const COMPONENT_TYPES: ComponentType[] = ['Card', 'NavBar', 'Modal', 'Button', 'Badge', 'Input'];

function SliderRow({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{label}</span>
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
      </div>
      <Slider.Root min={min} max={max} step={step} value={[value]} onValueChange={([v]) => onChange(v)}
        style={{ position: 'relative', display: 'flex', alignItems: 'center', height: '16px' }}>
        <Slider.Track style={{ flex: 1, height: '3px', background: 'var(--color-border-strong)', borderRadius: '2px', position: 'relative' }}>
          <Slider.Range style={{ position: 'absolute', height: '100%', borderRadius: '2px', background: 'linear-gradient(90deg, var(--color-accent-from), var(--color-accent-to))' }} />
        </Slider.Track>
        <Slider.Thumb style={{ display: 'block', width: '14px', height: '14px', borderRadius: '50%', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.5)', outline: 'none' }} />
      </Slider.Root>
    </div>
  );
}

export default function GlassPage() {
  const [cfg, setCfg] = useState<GlassConfig>(DEFAULTS);
  const [activeType, setActiveType] = useState<ComponentType>('Card');
  const update = (key: keyof GlassConfig) => (v: number) => setCfg(c => ({ ...c, [key]: v }));

  const previewStyle: React.CSSProperties = {
    background: `rgba(255,255,255,${cfg.bgAlpha})`,
    backdropFilter: `blur(${cfg.blur}px) saturate(180%)`,
    WebkitBackdropFilter: `blur(${cfg.blur}px) saturate(180%)`,
    border: `1px solid rgba(255,255,255,${cfg.borderAlpha})`,
    borderRadius: `${cfg.borderRadius}px`,
    boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--color-bg-base)', overflow: 'hidden' }}>
      {/* Left controls */}
      <div style={{ width: '280px', flexShrink: 0, background: 'var(--color-bg-surface)', borderRight: '1px solid var(--color-border-subtle)', overflowY: 'auto', padding: '0' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border-subtle)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link href="/" style={{ textDecoration: 'none', fontWeight: 700, fontSize: '16px', color: 'var(--color-text-primary)' }}>✦ Prism</Link>
          <span style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>/ Glass UI</span>
        </div>

        <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-muted)', marginBottom: '10px' }}>Component</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '6px' }}>
            {COMPONENT_TYPES.map(t => (
              <button key={t} onClick={() => setActiveType(t)}
                style={{
                  padding: '7px 4px', borderRadius: 'var(--radius-sm)', border: '1px solid',
                  borderColor: activeType === t ? 'var(--color-accent-from)' : 'var(--color-border-subtle)',
                  background: activeType === t ? 'rgba(139,92,246,0.1)' : 'var(--color-bg-overlay)',
                  color: 'var(--color-text-secondary)', fontSize: '11px', cursor: 'pointer', fontWeight: 500,
                }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-muted)' }}>Glass Parameters</div>
          <SliderRow label="Background Alpha" value={cfg.bgAlpha} min={0} max={0.3} step={0.01} onChange={update('bgAlpha')} />
          <SliderRow label="Blur Radius" value={cfg.blur} min={4} max={60} step={2} onChange={update('blur')} />
          <SliderRow label="Border Alpha" value={cfg.borderAlpha} min={0} max={0.5} step={0.01} onChange={update('borderAlpha')} />
          <SliderRow label="Border Radius" value={cfg.borderRadius} min={0} max={40} step={1} onChange={update('borderRadius')} />
          <SliderRow label="Refraction" value={cfg.refraction} min={0} max={1} step={0.05} onChange={update('refraction')} />
          <SliderRow label="Frost" value={cfg.frost} min={0} max={1} step={0.05} onChange={update('frost')} />
        </div>
      </div>

      {/* Center preview */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <AnimatedBackground type="liquid" primaryColor="#6366f1" secondaryColor="#8b5cf6" speed={0.5} intensity={0.8} style={{ width: '100%', height: '100%' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          {activeType === 'Card' && (
            <div style={{ ...previewStyle, padding: '28px', width: '320px' }}>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '12px' }}>CARD COMPONENT</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>Glass Card</div>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, margin: '0 0 16px' }}>A glassmorphic card component with live-adjustable parameters.</p>
              <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '16px 0' }} />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
                <button style={{ flex: 1, padding: '8px', borderRadius: '8px', border: 'none', background: 'rgba(139,92,246,0.8)', color: '#fff', fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}>Confirm</button>
              </div>
            </div>
          )}
          {activeType === 'NavBar' && (
            <div style={{ ...previewStyle, padding: '12px 20px', width: '480px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ fontWeight: 700, color: '#fff', fontSize: '16px' }}>✦ Brand</span>
              <div style={{ display: 'flex', gap: '12px', marginLeft: 'auto' }}>
                {['Home','About','Docs'].map(l => <span key={l} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>{l}</span>)}
                <button style={{ padding: '5px 14px', borderRadius: '20px', border: 'none', background: 'rgba(139,92,246,0.8)', color: '#fff', fontSize: '12px', cursor: 'pointer' }}>Sign in</button>
              </div>
            </div>
          )}
          {activeType === 'Button' && (
            <button style={{ ...previewStyle, padding: '12px 28px', fontSize: '14px', fontWeight: 600, color: '#fff', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.15)' }}>
              Glass Button
            </button>
          )}
          {activeType === 'Badge' && (
            <div style={{ ...previewStyle, padding: '4px 14px', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#fff' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
              Active
            </div>
          )}
          {activeType === 'Input' && (
            <div style={{ ...previewStyle, padding: '12px 16px', width: '280px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>⌕</span>
              <input placeholder="Search…" style={{ background: 'none', border: 'none', color: '#fff', outline: 'none', fontSize: '14px', flex: 1 }} />
            </div>
          )}
          {activeType === 'Modal' && (
            <div style={{ ...previewStyle, padding: '32px', width: '380px' }}>
              <div style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '12px' }}>Glass Modal</div>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.6, margin: '0 0 24px' }}>Are you sure you want to proceed? This action cannot be undone.</p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
                <button style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#ef4444', color: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>Delete</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right output */}
      <div style={{ width: '380px', flexShrink: 0, background: 'var(--color-bg-surface)', borderLeft: '1px solid var(--color-border-subtle)', display: 'flex', flexDirection: 'column' }}>
        <Tabs.Root defaultValue="css" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Tabs.List style={{ display: 'flex', borderBottom: '1px solid var(--color-border-subtle)', padding: '0 8px' }}>
            {['css','react','tailwind','figma'].map(t => (
              <Tabs.Trigger key={t} value={t} style={{
                padding: '12px 14px', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em',
                color: 'var(--color-text-muted)', border: 'none', background: 'none', cursor: 'pointer',
              }}>
                {t === 'figma' ? 'Figma Vars' : t}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {(['css','react','tailwind','figma'] as const).map(tab => (
            <Tabs.Content key={tab} value={tab} style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
              <button
                onClick={() => {
                  const code = tab === 'css' ? generateCSS(cfg) : tab === 'react' ? generateReact(cfg, activeType) : tab === 'tailwind' ? generateTailwind(cfg) : generateFigma(cfg);
                  navigator.clipboard.writeText(code);
                }}
                style={{ position: 'absolute', top: '12px', right: '12px', padding: '4px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border-subtle)', background: 'var(--color-bg-overlay)', color: 'var(--color-text-muted)', fontSize: '11px', cursor: 'pointer', zIndex: 1 }}
              >
                Copy
              </button>
              <pre style={{ margin: 0, padding: '16px', fontFamily: 'var(--font-family-mono)', fontSize: '12px', lineHeight: 1.7, color: 'var(--color-text-secondary)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {tab === 'css' ? generateCSS(cfg) : tab === 'react' ? generateReact(cfg, activeType) : tab === 'tailwind' ? generateTailwind(cfg) : generateFigma(cfg)}
              </pre>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    </div>
  );
}

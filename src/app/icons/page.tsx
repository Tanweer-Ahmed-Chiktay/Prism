'use client';

import { useState, useRef } from 'react';
import { AnimatedBackground } from '@/components/prism/AnimatedBackground';
import { PrismButton } from '@/components/prism/PrismButton';
import type { BackgroundType } from '@/components/prism/AnimatedBackground';
import Link from 'next/link';

type IconSource = 'emoji' | 'text';

const EMOJI_LIST = ['🚀','⚡','🔥','💎','🌊','🎯','🦋','🌈','✨','🎨','🔮','🌸','🍀','🦊','🐉','🏆','💡','🔑','🎭','🎪','🌙','⭐','💫','🎸','🎯','🦅','🌺','🍭','🎩','🦄','🐳','🦁','🎵','🏄','🌴','🍕','👾','🎮','🔭','🧬','🧩','💻','📡','🛸','🌟'];

const SIZES = [16, 32, 64, 128, 512];

async function renderIconToCanvas(emoji: string, bg: BackgroundType, bgColor1: string, bgColor2: string, size: number, borderRadius: number): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Simple gradient background (WebGL too complex for offscreen export)
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, bgColor1);
  grad.addColorStop(1, bgColor2);
  const r = size * (borderRadius / 100);
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, r);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.font = `${size * 0.55}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, size / 2, size / 2);

  return canvas;
}

export default function IconsPage() {
  const [source, setSource] = useState<IconSource>('emoji');
  const [selectedEmoji, setSelectedEmoji] = useState('🚀');
  const [monogramText, setMonogramText] = useState('AB');
  const [bgColor1, setBgColor1] = useState('#8b5cf6');
  const [bgColor2, setBgColor2] = useState('#06b6d4');
  const [borderRadius, setBorderRadius] = useState(22);
  const [isExporting, setIsExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const displayContent = source === 'emoji' ? selectedEmoji : monogramText.slice(0, 2).toUpperCase();

  async function downloadZip() {
    setIsExporting(true);
    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const folder = zip.folder('prism-icon')!;

      for (const size of SIZES) {
        const canvas = await renderIconToCanvas(displayContent, 'mesh', bgColor1, bgColor2, size, borderRadius);
        const blob = await new Promise<Blob>(res => canvas.toBlob(b => res(b!), 'image/png'));
        folder.file(`icon-${size}.png`, blob);
      }

      // favicon.ico sizes
      for (const size of [16, 32, 48]) {
        const canvas = await renderIconToCanvas(displayContent, 'mesh', bgColor1, bgColor2, size, 0);
        const blob = await new Promise<Blob>(res => canvas.toBlob(b => res(b!), 'image/png'));
        folder.file(`favicon-${size}.png`, blob);
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(content);
      a.download = 'prism-icon.zip';
      a.click();
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--color-bg-base)', overflow: 'hidden' }}>
      {/* Left controls */}
      <div style={{ width: '280px', flexShrink: 0, background: 'var(--color-bg-surface)', borderRight: '1px solid var(--color-border-subtle)', overflowY: 'auto' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border-subtle)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link href="/" style={{ textDecoration: 'none', fontWeight: 700, fontSize: '16px', color: 'var(--color-text-primary)' }}>✦ Prism</Link>
          <span style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>/ Icons</span>
        </div>

        <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-muted)', marginBottom: '10px' }}>Source</div>
          <div style={{ display: 'flex', background: 'var(--color-bg-base)', borderRadius: 'var(--radius-md)', padding: '2px', gap: '2px' }}>
            {(['emoji','text'] as const).map(s => (
              <button key={s} onClick={() => setSource(s)}
                style={{ flex: 1, padding: '6px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500, fontFamily: 'var(--font-family-base)', background: source === s ? 'var(--color-bg-elevated)' : 'transparent', color: source === s ? 'var(--color-text-primary)' : 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {source === 'emoji' ? (
          <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border-subtle)' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-muted)', marginBottom: '10px' }}>Emoji</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '4px' }}>
              {EMOJI_LIST.map(e => (
                <button key={e} onClick={() => setSelectedEmoji(e)}
                  style={{ fontSize: '20px', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid', borderColor: selectedEmoji === e ? 'var(--color-accent-from)' : 'transparent', background: selectedEmoji === e ? 'rgba(139,92,246,0.1)' : 'transparent', cursor: 'pointer' }}>
                  {e}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border-subtle)' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-muted)', marginBottom: '10px' }}>Monogram</div>
            <input value={monogramText} onChange={e => setMonogramText(e.target.value)} maxLength={2} placeholder="AB"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--color-bg-overlay)', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-primary)', fontSize: '16px', fontWeight: 700, textAlign: 'center', outline: 'none', letterSpacing: '0.1em' }} />
          </div>
        )}

        <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border-subtle)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-muted)' }}>Background</div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input type="color" value={bgColor1} onChange={e => setBgColor1(e.target.value)} style={{ width: '36px', height: '36px', borderRadius: '8px', border: '1px solid var(--color-border-default)', cursor: 'pointer', padding: '2px', background: 'var(--color-bg-overlay)' }} />
            <span style={{ color: 'var(--color-text-muted)', fontSize: '12px' }}>→</span>
            <input type="color" value={bgColor2} onChange={e => setBgColor2(e.target.value)} style={{ width: '36px', height: '36px', borderRadius: '8px', border: '1px solid var(--color-border-default)', cursor: 'pointer', padding: '2px', background: 'var(--color-bg-overlay)' }} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Corner Radius</span>
              <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{borderRadius}%</span>
            </div>
            <input type="range" min={0} max={50} value={borderRadius} onChange={e => setBorderRadius(+e.target.value)}
              style={{ width: '100%', accentColor: 'var(--color-accent-from)' }} />
          </div>
        </div>

        <div style={{ padding: '16px' }}>
          <PrismButton variant="primary" onClick={downloadZip} disabled={isExporting} style={{ width: '100%' }}>
            {isExporting ? 'Generating…' : '⬇ Download ZIP'}
          </PrismButton>
          <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '8px', lineHeight: 1.5 }}>
            Includes: 16/32/64/128/512px PNGs + favicon sizes
          </p>
        </div>
      </div>

      {/* Center preview */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '48px', background: 'var(--color-bg-elevated)', position: 'relative' }}>
        {/* Ambient background */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.15 }}>
          <AnimatedBackground type="mesh" primaryColor={bgColor1} secondaryColor={bgColor2} speed={0.3} intensity={1} style={{ width: '100%', height: '100%' }} />
        </div>

        {/* Main preview */}
        <div ref={previewRef} style={{ position: 'relative', zIndex: 1, width: '200px', height: '200px', borderRadius: `${borderRadius * 2}px`, background: `linear-gradient(135deg, ${bgColor1}, ${bgColor2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '90px', boxShadow: '0 24px 64px rgba(0,0,0,0.5)', userSelect: 'none', transition: 'border-radius 0.2s' }}>
          {source === 'text' ? (
            <span style={{ fontSize: '70px', fontWeight: 900, color: 'rgba(255,255,255,0.95)', letterSpacing: '-0.02em', fontFamily: 'var(--font-family-base)' }}>
              {monogramText.slice(0,2).toUpperCase()}
            </span>
          ) : displayContent}
        </div>

        {/* Size previews */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'flex-end', gap: '20px' }}>
          {SIZES.map(size => {
            const displaySize = Math.min(size, 80);
            const scale = displaySize / 512;
            return (
              <div key={size} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: `${displaySize}px`, height: `${displaySize}px`, borderRadius: `${borderRadius * scale * 2}px`, background: `linear-gradient(135deg, ${bgColor1}, ${bgColor2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: `${displaySize * 0.55}px`, userSelect: 'none' }}>
                  {source === 'text' ? (
                    <span style={{ fontSize: `${displaySize * 0.4}px`, fontWeight: 900, color: 'rgba(255,255,255,0.95)' }}>{monogramText.slice(0,2).toUpperCase()}</span>
                  ) : displayContent}
                </div>
                <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>{size}px</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

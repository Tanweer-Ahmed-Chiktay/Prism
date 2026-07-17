'use client';

import { useState, useCallback } from 'react';
import { GlassPanel } from '@/components/prism/GlassPanel';
import { AnimatedBackground } from '@/components/prism/AnimatedBackground';
import { PrismButton } from '@/components/prism/PrismButton';
import Link from 'next/link';

interface TokenGroup {
  label: string;
  tokens: { key: string; label: string; default: string; style?: string }[];
}

const TOKEN_GROUPS: TokenGroup[] = [
  {
    label: 'Keywords',
    tokens: [
      { key: 'keyword', label: 'Keyword', default: '#8b5cf6' },
      { key: 'control', label: 'Control Flow', default: '#a78bfa' },
    ],
  },
  {
    label: 'Values',
    tokens: [
      { key: 'string', label: 'String', default: '#10b981' },
      { key: 'number', label: 'Number', default: '#f97316' },
      { key: 'boolean', label: 'Boolean', default: '#f59e0b' },
      { key: 'null', label: 'Null / Undefined', default: '#6366f1' },
    ],
  },
  {
    label: 'Identifiers',
    tokens: [
      { key: 'function', label: 'Function', default: '#06b6d4' },
      { key: 'variable', label: 'Variable', default: '#e6e8f0' },
      { key: 'type', label: 'Type / Class', default: '#fbbf24' },
      { key: 'parameter', label: 'Parameter', default: '#fcd34d' },
    ],
  },
  {
    label: 'Punctuation',
    tokens: [
      { key: 'operator', label: 'Operator', default: '#8b8fa8' },
      { key: 'punctuation', label: 'Punctuation', default: '#4a4e66' },
    ],
  },
  {
    label: 'Documentation',
    tokens: [
      { key: 'comment', label: 'Comment', default: '#4a4e66', style: 'italic' },
      { key: 'doc', label: 'Doc comment', default: '#6b7280', style: 'italic' },
    ],
  },
  {
    label: 'Diagnostics',
    tokens: [
      { key: 'error', label: 'Error', default: '#ef4444' },
      { key: 'warning', label: 'Warning', default: '#f59e0b' },
    ],
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return [r, g, b];
}

function relativeLuminance([r,g,b]: [number,number,number]): number {
  const srgb = [r,g,b].map(c => { const s = c/255; return s<=0.03928 ? s/12.92 : ((s+0.055)/1.055)**2.4; });
  return 0.2126*srgb[0] + 0.7152*srgb[1] + 0.0722*srgb[2];
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(hexToRgb(fg));
  const l2 = relativeLuminance(hexToRgb(bg));
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

interface ThemeColors { [key: string]: string }
interface HarmonyResult { key: string; label: string; ratio: number; pass: boolean }

function generateVscodeTheme(name: string, bgColor: string, fgColor: string, colors: ThemeColors) {
  return {
    name,
    type: 'dark',
    colors: {
      'editor.background': bgColor,
      'editor.foreground': fgColor,
      'editor.selectionBackground': '#8b5cf640',
      'editor.lineHighlightBackground': '#ffffff08',
      'editorCursor.foreground': colors['keyword'] || '#8b5cf6',
    },
    tokenColors: TOKEN_GROUPS.flatMap(g =>
      g.tokens.map(t => ({
        name: t.label,
        scope: t.key,
        settings: {
          foreground: colors[t.key] || t.default,
          ...(t.style === 'italic' ? { fontStyle: 'italic' } : {}),
        }
      }))
    )
  };
}

export default function ThemePage() {
  const [themeName, setThemeName] = useState('My Prism Theme');
  const [bgColor, setBgColor] = useState('#07080f');
  const [fgColor, setFgColor] = useState('#e6e8f0');
  const [colors, setColors] = useState<ThemeColors>(() => Object.fromEntries(TOKEN_GROUPS.flatMap(g => g.tokens.map(t => [t.key, t.default]))));
  const [harmonyResults, setHarmonyResults] = useState<HarmonyResult[] | null>(null);

  const setColor = useCallback((key: string, value: string) => {
    setColors(c => ({ ...c, [key]: value }));
    setHarmonyResults(null);
  }, []);

  function runHarmonyCheck() {
    const results: HarmonyResult[] = TOKEN_GROUPS.flatMap(g =>
      g.tokens.map(t => {
        const ratio = contrastRatio(colors[t.key] || t.default, bgColor);
        return { key: t.key, label: t.label, ratio: Math.round(ratio * 100) / 100, pass: ratio >= 4.5 };
      })
    );
    setHarmonyResults(results);
  }

  function exportTheme() {
    const theme = generateVscodeTheme(themeName, bgColor, fgColor, colors);
    const json = JSON.stringify(theme, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${themeName.replace(/\s+/g,'-').toLowerCase()}.json`;
    a.click();
  }

  // Simple inline preview using span elements colored by theme
  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--color-bg-base)', overflow: 'hidden' }}>
      {/* Left: token editor */}
      <div style={{ width: '320px', flexShrink: 0, background: 'var(--color-bg-surface)', borderRight: '1px solid var(--color-border-subtle)', overflowY: 'auto' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border-subtle)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link href="/" style={{ textDecoration: 'none', fontWeight: 700, fontSize: '16px', color: 'var(--color-text-primary)' }}>✦ Prism</Link>
          <span style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>/ Theme Studio</span>
        </div>

        <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border-subtle)' }}>
          <input value={themeName} onChange={e => setThemeName(e.target.value)}
            style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--color-bg-overlay)', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-primary)', fontSize: '13px', fontWeight: 600, outline: 'none', marginBottom: '10px' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
              <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid var(--color-border-default)', cursor: 'pointer' }} />
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Background</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
              <input type="color" value={fgColor} onChange={e => setFgColor(e.target.value)} style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid var(--color-border-default)', cursor: 'pointer' }} />
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Foreground</span>
            </div>
          </div>
        </div>

        {TOKEN_GROUPS.map(group => (
          <div key={group.label} style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border-subtle)' }}>
            <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-text-muted)', marginBottom: '8px' }}>{group.label}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {group.tokens.map(token => {
                const harmony = harmonyResults?.find(r => r.key === token.key);
                return (
                  <div key={token.key} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input type="color" value={colors[token.key] || token.default} onChange={e => setColor(token.key, e.target.value)}
                      style={{ width: '24px', height: '24px', borderRadius: '4px', border: '1px solid var(--color-border-default)', cursor: 'pointer', flexShrink: 0 }} />
                    <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontStyle: token.style === 'italic' ? 'italic' : 'normal' }}>{token.label}</span>
                    {harmony && (
                      <span style={{ marginLeft: 'auto', fontSize: '10px', fontWeight: 700, color: harmony.pass ? '#10b981' : '#ef4444' }}>
                        {harmony.ratio}:1 {harmony.pass ? '✓' : '✗'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <PrismButton variant="secondary" onClick={runHarmonyCheck} style={{ width: '100%' }}>
            ◐ Harmony Check (WCAG AA)
          </PrismButton>
          <PrismButton variant="primary" onClick={exportTheme} style={{ width: '100%' }}>
            ↓ Export VS Code Theme
          </PrismButton>
        </div>

        {harmonyResults && (
          <div style={{ padding: '0 16px 16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              {harmonyResults.filter(r => !r.pass).length} failing WCAG AA
            </div>
            {harmonyResults.filter(r => !r.pass).map(r => (
              <div key={r.key} style={{ fontSize: '11px', color: '#ef4444', marginBottom: '3px' }}>
                {r.label}: {r.ratio}:1 (need 4.5:1)
              </div>
            ))}
            {harmonyResults.every(r => r.pass) && (
              <div style={{ fontSize: '12px', color: '#10b981', fontWeight: 600 }}>✓ All tokens pass WCAG AA</div>
            )}
          </div>
        )}
      </div>

      {/* Right: live preview */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <AnimatedBackground type="aurora" primaryColor={colors.keyword || '#8b5cf6'} secondaryColor={colors.function || '#06b6d4'} speed={0.5} intensity={0.75} style={{ width: '100%', height: '100%' }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(7,8,15,0.5)' }} />

        <div style={{ position: 'relative', zIndex: 1, width: '560px', maxWidth: '90%' }}>
          <GlassPanel style={{ overflow: 'hidden', borderRadius: '16px' }}>
            {/* Chrome */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(0,0,0,0.2)' }}>
              {['#ff5f56','#ffbd2e','#27c93f'].map((c,i) => <div key={i} style={{ width:'10px',height:'10px',borderRadius:'50%',background:c }} />)}
              <span style={{ marginLeft: '8px', fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-family-mono)' }}>{themeName}</span>
            </div>

            <div style={{ padding: '28px 32px', background: bgColor }}>
              <pre style={{ margin: 0, fontFamily: 'var(--font-family-mono)', fontSize: '14px', lineHeight: 1.7, overflow: 'auto' }}>
                <code>
                  <span style={{color: colors.keyword}}>{'function '}</span>
                  <span style={{color: colors.function}}>{'fetchData'}</span>
                  <span style={{color: colors.punctuation}}>{'('}</span>
                  <span style={{color: colors.parameter}}>{'url'}</span>
                  <span style={{color: colors.punctuation}}>{': '}</span>
                  <span style={{color: colors.type}}>{'string'}</span>
                  <span style={{color: colors.punctuation}}>{')'}</span>
                  <span style={{color: fgColor}}>{' {'}</span>{'\n'}
                  <span style={{color: colors.comment, fontStyle: 'italic'}}>{'  // Fetch remote resource'}</span>{'\n'}
                  <span style={{color: colors.keyword}}>{'  const '}</span>
                  <span style={{color: colors.variable}}>{'response'}</span>
                  <span style={{color: colors.operator}}>{' = '}</span>
                  <span style={{color: colors.keyword}}>{'await '}</span>
                  <span style={{color: colors.function}}>{'fetch'}</span>
                  <span style={{color: colors.punctuation}}>{'('}</span>
                  <span style={{color: colors.parameter}}>{'url'}</span>
                  <span style={{color: colors.punctuation}}>{')'}</span>
                  <span style={{color: fgColor}}>{';'}</span>{'\n'}
                  <span style={{color: colors.keyword}}>{'  if '}</span>
                  <span style={{color: colors.punctuation}}>{'('}</span>
                  <span style={{color: colors.operator}}>{'!'}</span>
                  <span style={{color: colors.variable}}>{'response'}</span>
                  <span style={{color: colors.punctuation}}>{'.'}</span>
                  <span style={{color: colors.variable}}>{'ok'}</span>
                  <span style={{color: colors.punctuation}}>{')'}</span>
                  <span style={{color: fgColor}}>{' {'}</span>{'\n'}
                  <span style={{color: colors.keyword}}>{'    throw '}</span>
                  <span style={{color: colors.keyword}}>{'new '}</span>
                  <span style={{color: colors.type}}>{'Error'}</span>
                  <span style={{color: colors.punctuation}}>{'('}</span>
                  <span style={{color: colors.string}}>{`\`HTTP \${`}</span>
                  <span style={{color: colors.variable}}>{'response'}</span>
                  <span style={{color: colors.string}}>{'.'}</span>
                  <span style={{color: colors.variable}}>{'status'}</span>
                  <span style={{color: colors.string}}>{'}\`'}</span>
                  <span style={{color: colors.punctuation}}>{')'}</span>
                  <span style={{color: fgColor}}>{';'}</span>{'\n'}
                  <span style={{color: fgColor}}>{'  }'}</span>{'\n'}
                  <span style={{color: colors.keyword}}>{'  return '}</span>
                  <span style={{color: colors.variable}}>{'response'}</span>
                  <span style={{color: colors.punctuation}}>{'.'}</span>
                  <span style={{color: colors.function}}>{'json'}</span>
                  <span style={{color: colors.punctuation}}>{'()'}</span>
                  <span style={{color: fgColor}}>{';'}</span>{'\n'}
                  <span style={{color: fgColor}}>{'}'}</span>
                </code>
              </pre>
            </div>
          </GlassPanel>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center' }}>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-family-mono)' }}>
              {themeName} · {Object.keys(colors).length} tokens defined
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

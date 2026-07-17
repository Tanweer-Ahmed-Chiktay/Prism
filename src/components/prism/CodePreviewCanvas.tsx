'use client';

import { AnimatedBackground } from './AnimatedBackground';
import type { EditorState } from '@/store/editorStore';

const SHADOW_MAP: Record<string, string> = {
  none: 'none',
  soft: '0 8px 32px rgba(0,0,0,0.4)',
  hard: '8px 8px 0 rgba(0,0,0,0.8)',
  float: '0 24px 64px rgba(0,0,0,0.7), 0 8px 24px rgba(0,0,0,0.5)',
};

function MacOsButtons() {
  return (
    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
      {['#ff5f56', '#ffbd2e', '#27c93f'].map((c, i) => (
        <div key={i} style={{ width: '12px', height: '12px', borderRadius: '50%', background: c }} />
      ))}
    </div>
  );
}

function WindowsButtons() {
  return (
    <div style={{ display: 'flex', gap: '2px', marginLeft: 'auto' }}>
      {['─', '□', '×'].map((s, i) => (
        <div key={i} style={{ width: '30px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: '12px' }}>{s}</div>
      ))}
    </div>
  );
}

interface CodePreviewCanvasProps {
  state: Pick<EditorState, 'backgroundType' | 'bgPrimaryColor' | 'bgSecondaryColor' | 'bgSpeed' | 'bgIntensity' | 'windowChrome' | 'windowTitle' | 'showLineNumbers' | 'padding' | 'borderRadius' | 'shadowStyle' | 'refractionStrength' | 'frost' | 'browserUrl' | 'fontFamily' | 'fontSize' | 'lineHeight'>;
  highlightedHtml: string;
  onRef?: (el: HTMLDivElement | null) => void;
  children?: React.ReactNode;
}

export function CodePreviewCanvas({ state, highlightedHtml, onRef, children }: CodePreviewCanvasProps) {
  const {
    backgroundType, bgPrimaryColor, bgSecondaryColor, bgSpeed, bgIntensity,
    windowChrome, windowTitle, padding, borderRadius, shadowStyle,
    refractionStrength, frost, browserUrl, fontFamily, fontSize, lineHeight,
  } = state;

  const glassAlpha = 0.88 + frost * 0.08;
  const blurPx = Math.round(20 + refractionStrength * 20);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {/* Background */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <AnimatedBackground
          type={backgroundType}
          primaryColor={bgPrimaryColor}
          secondaryColor={bgSecondaryColor}
          speed={bgSpeed}
          intensity={bgIntensity}
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      {/* Code window frame */}
      <div
        ref={onRef}
        style={{
          position: 'relative',
          zIndex: 1,
          borderRadius: `${borderRadius}px`,
          boxShadow: SHADOW_MAP[shadowStyle],
          overflow: 'hidden',
          background: `rgba(11, 12, 22, ${glassAlpha})`,
          backdropFilter: `blur(${blurPx}px) saturate(140%)`,
          WebkitBackdropFilter: `blur(${blurPx}px) saturate(140%)`,
          border: '1px solid rgba(255,255,255,0.09)',
          outline: '1px solid rgba(0,0,0,0.4)',
          outlineOffset: '-1px',
          maxWidth: '720px',
          width: '90%',
          minHeight: '200px',
        }}
      >
        {/* Title bar */}
        {windowChrome !== 'none' && (
          <div style={{
            display: 'flex', alignItems: 'center', padding: '11px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(0,0,0,0.25)',
            gap: '10px',
          }}>
            {windowChrome === 'macos' && <MacOsButtons />}
            {windowChrome === 'browser' && (
              <>
                <MacOsButtons />
                <div style={{
                  flex: 1, background: 'rgba(255,255,255,0.06)', borderRadius: '6px',
                  padding: '3px 10px', fontSize: '11px', color: 'var(--color-text-muted)',
                  fontFamily: 'var(--font-family-mono)', textAlign: 'center',
                }}>
                  {browserUrl}
                </div>
              </>
            )}
            {(windowChrome === 'macos' || windowChrome === 'windows') && (
              <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontFamily: 'var(--font-family-mono)', flex: windowChrome === 'macos' ? 1 : undefined, textAlign: 'center' }}>
                {windowTitle}
              </span>
            )}
            {windowChrome === 'windows' && <WindowsButtons />}
          </div>
        )}

        {/* Code content */}
        <div style={{ padding: `${padding}px` }}>
          {children || (
            <div
              style={{
                fontFamily,
                fontSize: `${fontSize}px`,
                lineHeight: `${lineHeight}`,
                whiteSpace: 'pre',
              }}
              dangerouslySetInnerHTML={{ __html: highlightedHtml }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

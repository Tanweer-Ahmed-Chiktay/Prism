'use client';

import clsx from 'clsx';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  refractionStrength?: number;
  frost?: number;
  tint?: string;
  padding?: string;
}

export function GlassPanel({
  children,
  className,
  style,
  refractionStrength = 0.4,
  frost = 0.1,
  tint: _tint = 'transparent',
  padding,
}: GlassPanelProps) {
  const blurPx = Math.round(16 + refractionStrength * 16);
  // Use CSS custom property for bg so it responds to light/dark theme
  // --glass-bg is set per-theme in globals.css
  void blurPx; // blur applied via className

  return (
    <div
      className={clsx('glass-panel', className)}
      style={{
        backdropFilter: `blur(${Math.round(16 + refractionStrength * 16)}px) saturate(${140 + frost * 40}%)`,
        WebkitBackdropFilter: `blur(${Math.round(16 + refractionStrength * 16)}px) saturate(${140 + frost * 40}%)`,
        // glass-panel class provides background: var(--glass-bg) and border
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        padding,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

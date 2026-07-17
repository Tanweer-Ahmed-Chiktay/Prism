'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AnimatedBackground } from '@/components/prism/AnimatedBackground';
import { GlassPanel } from '@/components/prism/GlassPanel';
import { PrismButton } from '@/components/prism/PrismButton';
import { ThemeToggle } from '@/components/prism/ThemeProvider';
import Link from 'next/link';

const TOOLS = [
  { id: 'code', icon: '✦', label: 'Code → Image', desc: 'Shiki-powered syntax highlighting, WebGL glass frames, 6 animated backgrounds. Export PNG at 3x.', path: '/code', color: '#8b5cf6' },
  { id: 'glass', icon: '◈', label: 'Glass UI', desc: 'Generate glassmorphic components. Live CSS, React, Tailwind and Figma variable output.', path: '/glass', color: '#6366f1' },
  { id: 'icons', icon: '⬡', label: 'Icon Maker', desc: 'App icons, favicons, OG images. Emoji, SVG upload, Iconify library. ZIP export for all platforms.', path: '/icons', color: '#06b6d4' },
  { id: 'theme', icon: '◉', label: 'Theme Studio', desc: 'Design VS Code syntax themes visually. WCAG contrast checks. Publish to the community gallery.', path: '/theme', color: '#10b981' },
];

function TiltCard({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('');

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = ref.current!.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const rx = Math.max(-8, Math.min(8, dy * -8));
    const ry = Math.max(-8, Math.min(8, dx * 8));
    setTransform(`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTransform('')}
      style={{ transform, transition: transform ? 'none' : 'transform 0.5s ease', ...style }}
    >
      {children}
    </div>
  );
}

export default function HomePage() {
  return (
    <div style={{ background: 'var(--color-bg-base)', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* Nav — always dark so it reads over the aurora hero */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', padding: '14px 32px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(12px)',
        background: 'rgba(7, 8, 15, 0.88)',
      }}>
        <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.03em', color: '#ffffff', whiteSpace: 'nowrap' }}>
          ✦ Prism
        </span>
        <div style={{ display: 'flex', gap: '2px', marginLeft: 'auto', alignItems: 'center', flexWrap: 'nowrap' }}>
          {TOOLS.map(t => (
            <Link key={t.id} href={t.path} style={{ color: 'rgba(255,255,255,0.72)', fontSize: '13px', padding: '5px 10px', borderRadius: 'var(--radius-pill)', textDecoration: 'none', whiteSpace: 'nowrap' }}>
              {t.label}
            </Link>
          ))}
          <Link href="/gallery">
            <PrismButton variant="secondary" style={{ padding: '6px 16px', fontSize: '13px' }}>Gallery</PrismButton>
          </Link>
          <ThemeToggle />
        </div>
      </nav>

      {/* Hero */}
      <section style={{ position: 'relative', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <AnimatedBackground type="aurora" primaryColor="#8b5cf6" secondaryColor="#06b6d4" speed={0.6} intensity={0.85} style={{ width: '100%', height: '100%' }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(7,8,15,0.45)' }} />

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '80px 24px 0' }}>
          <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <h1
              className="text-chromatic"
              data-text="Prism"
              style={{ fontSize: 'clamp(72px, 12vw, 140px)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 0.9, margin: '0 0 24px', color: 'var(--color-text-primary)' }}
            >
              Prism
            </h1>
            <p style={{ fontSize: 'clamp(16px, 2vw, 22px)', color: 'rgba(255,255,255,0.82)', maxWidth: '540px', margin: '0 auto 40px', fontWeight: 400, lineHeight: 1.5 }}>
              The code image tool that actually ships good assets.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/code">
                <PrismButton variant="primary" style={{ fontSize: '15px', padding: '12px 28px' }}>Open Tool →</PrismButton>
              </Link>
              <Link href="/gallery">
                <PrismButton variant="secondary" style={{ fontSize: '15px', padding: '12px 28px' }}>Browse Community</PrismButton>
              </Link>
            </div>
          </motion.div>

          {/* Floating demo code window */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ marginTop: '60px' }}
          >
            <TiltCard style={{ display: 'inline-block' }}>
              {/* Hero code card is always dark so the syntax colours pop */}
              <div style={{ textAlign: 'left', overflow: 'hidden', minWidth: '440px', maxWidth: '560px', borderRadius: 'var(--radius-lg)', background: 'rgba(10,11,20,0.88)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 8px 24px rgba(0,0,0,0.4)', backdropFilter: 'blur(20px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  {['#ff5f56','#ffbd2e','#27c93f'].map((c,i) => <div key={i} style={{ width:'10px',height:'10px',borderRadius:'50%',background:c }} />)}
                  <span style={{ marginLeft: '8px', fontSize: '11px', color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-family-mono)' }}>index.ts</span>
                </div>
                <pre style={{ margin: 0, padding: '20px 24px', fontFamily: 'var(--font-family-mono)', fontSize: '13px', lineHeight: 1.65, color: '#e6e8f0', overflowX: 'auto' }}>
                  <code>{`async function `}<span style={{color:'#06b6d4'}}>createBeautifulImage</span>{`(code: string) {
  const frame = await `}<span style={{color:'#06b6d4'}}>Prism</span>{`.render({
    code, background: `}<span style={{color:'#10b981'}}>{`'aurora'`}</span>{`,
    glass: { refraction: `}<span style={{color:'#f97316'}}>0.6</span>{` }
  });
  return frame.`}<span style={{color:'#06b6d4'}}>export</span>{`({ scale: `}<span style={{color:'#f97316'}}>3</span>{` });
}`}</code>
                </pre>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      {/* Tools grid */}
      <section style={{ padding: '100px 48px', maxWidth: '1100px', margin: '0 auto' }}>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <h2 style={{ fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '12px' }}>
            Four tools. One <span className="gradient-text">design language.</span>
          </h2>
          <p style={{ fontSize: '17px', color: 'var(--color-text-secondary)', marginBottom: '52px', maxWidth: '520px' }}>
            Every tool shares the same glass shader, procedural backgrounds, and export pipeline.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {TOOLS.map((tool, i) => (
            <motion.div key={tool.id} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }}>
              <Link href={tool.path} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
                <GlassPanel style={{ padding: '28px 24px', height: '100%', cursor: 'pointer' }}>
                  <div style={{ fontSize: '26px', marginBottom: '14px', color: tool.color }}>{tool.icon}</div>
                  <div style={{ fontSize: '17px', fontWeight: 700, marginBottom: '8px', color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>{tool.label}</div>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: '0 0 16px' }}>{tool.desc}</p>
                  <div style={{ fontSize: '12px', color: tool.color, fontWeight: 600 }}>Open →</div>
                </GlassPanel>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Glass showcase */}
      <section style={{ padding: '80px 48px', background: 'var(--color-bg-surface)', borderTop: '1px solid var(--color-border-subtle)', borderBottom: '1px solid var(--color-border-subtle)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '60px', flexWrap: 'wrap' }}>
          <motion.div style={{ flex: '1', minWidth: '300px' }} initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h3 style={{ fontSize: 'clamp(24px,4vw,36px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '16px' }}>
              Real-time<br /><span className="gradient-text">WebGL glass</span>
            </h3>
            <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
              Screen-space refraction, chromatic aberration, Fresnel-based frost — rendered live with custom GLSL shaders. Not a CSS filter. Actual geometry with a ray-cast background texture and blue-noise dithering.
            </p>
            <div style={{ marginTop: '24px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['Refraction', 'Frost', 'Chromatic AB', 'Edge Glow'].map(tag => (
                <span key={tag} style={{ fontSize: '11px', fontWeight: 600, padding: '4px 10px', borderRadius: 'var(--radius-pill)', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)', color: 'var(--color-accent-from)' }}>
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div style={{ flex: '1', minWidth: '300px', position: 'relative', height: '280px', borderRadius: '16px', overflow: 'hidden' }} initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <AnimatedBackground type="crystal" primaryColor="#6366f1" secondaryColor="#8b5cf6" speed={0.4} intensity={0.9} style={{ width: '100%', height: '100%' }} />
            <div style={{ position: 'absolute', inset: '20%', borderRadius: '12px', background: 'rgba(14,15,26,0.65)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '36px', color: 'rgba(255,255,255,0.5)' }}>◈</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '40px 48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-border-subtle)' }}>
        <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-muted)' }}>✦ Prism</span>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <kbd style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '4px', border: '1px solid var(--color-border-default)', color: 'var(--color-text-muted)' }}>⌘K</kbd>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Command palette</span>
        </div>
      </footer>
    </div>
  );
}

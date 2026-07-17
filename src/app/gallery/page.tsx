'use client';

// TODO: Replace MOCK_PRESETS with Supabase query:
// const { data } = await supabase.from('prism_presets').select('*').eq('is_public', true).order('like_count', { ascending: false });

import { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassPanel } from '@/components/prism/GlassPanel';
import Link from 'next/link';

type Tool = 'all' | 'code-image' | 'glass-ui' | 'icon' | 'theme';

interface Preset {
  id: string;
  tool: Tool;
  name: string;
  author: string;
  likes: number;
  bgColor: string;
  accentColor: string;
  emoji: string;
}

const MOCK_PRESETS: Preset[] = [
  { id: '1', tool: 'code-image', name: 'Aurora Dark', author: 'tanweer', likes: 142, bgColor: '#1a0533', accentColor: '#8b5cf6', emoji: '🌌' },
  { id: '2', tool: 'glass-ui', name: 'Frost Card', author: 'prism_team', likes: 98, bgColor: '#0a1628', accentColor: '#06b6d4', emoji: '◈' },
  { id: '3', tool: 'icon', name: 'Rocket Purple', author: 'design_co', likes: 76, bgColor: '#1e0a3c', accentColor: '#a78bfa', emoji: '🚀' },
  { id: '4', tool: 'theme', name: 'Prism Dark', author: 'tanweer', likes: 203, bgColor: '#07080f', accentColor: '#6366f1', emoji: '◉' },
  { id: '5', tool: 'code-image', name: 'Crystal Mesh', author: 'syntaxlabs', likes: 67, bgColor: '#0d1117', accentColor: '#10b981', emoji: '⬡' },
  { id: '6', tool: 'glass-ui', name: 'Void Modal', author: 'ux_ghost', likes: 54, bgColor: '#030408', accentColor: '#8b5cf6', emoji: '✦' },
  { id: '7', tool: 'code-image', name: 'Liquid Sunset', author: 'shader_witch', likes: 189, bgColor: '#1a0a0a', accentColor: '#f97316', emoji: '🌊' },
  { id: '8', tool: 'theme', name: 'Nord Glass', author: 'nordic_ui', likes: 134, bgColor: '#2e3440', accentColor: '#88c0d0', emoji: '❄' },
  { id: '9', tool: 'icon', name: 'Fire Gradient', author: 'iconista', likes: 89, bgColor: '#1a0500', accentColor: '#f59e0b', emoji: '🔥' },
  { id: '10', tool: 'code-image', name: 'Void Stars', author: 'cosmicdev', likes: 244, bgColor: '#010108', accentColor: '#818cf8', emoji: '✦' },
  { id: '11', tool: 'glass-ui', name: 'Iridescent NavBar', author: 'glass_co', likes: 71, bgColor: '#0a0a1a', accentColor: '#d946ef', emoji: '◈' },
  { id: '12', tool: 'theme', name: 'Monokai Reborn', author: 'colorthief', likes: 161, bgColor: '#272822', accentColor: '#a6e22e', emoji: '◉' },
];

const TOOL_LABELS: Record<Tool, string> = {
  'all': 'All',
  'code-image': 'Code Images',
  'glass-ui': 'Glass UI',
  'icon': 'Icons',
  'theme': 'Themes',
};

type SortBy = 'likes' | 'recent' | 'forks';

export default function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState<Tool>('all');
  const [sortBy, setSortBy] = useState<SortBy>('likes');
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>(
    Object.fromEntries(MOCK_PRESETS.map(p => [p.id, p.likes]))
  );

  const filtered = MOCK_PRESETS
    .filter(p => activeFilter === 'all' || p.tool === activeFilter)
    .sort((a, b) => sortBy === 'likes' ? likeCounts[b.id] - likeCounts[a.id] : 0);

  function toggleLike(id: string) {
    setLikedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setLikeCounts(c => ({ ...c, [id]: c[id] - 1 }));
      } else {
        next.add(id);
        setLikeCounts(c => ({ ...c, [id]: c[id] + 1 }));
      }
      return next;
      // TODO: Sync to Supabase:
      // supabase.from('prism_preset_likes').upsert({ preset_id: id, user_id: session.user.id })
    });
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-base)' }}>
      {/* Nav */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', alignItems: 'center', padding: '14px 32px', borderBottom: '1px solid var(--color-border-subtle)', background: 'rgba(7,8,15,0.85)', backdropFilter: 'blur(12px)' }}>
        <Link href="/" style={{ textDecoration: 'none', fontWeight: 800, fontSize: '18px', color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>✦ Prism</Link>
        <span style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginLeft: '12px' }}>/ Gallery</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <Link href="/code">
            <button style={{ padding: '6px 16px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--color-border-default)', background: 'var(--color-bg-elevated)', color: 'var(--color-text-secondary)', fontSize: '13px', cursor: 'pointer' }}>
              ✦ Open Tool
            </button>
          </Link>
        </div>
      </nav>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 32px' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '40px', fontWeight: 900, letterSpacing: '-0.03em', margin: '0 0 8px' }}>Community</h1>
          <p style={{ fontSize: '16px', color: 'var(--color-text-secondary)', margin: 0 }}>
            Public presets from the Prism community. Click to remix.
          </p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '32px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: 'var(--color-bg-elevated)', borderRadius: 'var(--radius-pill)', padding: '3px', gap: '2px', border: '1px solid var(--color-border-subtle)' }}>
            {(Object.keys(TOOL_LABELS) as Tool[]).map(f => (
              <button key={f} onClick={() => setActiveFilter(f)}
                style={{ padding: '5px 14px', borderRadius: 'var(--radius-pill)', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 600, fontFamily: 'var(--font-family-base)', background: activeFilter === f ? 'linear-gradient(135deg, var(--color-accent-from), var(--color-accent-to))' : 'transparent', color: activeFilter === f ? '#fff' : 'var(--color-text-muted)', transition: 'all 0.15s' }}>
                {TOOL_LABELS[f]}
              </button>
            ))}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
            {(['likes','recent'] as SortBy[]).map(s => (
              <button key={s} onClick={() => setSortBy(s)}
                style={{ padding: '5px 12px', borderRadius: 'var(--radius-pill)', border: '1px solid', borderColor: sortBy === s ? 'var(--color-accent-from)' : 'var(--color-border-subtle)', background: sortBy === s ? 'rgba(139,92,246,0.12)' : 'transparent', color: sortBy === s ? 'var(--color-accent-from)' : 'var(--color-text-muted)', fontSize: '12px', cursor: 'pointer', fontWeight: 500, textTransform: 'capitalize' }}>
                {s === 'likes' ? '♥ Most Liked' : '↻ Recent'}
              </button>
            ))}
          </div>
        </div>

        {/* Masonry grid */}
        <div style={{ columns: '3', columnGap: '16px' }}>
          {filtered.map((preset, i) => (
            <motion.div key={preset.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              style={{ breakInside: 'avoid', marginBottom: '16px' }}
            >
              <GlassPanel style={{ overflow: 'hidden', cursor: 'pointer' }}>
                {/* Preview area */}
                <div style={{ height: `${140 + (i % 3) * 40}px`, background: `linear-gradient(135deg, ${preset.bgColor}, ${preset.accentColor}20)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', position: 'relative' }}>
                  <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 30% 40%, ${preset.accentColor}30, transparent 60%)` }} />
                  <span style={{ position: 'relative', zIndex: 1 }}>{preset.emoji}</span>

                  <span style={{ position: 'absolute', top: '8px', right: '8px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', padding: '3px 8px', borderRadius: 'var(--radius-pill)', background: 'rgba(0,0,0,0.5)', color: preset.accentColor, backdropFilter: 'blur(4px)' }}>
                    {TOOL_LABELS[preset.tool]}
                  </span>
                </div>

                {/* Info */}
                <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>{preset.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>by {preset.author}</div>
                  </div>
                  <button
                    onClick={() => toggleLike(preset.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: 'var(--radius-pill)', border: '1px solid', borderColor: likedIds.has(preset.id) ? '#ef4444' : 'var(--color-border-subtle)', background: likedIds.has(preset.id) ? 'rgba(239,68,68,0.12)' : 'transparent', color: likedIds.has(preset.id) ? '#ef4444' : 'var(--color-text-muted)', fontSize: '12px', cursor: 'pointer', transition: 'all 0.15s' }}>
                    {likedIds.has(preset.id) ? '♥' : '♡'} {likeCounts[preset.id]}
                  </button>
                  <Link href={`/code?remix=${preset.id}`}>
                    <button style={{ padding: '4px 10px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--color-border-subtle)', background: 'transparent', color: 'var(--color-text-muted)', fontSize: '12px', cursor: 'pointer' }}>
                      Remix
                    </button>
                  </Link>
                </div>
              </GlassPanel>
            </motion.div>
          ))}
        </div>

        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)', fontSize: '13px' }}>
          {/* TODO: Infinite scroll via Supabase cursor pagination */}
          Showing {filtered.length} of {filtered.length} presets
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useRouter } from 'next/navigation';

interface Command {
  id: string;
  label: string;
  description: string;
  path: string;
  icon: string;
}

const COMMANDS: Command[] = [
  { id: 'code', label: 'Code → Image', description: 'Create beautiful code screenshots', path: '/code', icon: '✦' },
  { id: 'glass', label: 'Glass UI Generator', description: 'Generate glass morphic components', path: '/glass', icon: '◈' },
  { id: 'icons', label: 'Icon Maker', description: 'Create icons for all platforms', path: '/icons', icon: '⬡' },
  { id: 'theme', label: 'Theme Studio', description: 'Design VS Code syntax themes', path: '/theme', icon: '◉' },
  { id: 'gallery', label: 'Gallery', description: 'Browse community presets', path: '/gallery', icon: '⊞' },
];

function fuzzyMatch(query: string, text: string): boolean {
  query = query.toLowerCase();
  text = text.toLowerCase();
  let qi = 0;
  for (let i = 0; i < text.length && qi < query.length; i++) {
    if (text[i] === query[qi]) qi++;
  }
  return qi === query.length;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const router = useRouter();

  const filtered = query
    ? COMMANDS.filter(c => fuzzyMatch(query, c.label) || fuzzyMatch(query, c.description))
    : COMMANDS;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(v => !v);
        setQuery('');
        setSelected(0);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const navigate = useCallback((path: string) => {
    setOpen(false);
    router.push(path);
  }, [router]);

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'j') {
      setSelected(s => Math.min(s + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp' || e.key === 'k') {
      setSelected(s => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && filtered[selected]) {
      navigate(filtered[selected].path);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay style={{
          position: 'fixed', inset: 0, zIndex: 9998,
          background: 'rgba(7,8,15,0.7)',
          backdropFilter: 'blur(4px)',
          animation: 'fadeIn 0.1s ease',
        }} />
        <Dialog.Content
          onKeyDown={handleKey}
          style={{
            position: 'fixed', top: '22%', left: '50%', zIndex: 9999,
            transform: 'translateX(-50%)',
            width: '560px', maxWidth: '90vw',
            background: 'var(--color-bg-elevated)',
            border: '1px solid var(--color-border-strong)',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-float)',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--color-border-subtle)' }}>
            <span style={{ color: 'var(--color-text-muted)', marginRight: '10px', fontSize: '16px' }}>⌕</span>
            <input
              autoFocus
              value={query}
              onChange={e => { setQuery(e.target.value); setSelected(0); }}
              placeholder="Search tools…"
              style={{
                flex: 1, background: 'none', border: 'none', outline: 'none',
                color: 'var(--color-text-primary)', fontSize: '15px',
                fontFamily: 'var(--font-family-base)',
              }}
            />
            <kbd style={{ fontSize: '11px', color: 'var(--color-text-muted)', border: '1px solid var(--color-border-default)', borderRadius: '4px', padding: '2px 6px' }}>ESC</kbd>
          </div>

          <div style={{ padding: '8px', maxHeight: '340px', overflowY: 'auto' }}>
            {filtered.length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '13px' }}>
                No results for &ldquo;{query}&rdquo;
              </div>
            )}
            {filtered.map((cmd, i) => (
              <button
                key={cmd.id}
                onClick={() => navigate(cmd.path)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 12px', borderRadius: 'var(--radius-md)',
                  background: i === selected ? 'var(--color-bg-overlay)' : 'transparent',
                  border: 'none', cursor: 'pointer', textAlign: 'left',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={() => setSelected(i)}
              >
                <span style={{ fontSize: '18px', width: '28px', textAlign: 'center' }}>{cmd.icon}</span>
                <div>
                  <div style={{ color: 'var(--color-text-primary)', fontSize: '14px', fontWeight: 500 }}>{cmd.label}</div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '12px' }}>{cmd.description}</div>
                </div>
              </button>
            ))}
          </div>

          <div style={{ padding: '8px 16px', borderTop: '1px solid var(--color-border-subtle)', display: 'flex', gap: '16px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
            <span>↑↓ navigate</span>
            <span>↵ open</span>
            <span>ESC close</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

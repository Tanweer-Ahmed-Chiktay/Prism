'use client';

import * as Slider from '@radix-ui/react-slider';
import * as Switch from '@radix-ui/react-switch';
import * as Select from '@radix-ui/react-select';
import { useEditorStore } from '@/store/editorStore';
import type { BackgroundType } from '@/components/prism/AnimatedBackground';
import type { WindowChrome, FontFamily, ShadowStyle } from '@/store/editorStore';
import { ThemeToggle } from '@/components/prism/ThemeProvider';

const LANGUAGES = ['typescript','javascript','python','rust','go','java','c','cpp','csharp','ruby','php','swift','kotlin','css','html','json','yaml','sql','bash','markdown'];
const THEMES = ['github-dark','github-light','dracula','nord','one-dark-pro','solarized-dark','monokai','vitesse-dark'];
const FONTS: FontFamily[] = ['monospace', 'Menlo', 'Courier New'];
const BG_TYPES: { type: BackgroundType; label: string; emoji: string }[] = [
  { type: 'aurora', label: 'Aurora', emoji: '🌌' },
  { type: 'mesh', label: 'Mesh', emoji: '◈' },
  { type: 'void', label: 'Void', emoji: '✦' },
  { type: 'liquid', label: 'Liquid', emoji: '◉' },
  { type: 'crystal', label: 'Crystal', emoji: '⬡' },
  { type: 'flat', label: 'Flat', emoji: '▪' },
];
const WINDOW_CHROMES: { value: WindowChrome; label: string }[] = [
  { value: 'macos', label: 'macOS' },
  { value: 'windows', label: 'Windows' },
  { value: 'browser', label: 'Browser' },
  { value: 'none', label: 'None' },
];
const SHADOWS: { value: ShadowStyle; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'soft', label: 'Soft' },
  { value: 'hard', label: 'Hard' },
  { value: 'float', label: 'Float' },
];
const PADDINGS = [16, 32, 48, 64];

function Label({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>{children}</div>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ borderBottom: '1px solid var(--color-border-subtle)', padding: '16px' }}>
      <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-secondary)', marginBottom: '12px' }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>{children}</div>
    </div>
  );
}

function SliderRow({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{label}</span>
        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{value}</span>
      </div>
      <Slider.Root
        min={min} max={max} step={step} value={[value]}
        onValueChange={([v]) => onChange(v)}
        style={{ position: 'relative', display: 'flex', alignItems: 'center', height: '16px' }}
      >
        <Slider.Track style={{ flex: 1, height: '3px', background: 'var(--color-border-strong)', borderRadius: '2px', position: 'relative' }}>
          <Slider.Range style={{ position: 'absolute', height: '100%', borderRadius: '2px', background: 'linear-gradient(90deg, var(--color-accent-from), var(--color-accent-to))' }} />
        </Slider.Track>
        <Slider.Thumb style={{ display: 'block', width: '14px', height: '14px', borderRadius: '50%', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.5)', cursor: 'pointer', outline: 'none' }} />
      </Slider.Root>
    </div>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <input type="color" value={value} onChange={e => onChange(e.target.value)}
        style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid var(--color-border-default)', cursor: 'pointer', padding: '2px', background: 'var(--color-bg-overlay)' }} />
      <span style={{ fontSize: '12px', color: 'var(--color-text-primary)', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginLeft: 'auto', fontFamily: 'var(--font-family-mono)' }}>{value}</span>
    </div>
  );
}

function SegmentedControl<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div style={{ display: 'flex', background: 'var(--color-bg-base)', borderRadius: 'var(--radius-md)', padding: '2px', gap: '2px' }}>
      {options.map(opt => (
        <button key={opt.value} onClick={() => onChange(opt.value)}
          style={{
            flex: 1, padding: '5px 4px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
            fontSize: '11px', fontWeight: 500, fontFamily: 'var(--font-family-base)',
            background: value === opt.value ? 'var(--color-bg-elevated)' : 'transparent',
            color: value === opt.value ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
            transition: 'all 0.1s',
          }}>
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function SelectInput<T extends string>({ value, options, onChange }: { value: T; options: string[]; onChange: (v: T) => void }) {
  return (
    <Select.Root value={value} onValueChange={v => onChange(v as T)}>
      <Select.Trigger style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', padding: '7px 10px', borderRadius: 'var(--radius-md)',
        background: 'var(--color-bg-overlay)', border: '1px solid var(--color-border-subtle)',
        color: 'var(--color-text-primary)', fontSize: '12px', cursor: 'pointer',
        fontFamily: 'var(--font-family-base)',
      }}>
        <Select.Value />
        <Select.Icon style={{ color: 'var(--color-text-muted)' }}>▾</Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content style={{
          background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border-default)',
          borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 9999, overflow: 'hidden',
        }}>
          <Select.Viewport style={{ padding: '4px' }}>
            {options.map(opt => (
              <Select.Item key={opt} value={opt} style={{
                padding: '7px 10px', cursor: 'pointer', fontSize: '12px', borderRadius: 'var(--radius-sm)',
                color: 'var(--color-text-primary)', outline: 'none',
              }}>
                <Select.ItemText>{opt}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function ControlsSidebar() {
  const store = useEditorStore();

  return (
    <div style={{
      width: '300px', flexShrink: 0, height: '100%', overflowY: 'auto',
      background: 'var(--color-bg-surface)', borderRight: '1px solid var(--color-border-subtle)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--color-border-subtle)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '16px', color: 'var(--color-accent-from)' }}>✦</span>
        <a href="/" style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-text-primary)', textDecoration: 'none', letterSpacing: '-0.01em' }}>Prism</a>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ThemeToggle style={{ width: '30px', height: '30px', fontSize: '13px' }} />
        </div>
      </div>

      {/* Background */}
      <Section title="Background">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
          {BG_TYPES.map(({ type, label, emoji }) => (
            <button key={type} onClick={() => store.setBackgroundType(type)}
              style={{
                padding: '8px 4px', borderRadius: 'var(--radius-md)', border: '1px solid',
                borderColor: store.backgroundType === type ? 'var(--color-accent-from)' : 'var(--color-border-subtle)',
                background: store.backgroundType === type ? 'rgba(139,92,246,0.1)' : 'var(--color-bg-overlay)',
                cursor: 'pointer', color: 'var(--color-text-primary)', fontSize: '11px', fontWeight: 500,
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
              }}>
              <span style={{ fontSize: '16px' }}>{emoji}</span>
              {label}
            </button>
          ))}
        </div>
        <ColorInput label="Primary" value={store.bgPrimaryColor} onChange={store.setBgPrimaryColor} />
        <ColorInput label="Secondary" value={store.bgSecondaryColor} onChange={store.setBgSecondaryColor} />
        <SliderRow label="Speed" value={store.bgSpeed} min={0} max={3} step={0.1} onChange={store.setBgSpeed} />
        <SliderRow label="Intensity" value={store.bgIntensity} min={0.2} max={2} step={0.1} onChange={store.setBgIntensity} />
      </Section>

      {/* Code */}
      <Section title="Code">
        <div>
          <Label>Language</Label>
          <SelectInput value={store.language} options={LANGUAGES} onChange={store.setLanguage} />
        </div>
        <div>
          <Label>Theme</Label>
          <SelectInput value={store.theme} options={THEMES} onChange={store.setTheme} />
        </div>
        <div>
          <Label>Font</Label>
          <SelectInput value={store.fontFamily} options={FONTS} onChange={(v) => store.setFontFamily(v as FontFamily)} />
        </div>
        <SliderRow label="Font Size" value={store.fontSize} min={12} max={18} step={1} onChange={store.setFontSize} />
        <SliderRow label="Line Height" value={store.lineHeight} min={1.2} max={2.0} step={0.1} onChange={store.setLineHeight} />
      </Section>

      {/* Layout */}
      <Section title="Layout">
        <div>
          <Label>Padding</Label>
          <div style={{ display: 'flex', gap: '6px' }}>
            {PADDINGS.map(p => (
              <button key={p} onClick={() => store.setPadding(p)}
                style={{
                  flex: 1, padding: '5px', borderRadius: 'var(--radius-sm)', border: '1px solid',
                  borderColor: store.padding === p ? 'var(--color-accent-from)' : 'var(--color-border-subtle)',
                  background: store.padding === p ? 'rgba(139,92,246,0.1)' : 'var(--color-bg-overlay)',
                  color: 'var(--color-text-secondary)', fontSize: '11px', cursor: 'pointer',
                }}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <SliderRow label="Border Radius" value={store.borderRadius} min={0} max={24} step={1} onChange={store.setBorderRadius} />
        <div>
          <Label>Shadow</Label>
          <SegmentedControl options={SHADOWS} value={store.shadowStyle} onChange={store.setShadowStyle} />
        </div>
      </Section>

      {/* Window */}
      <Section title="Window">
        <div>
          <Label>Chrome</Label>
          <SegmentedControl options={WINDOW_CHROMES} value={store.windowChrome} onChange={store.setWindowChrome} />
        </div>
        <div>
          <input
            value={store.windowTitle}
            onChange={e => store.setWindowTitle(e.target.value)}
            placeholder="File name"
            style={{
              width: '100%', padding: '7px 10px', borderRadius: 'var(--radius-md)',
              background: 'var(--color-bg-overlay)', border: '1px solid var(--color-border-subtle)',
              color: 'var(--color-text-primary)', fontSize: '12px', outline: 'none',
              fontFamily: 'var(--font-family-base)',
            }}
          />
        </div>
        {store.windowChrome === 'browser' && (
          <input
            value={store.browserUrl}
            onChange={e => store.setBrowserUrl(e.target.value)}
            placeholder="https://..."
            style={{
              width: '100%', padding: '7px 10px', borderRadius: 'var(--radius-md)',
              background: 'var(--color-bg-overlay)', border: '1px solid var(--color-border-subtle)',
              color: 'var(--color-text-muted)', fontSize: '11px', outline: 'none',
              fontFamily: 'var(--font-family-mono)',
            }}
          />
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Line Numbers</span>
          <Switch.Root
            checked={store.showLineNumbers}
            onCheckedChange={store.setShowLineNumbers}
            style={{
              width: '36px', height: '20px', borderRadius: '10px', position: 'relative', cursor: 'pointer',
              background: store.showLineNumbers ? 'var(--color-accent-from)' : 'var(--color-border-strong)',
              border: 'none', transition: 'background 0.2s',
            }}
          >
            <Switch.Thumb style={{
              display: 'block', width: '14px', height: '14px', borderRadius: '50%', background: '#fff',
              position: 'absolute', top: '3px',
              left: store.showLineNumbers ? '19px' : '3px',
              transition: 'left 0.2s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
            }} />
          </Switch.Root>
        </div>
      </Section>

      {/* Glass */}
      <Section title="Glass FX">
        <SliderRow label="Refraction" value={store.refractionStrength} min={0} max={1} step={0.05} onChange={store.setRefractionStrength} />
        <SliderRow label="Chromatic AB" value={store.chromaticAberration} min={0} max={1} step={0.05} onChange={store.setChromaticAberration} />
        <SliderRow label="Frost" value={store.frost} min={0} max={1} step={0.05} onChange={store.setFrost} />
        <ColorInput label="Tint" value={store.glassTint === 'transparent' ? '#000000' : store.glassTint} onChange={store.setGlassTint} />
      </Section>
    </div>
  );
}

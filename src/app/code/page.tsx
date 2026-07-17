'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { ControlsSidebar } from '@/components/prism/ControlsSidebar';
import { CodePreviewCanvas } from '@/components/prism/CodePreviewCanvas';
import { ExportPanel } from '@/components/prism/ExportPanel';
import { ThemeToggle } from '@/components/prism/ThemeProvider';

async function highlight(code: string, lang: string, theme: string): Promise<string> {
  const { codeToHtml, bundledLanguages, bundledThemes } = await import('shiki');
  try {
    const safeLang = lang in bundledLanguages ? lang : 'text';
    const safeTheme = theme in bundledThemes ? theme : 'github-dark';
    const html = await codeToHtml(code, {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      lang: safeLang as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      theme: safeTheme as any,
    });
    const match = html.match(/<code[^>]*>([\s\S]*?)<\/code>/);
    return match ? match[1] : html;
  } catch {
    return code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

/**
 * Uncontrolled code editor: the contenteditable is set once on mount (initialCode),
 * then the DOM owns the content. onInput syncs to the store. We never write back
 * from store → DOM so the cursor position is preserved on every keystroke.
 *
 * When language/theme changes the highlight layer updates (aria-hidden) while
 * the editable layer stays untouched.
 */
function InlineCodeEditor({
  initialCode,
  onCodeChange,
  highlightedHtml,
  fontFamily,
  fontSize,
  lineHeight,
}: {
  initialCode: string;
  onCodeChange: (code: string) => void;
  highlightedHtml: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
}) {
  const editableRef = useRef<HTMLDivElement>(null);
  const initialised = useRef(false);

  // Set initial content once only — never update from React after that
  useEffect(() => {
    if (editableRef.current && !initialised.current) {
      editableRef.current.innerText = initialCode;
      initialised.current = true;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const monoStyle: React.CSSProperties = {
    fontFamily,
    fontSize: `${fontSize}px`,
    lineHeight: `${lineHeight}`,
    whiteSpace: 'pre',
    wordBreak: 'normal',
    overflowWrap: 'normal',
  };

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Tab') {
      e.preventDefault();
      // Insert 2 spaces at caret position without resetting cursor
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      range.deleteContents();
      const spaces = document.createTextNode('  ');
      range.insertNode(spaces);
      range.setStartAfter(spaces);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      onCodeChange(editableRef.current?.innerText ?? '');
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Highlight layer — pointer-events:none so clicks fall through to the editable */}
      <div
        aria-hidden
        style={{ ...monoStyle, position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none', userSelect: 'none' }}
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      />
      {/* Editable layer — transparent text so highlight shows through, but caret visible */}
      <div
        ref={editableRef}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        onInput={e => onCodeChange(e.currentTarget.innerText)}
        onKeyDown={handleKeyDown}
        style={{
          ...monoStyle,
          position: 'relative',
          color: 'transparent',
          caretColor: '#a78bfa',
          outline: 'none',
          minWidth: '400px',
          minHeight: '80px',
          cursor: 'text',
        }}
      />
    </div>
  );
}

export default function CodePage() {
  const store = useEditorStore();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [highlightedHtml, setHighlightedHtml] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    store.loadFromUrl();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const doHighlight = useCallback(async () => {
    const html = await highlight(store.code, store.language, store.theme);
    setHighlightedHtml(html);
  }, [store.code, store.language, store.theme]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(doHighlight, 150);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [doHighlight]);

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--color-bg-base)', overflow: 'hidden' }}>
      <ControlsSidebar />

      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {/* Theme toggle — top right of canvas */}
        <div style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 10 }}>
          <ThemeToggle />
        </div>

        <CodePreviewCanvas
          state={store}
          highlightedHtml={highlightedHtml}
          onRef={el => { frameRef.current = el; }}
        >
          <InlineCodeEditor
            initialCode={store.code}
            onCodeChange={store.setCode}
            highlightedHtml={highlightedHtml}
            fontFamily={store.fontFamily}
            fontSize={store.fontSize}
            lineHeight={store.lineHeight}
          />
        </CodePreviewCanvas>
      </div>

      <ExportPanel frameRef={frameRef as React.RefObject<HTMLDivElement>} />
    </div>
  );
}

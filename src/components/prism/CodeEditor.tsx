'use client';

import { useRef, useEffect, useState, useCallback } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  highlightedHtml: string;
  fontSize: number;
  fontFamily: string;
  lineHeight: number;
  showLineNumbers: boolean;
}

export function CodeEditor({
  value,
  onChange,
  highlightedHtml,
  fontSize,
  fontFamily,
  lineHeight,
  showLineNumbers,
}: CodeEditorProps) {
  const editableRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lineNumRef = useRef<HTMLDivElement>(null);
  const [lineCount, setLineCount] = useState(1);

  // Keep line count in sync
  useEffect(() => {
    setLineCount(value.split('\n').length);
  }, [value]);

  // Sync scroll between editor and line numbers
  const handleScroll = useCallback(() => {
    if (lineNumRef.current && scrollRef.current) {
      lineNumRef.current.scrollTop = scrollRef.current.scrollTop;
    }
  }, []);

  // Handle keydown for tab and bracket auto-close
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand('insertText', false, '  ');
      return;
    }
    const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
    if (pairs[e.key]) {
      e.preventDefault();
      document.execCommand('insertText', false, e.key + pairs[e.key]);
      // Move cursor back one
      const sel = window.getSelection();
      if (sel && sel.rangeCount) {
        const range = sel.getRangeAt(0);
        range.setStart(range.startContainer, range.startOffset - 1);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }, []);

  const handleInput = useCallback((e: React.FormEvent<HTMLDivElement>) => {
    const text = e.currentTarget.innerText;
    onChange(text);
  }, [onChange]);

  const monoStyle: React.CSSProperties = {
    fontFamily,
    fontSize: `${fontSize}px`,
    lineHeight: `${lineHeight}`,
    tabSize: 2,
  };

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {showLineNumbers && (
        <div
          ref={lineNumRef}
          style={{
            ...monoStyle,
            padding: '0 12px 0 0',
            color: 'var(--color-text-muted)',
            textAlign: 'right',
            userSelect: 'none',
            overflowY: 'hidden',
            flexShrink: 0,
            minWidth: '36px',
          }}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
      )}

      <div ref={scrollRef} style={{ position: 'relative', flex: 1, overflow: 'auto' }} onScroll={handleScroll}>
        {/* Syntax highlighted layer (visual) */}
        <div
          aria-hidden
          style={{
            ...monoStyle,
            position: 'absolute',
            top: 0, left: 0,
            width: '100%',
            pointerEvents: 'none',
            whiteSpace: 'pre',
          }}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
        {/* Editable transparent layer */}
        <div
          ref={editableRef}
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          style={{
            ...monoStyle,
            position: 'relative',
            outline: 'none',
            caretColor: 'var(--color-accent-from)',
            color: 'transparent',
            whiteSpace: 'pre',
            minHeight: '100%',
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

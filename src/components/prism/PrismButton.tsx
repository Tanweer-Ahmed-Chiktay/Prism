'use client';

import { useRef, useState } from 'react';
import clsx from 'clsx';
import { useSpring } from '@/hooks/useSpring';

type Variant = 'primary' | 'secondary' | 'ghost' | 'pill';

interface PrismButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  stiffness?: number;
  damping?: number;
  children: React.ReactNode;
}

export function PrismButton({
  variant = 'secondary',
  stiffness = 400,
  damping = 18,
  className,
  children,
  style,
  ...props
}: PrismButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [scale, setScale] = useState(1);
  const [lift, setLift] = useState(0);
  const scaleSpring = useSpring({ stiffness, damping });
  const liftSpring = useSpring({ stiffness, damping });

  function handleMouseEnter() {
    scaleSpring.setTarget(1.04, setScale);
    liftSpring.setTarget(-3, setLift);
  }
  function handleMouseLeave() {
    scaleSpring.setTarget(1, setScale);
    liftSpring.setTarget(0, setLift);
  }
  function handleMouseDown() {
    scaleSpring.setTarget(0.97, setScale);
  }
  function handleMouseUp() {
    scaleSpring.setTarget(1.04, setScale);
  }

  const baseStyle: React.CSSProperties = {
    transform: `scale(${scale}) translateY(${lift}px)`,
    transition: 'none',
    willChange: 'transform',
    cursor: 'pointer',
    border: 'none',
    fontFamily: 'var(--font-family-base)',
    fontWeight: 500,
    fontSize: '13px',
    lineHeight: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    ...style,
  };

  const variants: Record<Variant, React.CSSProperties> = {
    primary: {
      background: 'linear-gradient(135deg, var(--color-accent-from), var(--color-accent-to))',
      color: '#fff',
      borderRadius: 'var(--radius-md)',
      padding: '8px 18px',
      boxShadow: '0 2px 12px rgba(139,92,246,0.4)',
    },
    secondary: {
      background: 'var(--color-bg-elevated)',
      color: 'var(--color-text-primary)',
      borderRadius: 'var(--radius-md)',
      padding: '8px 18px',
      outline: '1px solid var(--color-border-default)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--color-text-secondary)',
      borderRadius: 'var(--radius-md)',
      padding: '8px 18px',
    },
    pill: {
      background: 'var(--color-bg-elevated)',
      color: 'var(--color-text-primary)',
      borderRadius: 'var(--radius-pill)',
      padding: '8px 22px',
      position: 'relative',
      overflow: 'hidden',
    },
  };

  return (
    <button
      ref={btnRef}
      className={clsx(variant === 'pill' && 'btn-gradient-border', className)}
      style={{ ...baseStyle, ...variants[variant] }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      {...props}
    >
      {children}
    </button>
  );
}

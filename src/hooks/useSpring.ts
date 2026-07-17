'use client';

import { useRef, useCallback } from 'react';

interface SpringConfig {
  stiffness?: number;
  damping?: number;
}

/**
 * Damped spring: x(t) = A * e^(-ζωt) * cos(ωd*t + φ)
 * ζ = damping ratio, ω = natural frequency = sqrt(stiffness/mass)
 * ωd = ω * sqrt(1 - ζ²)  (damped frequency)
 */
export function useSpring({ stiffness = 300, damping = 20 }: SpringConfig = {}) {
  const animRef = useRef<number>(0);
  const stateRef = useRef({ value: 0, velocity: 0, target: 0 });

  const animate = useCallback(
    (onUpdate: (v: number) => void) => {
      let prev = performance.now();

      const step = (now: number) => {
        const dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        const s = stateRef.current;
        const force = -stiffness * (s.value - s.target);
        const dampForce = -damping * s.velocity;
        const acc = force + dampForce;
        s.velocity += acc * dt;
        s.value += s.velocity * dt;
        onUpdate(s.value);
        const settled = Math.abs(s.value - s.target) < 0.001 && Math.abs(s.velocity) < 0.001;
        if (!settled) animRef.current = requestAnimationFrame(step);
      };
      cancelAnimationFrame(animRef.current);
      animRef.current = requestAnimationFrame(step);
    },
    [stiffness, damping]
  );

  const setTarget = useCallback(
    (target: number, onUpdate: (v: number) => void) => {
      stateRef.current.target = target;
      animate(onUpdate);
    },
    [animate]
  );

  return { setTarget };
}

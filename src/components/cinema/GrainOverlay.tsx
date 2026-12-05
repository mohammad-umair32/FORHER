import { useReducedMotion } from '../../hooks/useReducedMotion';

export function GrainOverlay() {
  const reduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={
        reduced
          ? 'pointer-events-none fixed inset-0 z-30 opacity-[0.04]'
          : 'film-grain-layer pointer-events-none fixed -inset-12 z-30 opacity-[0.055]'
      }
    />
  );
}

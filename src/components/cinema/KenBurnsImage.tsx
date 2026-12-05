import { useState } from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../lib/cn';
import { MediaItem, objectPositionFromFocus } from '../../lib/manifest';

interface KenBurnsImageProps {
  item: MediaItem;
  variant?: number;
  alt?: string;
  className?: string;
  priority?: boolean;
  containOnMobile?: boolean;
}

const MOVES = [
  { scaleFrom: 1.0, scaleTo: 1.09, xFrom: '0%', xTo: '-2%', yFrom: '0%', yTo: '-1.5%' },
  { scaleFrom: 1.08, scaleTo: 1.0, xFrom: '1.5%', xTo: '-1.5%', yFrom: '-1%', yTo: '1%' },
  { scaleFrom: 1.0, scaleTo: 1.08, xFrom: '-1.5%', xTo: '1.5%', yFrom: '1%', yTo: '-1%' },
  { scaleFrom: 1.07, scaleTo: 1.01, xFrom: '0%', xTo: '2%', yFrom: '1.5%', yTo: '-1%' },
];

export function KenBurnsImage({
  item,
  variant = 0,
  alt,
  className,
  priority = false,
  containOnMobile = false,
}: KenBurnsImageProps) {
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const move = MOVES[variant % MOVES.length];
  const isPortrait = item.h > item.w;
  const objPos = objectPositionFromFocus(item.focus);

  return (
    <div
      className={cn('relative h-full w-full overflow-hidden bg-ink', className)}
      style={{ backgroundColor: item.color || '#08090d' }}
    >
      {/* Pre-blurred base placeholder from manifest for instant paint */}
      {item.blur && !loaded && (
        <img
          src={item.blur}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover scale-110 opacity-85"
        />
      )}

      {/* Portrait photos on wide screens sit inside a softly filled backdrop without GPU blur shader overhead */}
      {isPortrait && (item.blur || item.srcSmall || item.src) && (
        <img
          src={item.blur || item.srcSmall || item.src}
          alt=""
          aria-hidden="true"
          className={cn(
            'hidden sm:block absolute inset-0 h-full w-full object-cover scale-110 opacity-35',
            !item.blur && 'blur-xl'
          )}
        />
      )}

      <motion.img
        src={item.src}
        srcSet={
          item.srcSmall && item.srcSmall !== item.src
            ? `${item.srcSmall} 1200w, ${item.src} 2000w`
            : undefined
        }
        sizes="100vw"
        alt={alt || item.caption || 'Film still'}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        initial={
          reduced || containOnMobile
            ? false
            : {
                scale: move.scaleFrom,
                x: move.xFrom,
                y: move.yFrom,
              }
        }
        animate={
          reduced || containOnMobile
            ? { scale: 1, x: '0%', y: '0%' }
            : {
                scale: move.scaleTo,
                x: move.xTo,
                y: move.yTo,
              }
        }
        transition={{ duration: 14, ease: 'easeOut' }}
        style={{ objectPosition: objPos }}
        className={cn(
          'relative h-full w-full transition-opacity duration-500',
          isPortrait
            ? 'object-cover sm:object-contain'
            : containOnMobile
              ? 'object-contain sm:object-cover'
              : 'object-cover',
          loaded || !item.blur ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  );
}

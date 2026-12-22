import { useEffect, useRef, useState, type ReactNode } from 'react';
import { handleImageError } from '../config/tradeMedia';

export type EditorialMediaAspect = '16/10' | '4/3' | 'square';
export type EditorialMediaTheme = 'dark' | 'light';

export interface EditorialMediaProps {
  src: string;
  alt: string;
  aspect?: EditorialMediaAspect;
  theme?: EditorialMediaTheme;
  /** Subtle corner viewfinder ticks — use on hero/showcase frames only. */
  showCornerTicks?: boolean;
  /** Enables subtle 1.03x hover scale inside overflow-hidden (respects prefers-reduced-motion). */
  enableZoom?: boolean;
  /** Adds soft bottom gradient scrim for legible Martian Mono labels. */
  showScrim?: boolean;
  /** Load eagerly for visible hero/showcase/top cards; lazy + async for offscreen items. */
  priority?: boolean;
  topOverlay?: ReactNode;
  bottomOverlay?: ReactNode;
  className?: string;
  imgClassName?: string;
}

const ASPECT_CLASSES: Record<EditorialMediaAspect, string> = {
  '16/10': 'aspect-[16/10]',
  '4/3': 'aspect-[4/3]',
  square: 'aspect-square',
};

/**
 * Reusable editorial media frame enforcing consistent 16:10 or 4:3 geometry,
 * head-safe portrait framing (`object-[50%_20%]`), matte charcoal decode shimmer,
 * 1.03x hover zoom, hairline borders, and automatic broken-image fallback.
 */
export function EditorialMedia({
  src,
  alt,
  aspect = '4/3',
  theme = 'dark',
  showCornerTicks = false,
  enableZoom = true,
  showScrim = true,
  priority = false,
  topOverlay,
  bottomOverlay,
  className = '',
  imgClassName = '',
}: EditorialMediaProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  const borderClass =
    theme === 'light' ? 'border-[#121413]/12 bg-[#181B1A]' : 'border-white/10 bg-[#181B1A]';

  return (
    <div
      className={`group/media relative w-full overflow-hidden border ${borderClass} ${ASPECT_CLASSES[aspect]} ${className}`.trim()}
    >
      {/* Matte charcoal decode shimmer */}
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="animate-shimmer pointer-events-none absolute inset-0 bg-[#181B1A]"
        />
      )}

      {/* Subtle corner tick marks on showcase/hero frames only */}
      {showCornerTicks && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 z-20 h-3.5 w-3.5 border-l border-t border-[#E8EE26]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 z-20 h-3.5 w-3.5 border-r border-t border-[#E8EE26]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 z-20 h-3.5 w-3.5 border-b border-l border-[#E8EE26]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 z-20 h-3.5 w-3.5 border-b border-r border-[#E8EE26]/75"
          />
        </>
      )}

      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onLoad={() => setIsLoaded(true)}
        onError={(event) => {
          handleImageError(event);
          setIsLoaded(true);
        }}
        className={`h-full w-full object-cover object-[50%_20%] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          isLoaded ? 'opacity-100' : 'opacity-95'
        } ${
          enableZoom ? 'group-hover/media:scale-[1.03] group-hover:scale-[1.03] motion-reduce:transform-none' : ''
        } ${imgClassName}`.trim()}
      />

      {showScrim && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121413]/90 via-[#121413]/25 to-transparent"
        />
      )}

      {topOverlay && (
        <div className="absolute left-3 right-3 top-3 z-20 flex items-center justify-between gap-2">
          {topOverlay}
        </div>
      )}

      {bottomOverlay && (
        <div className="absolute inset-x-0 bottom-0 z-20">{bottomOverlay}</div>
      )}
    </div>
  );
}

import type { ImgHTMLAttributes } from 'react';

export interface EditorialImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  /** Starts in high-contrast monochrome and smoothly reveals full color + scale on parent/self hover. */
  monochromeHover?: boolean;
  containerClassName?: string;
}

/**
 * Architectural editorial photograph surface tuned for dark-canvas monochrome-to-color reveals.
 */
export function EditorialImage({
  src,
  alt,
  monochromeHover = true,
  containerClassName = '',
  className = '',
  loading = 'lazy',
  ...props
}: EditorialImageProps) {
  return (
    <div className={`relative overflow-hidden bg-[#141414] ${containerClassName}`.trim()}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={`h-full w-full object-cover ${
          monochromeHover
            ? 'grayscale contrast-125 brightness-75 transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:brightness-100 motion-reduce:transition-none motion-reduce:group-hover:scale-100'
            : ''
        } ${className}`.trim()}
        {...props}
      />
    </div>
  );
}

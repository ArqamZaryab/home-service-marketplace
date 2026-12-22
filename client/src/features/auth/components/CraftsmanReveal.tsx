import { useCallback, useEffect, useRef, useState } from 'react';

const LERP_FACTOR = 0.12;
const PHOTO_REVEAL_RADIUS_PX = 190;
const CONTOUR_REVEAL_RADIUS_PX = 245;
const MOTION_FIELD_RADIUS_PX = 235;
const MAX_DPR = 2;
const MAX_EDGE_ANCHORS = 360;

interface EdgeAnchor {
  x: number;
  y: number;
  strength: number;
}

function detectCoarsePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(pointer: coarse)').matches;
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes exact CSS `object-cover object-top` draw rectangle for an image inside a container.
 */
function computeObjectCoverTopRect(
  imgWidth: number,
  imgHeight: number,
  containerWidth: number,
  containerHeight: number
) {
  const scale = Math.max(containerWidth / imgWidth, containerHeight / imgHeight);
  const drawWidth = imgWidth * scale;
  const drawHeight = imgHeight * scale;
  const dx = (containerWidth - drawWidth) * 0.5;
  const dy = 0; // matches `object-top`
  return { dx, dy, drawWidth, drawHeight };
}

/**
 * Generates pixel-aligned bone-structure hairline contours via Gaussian smoothing + Sobel gradient
 * with lightweight non-maximum suppression, and collects sparse structural edge anchors for
 * directional drafting strokes.
 */
function buildStatueContourLayer(
  img: HTMLImageElement,
  contourCanvas: HTMLCanvasElement,
  width: number,
  height: number
): EdgeAnchor[] {
  if (width < 4 || height < 4 || img.naturalWidth === 0 || img.naturalHeight === 0) {
    return [];
  }

  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  contourCanvas.width = Math.max(1, Math.round(width * dpr));
  contourCanvas.height = Math.max(1, Math.round(height * dpr));

  const outCtx = contourCanvas.getContext('2d');
  if (!outCtx) {
    return [];
  }

  const workW = Math.max(1, Math.round(width));
  const workH = Math.max(1, Math.round(height));

  const offscreen = document.createElement('canvas');
  offscreen.width = workW;
  offscreen.height = workH;
  const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!offCtx) {
    return [];
  }

  const { dx, dy, drawWidth, drawHeight } = computeObjectCoverTopRect(
    img.naturalWidth,
    img.naturalHeight,
    workW,
    workH
  );

  // Light Gaussian smoothing suppresses marble surface noise so only structural anatomy remains
  offCtx.clearRect(0, 0, workW, workH);
  offCtx.filter = 'blur(1.5px)';
  offCtx.drawImage(img, dx, dy, drawWidth, drawHeight);
  offCtx.filter = 'none';

  let srcData: Uint8ClampedArray;
  try {
    srcData = offCtx.getImageData(0, 0, workW, workH).data;
  } catch {
    return [];
  }

  const pixelCount = workW * workH;
  const lum = new Float32Array(pixelCount);
  for (let i = 0, p = 0; i < pixelCount; i += 1, p += 4) {
    lum[i] = 0.299 * srcData[p] + 0.587 * srcData[p + 1] + 0.114 * srcData[p + 2];
  }

  const mag = new Float32Array(pixelCount);
  const dir = new Uint8Array(pixelCount); // quantized normal direction: 0=H, 1=45, 2=V, 3=135

  for (let y = 1; y < workH - 1; y += 1) {
    const row = y * workW;
    const rowAbove = (y - 1) * workW;
    const rowBelow = (y + 1) * workW;

    for (let x = 1; x < workW - 1; x += 1) {
      const tl = lum[rowAbove + x - 1];
      const tc = lum[rowAbove + x];
      const tr = lum[rowAbove + x + 1];
      const ml = lum[row + x - 1];
      const mr = lum[row + x + 1];
      const bl = lum[rowBelow + x - 1];
      const bc = lum[rowBelow + x];
      const br = lum[rowBelow + x + 1];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const m = Math.hypot(gx, gy);
      const idx = row + x;
      mag[idx] = m;

      if (m > 32) {
        let angle = (Math.atan2(gy, gx) * 180) / Math.PI;
        if (angle < 0) angle += 180;
        if (angle < 22.5 || angle >= 157.5) {
          dir[idx] = 0;
        } else if (angle < 67.5) {
          dir[idx] = 1;
        } else if (angle < 112.5) {
          dir[idx] = 2;
        } else {
          dir[idx] = 3;
        }
      }
    }
  }

  const edgeImage = offCtx.createImageData(workW, workH);
  const dst = edgeImage.data;
  const candidateAnchors: EdgeAnchor[] = [];

  for (let y = 2; y < workH - 2; y += 1) {
    const row = y * workW;
    for (let x = 2; x < workW - 2; x += 1) {
      const idx = row + x;
      const m = mag[idx];
      if (m < 44) {
        continue;
      }

      // Non-maximum suppression keeps lines crisp and 1px thin
      let n1 = 0;
      let n2 = 0;
      const d = dir[idx];
      if (d === 0) {
        n1 = mag[idx - 1];
        n2 = mag[idx + 1];
      } else if (d === 1) {
        n1 = mag[idx - workW + 1];
        n2 = mag[idx + workW - 1];
      } else if (d === 2) {
        n1 = mag[idx - workW];
        n2 = mag[idx + workW];
      } else {
        n1 = mag[idx - workW - 1];
        n2 = mag[idx + workW + 1];
      }

      if (m < n1 || m < n2) {
        continue;
      }

      // Smoothstep high threshold -> delicate bone/chalk-white structural hairlines (max 0.52 alpha)
      const alphaFactor = smoothstep(46, 118, m);
      if (alphaFactor <= 0.01) {
        continue;
      }

      const p = idx * 4;
      dst[p] = 214; // #D6D2CA chalk/bone tone
      dst[p + 1] = 210;
      dst[p + 2] = 202;
      dst[p + 3] = Math.round(alphaFactor * 0.52 * 255);

      // Sample strong structural anchors on a sparse grid for directional drafting strokes
      if (alphaFactor > 0.45 && x % 14 === 0 && y % 14 === 0) {
        candidateAnchors.push({ x, y, strength: alphaFactor });
      }
    }
  }

  offCtx.clearRect(0, 0, workW, workH);
  offCtx.putImageData(edgeImage, 0, 0);

  outCtx.save();
  outCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  outCtx.clearRect(0, 0, width, height);
  outCtx.imageSmoothingEnabled = true;
  outCtx.drawImage(offscreen, 0, 0, width, height);
  outCtx.restore();

  if (candidateAnchors.length <= MAX_EDGE_ANCHORS) {
    return candidateAnchors;
  }

  const stride = Math.ceil(candidateAnchors.length / MAX_EDGE_ANCHORS);
  return candidateAnchors.filter((_, index) => index % stride === 0);
}

export interface CraftsmanRevealProps {
  className?: string;
}

/**
 * Interactive dual-layer editorial craftsman reveal inspired by primesec.ai:
 * - Layer 1 (Base): classical marble sculpture (/images/craftsman-statue.png)
 * - Layer 2 (Feathered Reveal): pixel-aligned live craftsman (/images/craftsman-real.png) revealed via
 *   a soft edge-free CSS radial mask (0px -> 190px) with zero circular outline or badge
 * - Layer 3 (Bone-Structure Contours): pixel-aligned Sobel structural hairlines emerging in a wider
 *   feathered halo (~245px) around the transition edge
 * - Layer 4 (Directional Motion Lines): sparse velocity-aligned chalk-stone drafting hairlines that
 *   decay smoothly to 0 when the pointer slows or leaves
 * - Touch / coarse pointer fallback: clean STATUE / LIVE Martian Mono toggle pill
 */
export function CraftsmanReveal({ className = '' }: CraftsmanRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const statueImgRef = useRef<HTMLImageElement | null>(null);
  const revealLayerRef = useRef<HTMLDivElement | null>(null);
  const contourCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const motionCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() => detectCoarsePointer());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    detectReducedMotion()
  );
  const [touchMode, setTouchMode] = useState<'statue' | 'live'>('statue');
  const [reducedMotionHovered, setReducedMotionHovered] = useState(false);

  // Mutable 60fps animation state kept outside React renders
  const isHoveredRef = useRef(false);
  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0 });
  const prevPosRef = useRef({ x: 0, y: 0 });
  const velocityRef = useRef({ vx: 0, vy: 0, angle: 0, speed: 0 });
  const motionEnergyRef = useRef(0);
  const photoRadiusRef = useRef(0);
  const contourRadiusRef = useRef(0);
  const opacityRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const hasPointerEnteredRef = useRef(false);
  const containerSizeRef = useRef({ width: 0, height: 0 });
  const edgeAnchorsRef = useRef<EdgeAnchor[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncMedia = () => {
      setIsCoarsePointer(coarseQuery.matches);
      setPrefersReducedMotion(motionQuery.matches);
    };

    syncMedia();
    coarseQuery.addEventListener?.('change', syncMedia);
    motionQuery.addEventListener?.('change', syncMedia);

    return () => {
      coarseQuery.removeEventListener?.('change', syncMedia);
      motionQuery.removeEventListener?.('change', syncMedia);
    };
  }, []);

  const syncCanvasesAndContours = useCallback(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (width < 4 || height < 4) {
      return;
    }

    containerSizeRef.current = { width, height };
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    const motionCanvas = motionCanvasRef.current;
    if (motionCanvas) {
      motionCanvas.width = Math.max(1, Math.round(width * dpr));
      motionCanvas.height = Math.max(1, Math.round(height * dpr));
      const mCtx = motionCanvas.getContext('2d');
      if (mCtx) {
        mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mCtx.clearRect(0, 0, width, height);
      }
    }

    const statueImg = statueImgRef.current;
    const contourCanvas = contourCanvasRef.current;
    if (statueImg && statueImg.complete && statueImg.naturalWidth > 0 && contourCanvas) {
      edgeAnchorsRef.current = buildStatueContourLayer(statueImg, contourCanvas, width, height);
    }
  }, []);

  // Recompute DPR-scaled canvases and object-cover contour alignment on resize
  useEffect(() => {
    if (isCoarsePointer) {
      return;
    }

    syncCanvasesAndContours();

    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(() => {
      syncCanvasesAndContours();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [isCoarsePointer, syncCanvasesAndContours]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const drawDirectionalMotionLines = (
    cx: number,
    cy: number,
    angle: number,
    speed: number,
    energy: number
  ) => {
    const motionCanvas = motionCanvasRef.current;
    if (!motionCanvas) {
      return;
    }
    const ctx = motionCanvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const { width, height } = containerSizeRef.current;
    if (width < 4 || height < 4) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (prefersReducedMotion || energy <= 0.015) {
      return;
    }

    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const clampedSpeed = Math.min(speed, 28);
    const baseLength = 14 + clampedSpeed * 1.15;

    // Collect sparse structural edge anchors inside the soft radial influence field
    const anchors = edgeAnchorsRef.current;
    const nearby: Array<{ x: number; y: number; falloff: number; forwardDot: number }> = [];

    for (let i = 0; i < anchors.length; i += 1) {
      const pt = anchors[i];
      const dx = pt.x - cx;
      const dy = pt.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > MOTION_FIELD_RADIUS_PX || dist < 18) {
        continue;
      }
      const normalizedDist = dist / MOTION_FIELD_RADIUS_PX;
      const falloff = (1 - normalizedDist) * (1 - normalizedDist);
      const forwardDot = (dx * cosA + dy * sinA) / dist;
      nearby.push({ x: pt.x, y: pt.y, falloff: falloff * pt.strength, forwardDot });
    }

    // Keep total drafting strokes restrained and airy (at most 16 strokes)
    const maxStrokes = 16;
    const selected: Array<{ x: number; y: number; falloff: number; forwardDot: number }> = [];

    if (nearby.length > 0) {
      const step = Math.max(1, Math.floor(nearby.length / maxStrokes));
      for (let i = 0; i < nearby.length && selected.length < maxStrokes; i += step) {
        selected.push(nearby[i]);
      }
    } else {
      // Gentle architectural fallback offsets before image load finishes
      for (let i = 0; i < 10; i += 1) {
        const theta = i * 2.39996 + angle * 0.35;
        const r = 42 + ((i * 29) % 145);
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        const falloff = Math.pow(1 - r / MOTION_FIELD_RADIUS_PX, 2);
        const forwardDot = Math.cos(theta - angle);
        selected.push({ x, y, falloff, forwardDot });
      }
    }

    ctx.lineCap = 'round';

    for (let i = 0; i < selected.length; i += 1) {
      const item = selected[i];
      const strokeLength = baseLength * (0.65 + item.falloff * 0.85);
      const x0 = item.x - cosA * strokeLength * 0.45;
      const y0 = item.y - sinA * strokeLength * 0.45;
      const x1 = item.x + cosA * strokeLength * 0.55;
      const y1 = item.y + sinA * strokeLength * 0.55;

      const isFastLeading = clampedSpeed > 6.5 && item.forwardDot > 0.45 && i % 4 === 0;
      const peakAlpha = isFastLeading
        ? Math.min(0.1, energy * item.falloff * 0.14)
        : Math.min(0.28, energy * item.falloff * 0.34);

      if (peakAlpha <= 0.008) {
        continue;
      }

      const rgb = isFastLeading ? '232, 238, 38' : '214, 210, 202';
      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, `rgba(${rgb}, 0)`);
      grad.addColorStop(0.5, `rgba(${rgb}, ${peakAlpha.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = isFastLeading ? 0.9 : 0.75;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  };

  const applyFrameStyles = (
    x: number,
    y: number,
    photoRadius: number,
    contourRadius: number,
    opacity: number
  ) => {
    const container = containerRef.current;
    if (container) {
      container.style.setProperty('--rx', `${x.toFixed(2)}px`);
      container.style.setProperty('--ry', `${y.toFixed(2)}px`);
      container.style.setProperty('--radius', `${photoRadius.toFixed(2)}px`);
      container.style.setProperty('--contour-radius', `${contourRadius.toFixed(2)}px`);
    }

    if (revealLayerRef.current) {
      revealLayerRef.current.style.opacity = opacity.toFixed(3);
    }

    if (contourCanvasRef.current) {
      contourCanvasRef.current.style.opacity = opacity.toFixed(3);
    }
  };

  const startAnimationLoop = () => {
    if (rafIdRef.current !== null || prefersReducedMotion) {
      return;
    }

    const tick = () => {
      const targetPhotoRadius = isHoveredRef.current ? PHOTO_REVEAL_RADIUS_PX : 0;
      const targetContourRadius = isHoveredRef.current ? CONTOUR_REVEAL_RADIUS_PX : 0;
      const targetOpacity = isHoveredRef.current ? 1 : 0;

      prevPosRef.current.x = currentPosRef.current.x;
      prevPosRef.current.y = currentPosRef.current.y;

      currentPosRef.current.x += (targetPosRef.current.x - currentPosRef.current.x) * LERP_FACTOR;
      currentPosRef.current.y += (targetPosRef.current.y - currentPosRef.current.y) * LERP_FACTOR;
      photoRadiusRef.current += (targetPhotoRadius - photoRadiusRef.current) * LERP_FACTOR;
      contourRadiusRef.current += (targetContourRadius - contourRadiusRef.current) * LERP_FACTOR;
      opacityRef.current += (targetOpacity - opacityRef.current) * LERP_FACTOR;

      // Track smoothed velocity, speed, and movement angle
      const instVx = currentPosRef.current.x - prevPosRef.current.x;
      const instVy = currentPosRef.current.y - prevPosRef.current.y;
      velocityRef.current.vx = velocityRef.current.vx * 0.72 + instVx * 0.28;
      velocityRef.current.vy = velocityRef.current.vy * 0.72 + instVy * 0.28;

      const speed = Math.hypot(velocityRef.current.vx, velocityRef.current.vy);
      velocityRef.current.speed = speed;
      if (speed > 0.35) {
        velocityRef.current.angle = Math.atan2(velocityRef.current.vy, velocityRef.current.vx);
      }

      if (isHoveredRef.current && speed > 0.45) {
        const targetEnergy = Math.min(1, speed / 9);
        motionEnergyRef.current += (targetEnergy - motionEnergyRef.current) * 0.22;
      } else {
        motionEnergyRef.current *= 0.86;
        if (motionEnergyRef.current < 0.008) {
          motionEnergyRef.current = 0;
        }
      }

      if (!isHoveredRef.current && photoRadiusRef.current < 0.4) {
        photoRadiusRef.current = 0;
        contourRadiusRef.current = 0;
        opacityRef.current = 0;
      }

      applyFrameStyles(
        currentPosRef.current.x,
        currentPosRef.current.y,
        photoRadiusRef.current,
        contourRadiusRef.current,
        opacityRef.current
      );

      drawDirectionalMotionLines(
        currentPosRef.current.x,
        currentPosRef.current.y,
        velocityRef.current.angle,
        velocityRef.current.speed,
        motionEnergyRef.current * opacityRef.current
      );

      const posSettled =
        Math.abs(targetPosRef.current.x - currentPosRef.current.x) < 0.25 &&
        Math.abs(targetPosRef.current.y - currentPosRef.current.y) < 0.25;
      const radiusSettled =
        Math.abs(targetPhotoRadius - photoRadiusRef.current) < 0.3 &&
        Math.abs(targetContourRadius - contourRadiusRef.current) < 0.3;
      const opacitySettled = Math.abs(targetOpacity - opacityRef.current) < 0.01;
      const motionSettled = motionEnergyRef.current <= 0.008;

      if (!isHoveredRef.current && radiusSettled && opacitySettled && motionSettled) {
        rafIdRef.current = null;
        return;
      }

      if (isHoveredRef.current && posSettled && radiusSettled && opacitySettled && motionSettled) {
        rafIdRef.current = null;
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  };

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isCoarsePointer) {
      return;
    }
    if (prefersReducedMotion) {
      setReducedMotionHovered(true);
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    targetPosRef.current = { x, y };
    if (!hasPointerEnteredRef.current || photoRadiusRef.current <= 0.5) {
      currentPosRef.current = { x, y };
      prevPosRef.current = { x, y };
      hasPointerEnteredRef.current = true;
    }

    isHoveredRef.current = true;
    startAnimationLoop();
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isCoarsePointer || prefersReducedMotion) {
      return;
    }
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    targetPosRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    if (!isHoveredRef.current) {
      isHoveredRef.current = true;
    }
    startAnimationLoop();
  };

  const handleMouseLeave = () => {
    if (isCoarsePointer) {
      return;
    }
    if (prefersReducedMotion) {
      setReducedMotionHovered(false);
      return;
    }
    isHoveredRef.current = false;
    startAnimationLoop();
  };

  const isTouchLive = isCoarsePointer && touchMode === 'live';
  const useOpacityCrossfadeOnly = isCoarsePointer || prefersReducedMotion;
  const crossfadeVisible = isCoarsePointer ? isTouchLive : reducedMotionHovered;

  const photoMaskValue =
    'radial-gradient(circle var(--radius, 0px) at var(--rx, 50%) var(--ry, 50%), rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0) 100%)';

  const contourMaskValue =
    'radial-gradient(circle var(--contour-radius, 0px) at var(--rx, 50%) var(--ry, 50%), rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.58) 54%, rgba(0,0,0,0) 100%)';

  return (
    <div
      ref={containerRef}
      data-testid="craftsman-reveal"
      data-cursor-suppress="true"
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        {
          '--rx': '50%',
          '--ry': '50%',
          '--radius': '0px',
          '--contour-radius': '0px',
        } as React.CSSProperties
      }
      className={`relative h-full w-full select-none overflow-hidden bg-[#121413] ${className}`.trim()}
    >
      {/* Layer 1 (Base — Always Visible): Classical Marble Craftsman Statue */}
      <img
        ref={statueImgRef}
        src="/images/craftsman-statue.png"
        alt="Classical carved marble craftsman sculpture"
        draggable={false}
        onLoad={syncCanvasesAndContours}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
      />

      {/* Layer 2 (Soft Feathered Photo Reveal — Zero Hard Edge, Zero Ring) */}
      <div
        ref={revealLayerRef}
        data-testid="craftsman-reveal-layer"
        aria-hidden="true"
        style={
          useOpacityCrossfadeOnly
            ? undefined
            : {
                opacity: 0,
                maskImage: photoMaskValue,
                WebkitMaskImage: photoMaskValue,
              }
        }
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          useOpacityCrossfadeOnly
            ? `transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                crossfadeVisible ? 'opacity-100' : 'opacity-0'
              }`
            : ''
        }`.trim()}
      >
        <img
          src="/images/craftsman-real.png"
          alt=""
          draggable={false}
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Layer 3 (Pixel-Aligned Bone-Structure Contour Canvas — Wider Feathered Halo) */}
      {!isCoarsePointer && (
        <canvas
          ref={contourCanvasRef}
          data-testid="craftsman-contour-canvas"
          aria-hidden="true"
          style={
            prefersReducedMotion
              ? { opacity: crossfadeVisible ? 0.55 : 0 }
              : {
                  opacity: 0,
                  maskImage: contourMaskValue,
                  WebkitMaskImage: contourMaskValue,
                }
          }
          className={`pointer-events-none absolute inset-0 z-10 h-full w-full ${
            prefersReducedMotion
              ? 'transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
              : ''
          }`.trim()}
        />
      )}

      {/* Layer 4 (Directional Architectural Drafting / Motion Lines — No Circular Border) */}
      {!isCoarsePointer && !prefersReducedMotion && (
        <canvas
          ref={motionCanvasRef}
          data-testid="craftsman-motion-canvas"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />
      )}

      {/* Seamless Dark Vignette Blending All Edges Into Obsidian #121413 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(ellipse_at_45%_42%,transparent_32%,rgba(18,20,19,0.55)_72%,#121413_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#121413]/50 via-transparent to-[#121413]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#121413] via-transparent to-[#121413]/65"
      />

      {/* Mobile / Touch Fallback Toggle Pill (pointer: coarse) */}
      {isCoarsePointer && (
        <div className="absolute right-4 top-4 z-30">
          <button
            type="button"
            data-testid="craftsman-touch-toggle"
            aria-pressed={isTouchLive}
            onClick={() => setTouchMode((prev) => (prev === 'statue' ? 'live' : 'statue'))}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#121413]/85 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#D6D2CA] backdrop-blur-md transition-colors hover:border-[#E8EE26]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8EE26]"
          >
            <span className={touchMode === 'statue' ? 'font-semibold text-[#E8EE26]' : 'text-[#D6D2CA]/60'}>
              STATUE
            </span>
            <span className="text-white/30" aria-hidden="true">
              /
            </span>
            <span className={touchMode === 'live' ? 'font-semibold text-[#E8EE26]' : 'text-[#D6D2CA]/60'}>
              LIVE
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

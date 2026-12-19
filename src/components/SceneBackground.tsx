import { useEffect, useRef } from 'react';
import { AUDIENCE_CONTENT } from '../data/content';
import type { AudienceMode } from '../types';

interface SceneBackgroundProps {
  mode: AudienceMode;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Pure editorial dual-photo backdrop (zero 3D / WebGL).
 * Upper sections showcase crisp sunlight/travertine (home) or fluted architectural glass (business).
 * Lower sections smoothly cross-fade into tactile white linen folds (home) or beveled white marble tiles (business).
 */
export function SceneBackground({ mode }: SceneBackgroundProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const upperLayerRef = useRef<HTMLDivElement | null>(null);
  const lowerLayerRef = useRef<HTMLDivElement | null>(null);
  const upperImgRef = useRef<HTMLImageElement | null>(null);
  const lowerImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastStage = '';

    const applyScrollVisuals = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = clamp01(window.scrollY / maxScroll);

      // Clean cross-fade between upper editorial photo and lower macro material photo
      const upperFade = 1 - smoothstep(0.24, 0.44, progress);
      const lowerFade = smoothstep(0.22, 0.44, progress);

      const stage =
        progress < 0.24 ? 'upper-bg' : progress < 0.44 ? 'transition' : 'lower-bg';

      if (stage !== lastStage) {
        lastStage = stage;
        if (wrapperRef.current) {
          wrapperRef.current.dataset.scrollStage = stage;
        }
      }

      if (upperLayerRef.current) {
        upperLayerRef.current.style.opacity = String(upperFade * 0.92);
      }
      if (lowerLayerRef.current) {
        lowerLayerRef.current.style.opacity = String(lowerFade * 0.92);
      }

      if (!prefersReduced) {
        if (upperImgRef.current) {
          upperImgRef.current.style.transform = `scale(${1.02 + progress * 0.06}) translateY(${progress * -28}px)`;
        }
        if (lowerImgRef.current) {
          lowerImgRef.current.style.transform = `scale(${1.04 + (1 - progress) * 0.03}) translateY(${(progress - 0.65) * -28}px)`;
        }
      }
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(applyScrollVisuals);
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    applyScrollVisuals();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [mode]);

  const content = AUDIENCE_CONTENT[mode];
  const isHome = mode === 'home';

  return (
    <div
      ref={wrapperRef}
      data-scroll-stage="upper-bg"
      data-testid="editorial-backdrop"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--theme-canvas)] transition-colors duration-500"
    >
      {/* LOWER SECTIONS BACKDROP: white linen macro (home) or beveled white marble tiles (business) */}
      <div
        ref={lowerLayerRef}
        className="absolute inset-0 will-change-opacity"
        style={{ opacity: 0 }}
      >
        <img
          ref={lowerImgRef}
          key={content.lowerBgImage}
          src={content.lowerBgImage}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover will-change-transform"
        />
        {/* Light breathable tint so texture and tile seams remain crisp and unmistakably visible */}
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{
            background: isHome
              ? 'linear-gradient(180deg, rgba(248,245,240,0.38) 0%, rgba(248,245,240,0.14) 50%, rgba(248,245,240,0.32) 100%)'
              : 'linear-gradient(180deg, rgba(241,244,248,0.34) 0%, rgba(241,244,248,0.1) 50%, rgba(241,244,248,0.3) 100%)',
          }}
        />
      </div>

      {/* UPPER SECTIONS BACKDROP: morning sunlight & water on travertine (home) or fluted architectural glass (business) */}
      <div
        ref={upperLayerRef}
        className="absolute inset-0 will-change-opacity"
        style={{ opacity: 0.92 }}
      >
        <img
          ref={upperImgRef}
          key={content.upperBgImage}
          src={content.upperBgImage}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover will-change-transform"
        />
        {/* Soft vertical gradient veil protecting centered hero readability while keeping photo vibrant across sides */}
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{
            background: isHome
              ? 'radial-gradient(ellipse 68% 66% at 50% 30%, rgba(248,245,240,0.72) 0%, rgba(248,245,240,0.34) 58%, rgba(248,245,240,0.08) 100%), linear-gradient(180deg, rgba(248,245,240,0.38) 0%, rgba(248,245,240,0.08) 50%, rgba(248,245,240,0.38) 100%)'
              : 'radial-gradient(ellipse 68% 66% at 50% 30%, rgba(241,244,248,0.76) 0%, rgba(241,244,248,0.36) 58%, rgba(241,244,248,0.08) 100%), linear-gradient(180deg, rgba(241,244,248,0.4) 0%, rgba(241,244,248,0.08) 50%, rgba(241,244,248,0.38) 100%)',
          }}
        />
      </div>
    </div>
  );
}

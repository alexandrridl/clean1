import { useEffect, useRef } from 'react';
import { AUDIENCE_CONTENT } from '../data/content';
import { resolveAssetUrl } from '../data/imageAssets';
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
 * Optimized for 60 FPS scrolling:
 * - Caches maxScroll via ResizeObserver (no forced layout reads inside scroll frames).
 * - Animates only GPU-composited opacity and translate3d (no dynamic scale resampling).
 * - Hides whichever layer is at opacity 0 via visibility:hidden to save GPU fill-rate.
 * - Preloads the inactive audience mode's background textures during idle time.
 */
export function SceneBackground({ mode }: SceneBackgroundProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const upperLayerRef = useRef<HTMLDivElement | null>(null);
  const lowerLayerRef = useRef<HTMLDivElement | null>(null);
  const upperImgRef = useRef<HTMLImageElement | null>(null);
  const lowerImgRef = useRef<HTMLImageElement | null>(null);

  // Idle preload of the inactive mode's photos so switching modes feels instant
  useEffect(() => {
    const otherMode: AudienceMode = mode === 'home' ? 'business' : 'home';
    const other = AUDIENCE_CONTENT[otherMode];
    const urls = [
      other.upperBgImage,
      other.lowerBgImage,
      other.heroImage,
      other.showcasePrimaryImage,
      other.showcaseSecondaryImage,
    ].map(resolveAssetUrl);

    const timer = window.setTimeout(() => {
      urls.forEach((url) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
      });
    }, 600);

    return () => window.clearTimeout(timer);
  }, [mode]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastStage = '';
    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );

    const measure = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
    };

    const applyScrollVisuals = () => {
      rafId = 0;
      const progress = clamp01(window.scrollY / maxScroll);

      // Clean cross-fade between upper editorial photo and lower macro material photo
      const upperOpacity = (1 - smoothstep(0.24, 0.44, progress)) * 0.92;
      const lowerOpacity = smoothstep(0.22, 0.44, progress) * 0.92;

      const stage =
        progress < 0.24 ? 'upper-bg' : progress < 0.44 ? 'transition' : 'lower-bg';

      if (stage !== lastStage) {
        lastStage = stage;
        if (wrapperRef.current) {
          wrapperRef.current.dataset.scrollStage = stage;
        }
      }

      if (upperLayerRef.current) {
        const visible = upperOpacity > 0.002;
        upperLayerRef.current.style.visibility = visible ? 'visible' : 'hidden';
        if (visible) {
          upperLayerRef.current.style.opacity = upperOpacity.toFixed(3);
        }
      }

      if (lowerLayerRef.current) {
        const visible = lowerOpacity > 0.002;
        lowerLayerRef.current.style.visibility = visible ? 'visible' : 'hidden';
        if (visible) {
          lowerLayerRef.current.style.opacity = lowerOpacity.toFixed(3);
        }
      }

      if (!prefersReduced) {
        if (upperImgRef.current && upperOpacity > 0.002) {
          const y = (-progress * 26).toFixed(1);
          upperImgRef.current.style.transform = `translate3d(0, ${y}px, 0) scale(1.04)`;
        }
        if (lowerImgRef.current && lowerOpacity > 0.002) {
          const y = ((progress - 0.65) * -22).toFixed(1);
          lowerImgRef.current.style.transform = `translate3d(0, ${y}px, 0) scale(1.04)`;
        }
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(applyScrollVisuals);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure();
          })
        : null;
    if (resizeObserver) {
      resizeObserver.observe(document.body);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    measure();
    applyScrollVisuals();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [mode]);

  const content = AUDIENCE_CONTENT[mode];
  const isHome = mode === 'home';
  const lowerSrc = resolveAssetUrl(content.lowerBgImage);
  const upperSrc = resolveAssetUrl(content.upperBgImage);

  return (
    <div
      ref={wrapperRef}
      data-scroll-stage="upper-bg"
      data-testid="editorial-backdrop"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--theme-canvas)]"
      style={{ contain: 'strict' }}
    >
      {/* LOWER SECTIONS BACKDROP: white linen macro (home) or beveled white marble tiles (business) */}
      <div
        ref={lowerLayerRef}
        className="absolute inset-0 will-change-[opacity]"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <img
          ref={lowerImgRef}
          key={lowerSrc}
          src={lowerSrc}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0) scale(1.04)' }}
        />
        {/* Light breathable tint so texture and tile seams remain crisp and unmistakably visible */}
        <div
          className="absolute inset-0"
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
        className="absolute inset-0 will-change-[opacity]"
        style={{ opacity: 0.92, visibility: 'visible' }}
      >
        <img
          ref={upperImgRef}
          key={upperSrc}
          src={upperSrc}
          alt=""
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0) scale(1.04)' }}
        />
        {/* Soft vertical gradient veil protecting centered hero readability while keeping photo vibrant across sides */}
        <div
          className="absolute inset-0"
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

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDownRight, ArrowRight, Check } from 'lucide-react';
import { BookingModal } from './components/BookingModal';
import { CabinetDrawer } from './components/CabinetDrawer';
import { CalculatorSection } from './components/CalculatorSection';
import { CookieBanner } from './components/CookieBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LegalModal, type LegalDocType } from './components/LegalModal';
import { Navbar } from './components/Navbar';
import { SafeImage } from './components/SafeImage';
import { SceneBackground } from './components/SceneBackground';
import { AUDIENCE_CONTENT, SHARED_HERO } from './data/content';
import type { AudienceMode, PricingInput } from './types';
import { calculateCleaningPrice, formatRubles } from './utils/pricing';

gsap.registerPlugin(ScrollTrigger);

function defaultInputForMode(mode: AudienceMode): PricingInput {
  const content = AUDIENCE_CONTENT[mode];
  return {
    mode,
    serviceId: content.services[0].id,
    areaSqm: content.defaultArea,
    zonesCount: content.defaultZones,
    frequencyId: 'once',
    addonIds: [],
    promoCode: '',
  };
}

function StudioApp() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [mode, setMode] = useState<AudienceMode>('home');
  const [pricingInput, setPricingInput] = useState<PricingInput>(() =>
    defaultInputForMode('home'),
  );

  // Modals / Drawers
  const [bookingOpen, setBookingOpen] = useState(false);
  const [cabinetOpen, setCabinetOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);

  const content = AUDIENCE_CONTENT[mode];

  const breakdown = useMemo(
    () => calculateCleaningPrice(pricingInput),
    [pricingInput],
  );

  // Sync theme attribute on documentElement so body, scrollbars, and modals inherit seamlessly
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  // Lenis smooth inertial scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.13,
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause background inertial scrolling while modal, legal sheet, or cabinet drawer is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (bookingOpen || cabinetOpen || legalDoc !== null) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [bookingOpen, cabinetOpen, legalDoc]);

  // GSAP scroll-linked subtle editorial animations
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Snappy hero entrance (mostly visible immediately on first paint)
      gsap.from('.hero-reveal', {
        y: 12,
        opacity: 0.85,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      // Responsive scroll reveals — trigger right as elements enter view so content never feels slow to appear
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.from(el, {
          y: 14,
          opacity: 0,
          duration: 0.42,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            once: true,
          },
        });
      });

      // Lightweight GPU-only vertical parallax (static scale avoids texture resampling on every frame)
      gsap.utils.toArray<HTMLElement>('.gsap-parallax').forEach((el) => {
        gsap.set(el, { scale: 1.04, force3D: true });
        gsap.fromTo(
          el,
          { y: -10 },
          {
            y: 10,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.25,
            },
          },
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [mode]);

  const handleModeChange = useCallback((nextMode: AudienceMode) => {
    setMode(nextMode);
    setPricingInput(defaultInputForMode(nextMode));
  }, []);

  const handleUpdatePricing = useCallback((patch: Partial<PricingInput>) => {
    setPricingInput((prev) => ({ ...prev, ...patch }));
  }, []);

  const navigateToHash = useCallback((href: string) => {
    const id = href.replace(/^#/, '');
    if (!id || id === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.05 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64, duration: 1.05 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const scrollToCalculator = useCallback(
    (serviceId?: string) => {
      if (serviceId) {
        setPricingInput((prev) => ({ ...prev, serviceId }));
      }
      navigateToHash('#calculator');
    },
    [navigateToHash],
  );

  return (
    <div
      id="top"
      ref={rootRef}
      data-theme={mode}
      data-audience-mode={mode}
      className="relative min-h-screen overflow-x-clip transition-colors duration-300"
    >
      {/* Dual-layer editorial photography backdrop with smooth scroll cross-fade */}
      <SceneBackground mode={mode} />

      {/* Strict 3-zone top navigation bar */}
      <Navbar
        onNavigate={navigateToHash}
        onOpenCabinet={() => setCabinetOpen(true)}
      />

      <main className="relative z-10">
        {/* CLASSIC SHARED HERO SECTION (unified for both residential and commercial clients) */}
        <section className="pt-12 pb-16 sm:pt-16 sm:pb-24 px-5 sm:px-8">
          <div className="mx-auto max-w-[1200px]">
            {/* Classic Centered Apple-style Editorial Headline Block */}
            <div className="hero-reveal mx-auto max-w-4xl text-center">
              <p className="text-sm font-medium text-accent mb-4 transition-colors">
                {SHARED_HERO.eyebrow}
              </p>
              <h1
                className="font-display text-ink leading-[1.06] transition-colors duration-300"
                style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4.25rem)' }}
              >
                {SHARED_HERO.headline}
              </h1>
              <p
                className="mx-auto mt-6 text-base sm:text-lg text-ink/85 leading-[1.6] max-w-2xl"
                style={{ textShadow: '0 1px 14px var(--theme-canvas), 0 0 24px var(--theme-canvas)' }}
              >
                {SHARED_HERO.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToCalculator()}
                  className="inline-flex items-center gap-2 rounded-full bg-accent hover:bg-accent-hover px-7 py-3.5 text-sm font-semibold text-white transition-colors duration-200 cursor-pointer whitespace-nowrap min-h-[48px] shadow-sm"
                >
                  <span>{SHARED_HERO.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </button>
                <a
                  href="#standards"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToHash('#standards');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface/90 border border-[var(--theme-line-strong)] px-6 py-3 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors whitespace-nowrap min-h-[48px]"
                >
                  <span>{SHARED_HERO.secondaryCta}</span>
                  <ArrowDownRight className="h-4 w-4" strokeWidth={1.8} />
                </a>
              </div>
            </div>

            {/* Clean Centered Audience Switcher right above the adaptive Hero Visual */}
            <div className="hero-reveal mt-10 sm:mt-12 mb-6 flex flex-col items-center gap-2.5">
              <div
                role="tablist"
                aria-label="Выбор типа помещений"
                className="inline-flex items-center p-1 rounded-full bg-surface border border-[var(--theme-line-strong)] shadow-sm transition-colors"
              >
                {(['home', 'business'] as AudienceMode[]).map((item) => {
                  const active = mode === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleModeChange(item)}
                      className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 min-h-[42px] ${
                        active
                          ? 'bg-ink text-white'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {AUDIENCE_CONTENT[item].toggleLabel}
                    </button>
                  );
                })}
              </div>
              <p
                className="text-xs font-medium text-ink/85 text-center"
                style={{ textShadow: '0 1px 12px var(--theme-canvas), 0 0 20px var(--theme-canvas)' }}
              >
                {SHARED_HERO.switcherHint}
              </p>
            </div>

            {/* Dominant 16:9 Architectural Hero Visual */}
            <div
              className="hero-reveal relative overflow-hidden border border-[var(--theme-line)] bg-surface-subtle aspect-[16/9] transition-all duration-300 shadow-[0_18px_48px_rgba(0,0,0,0.06)]"
              style={{ borderRadius: 'var(--theme-radius-card)' }}
            >
              <SafeImage
                src={content.heroImage}
                alt={content.heroImageAlt}
                mode={mode}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-8 sm:right-8 flex flex-wrap items-end justify-between gap-3 text-white">
                <p className="text-sm font-medium tracking-[-0.01em]">
                  {content.heroImageCaption}
                </p>
                <span className="text-xs font-mono text-white/85 tabular-nums">
                  {mode === 'business' ? 'Класс А · ЭДО' : 'Эко-стандарт · Без запаха'}
                </span>
              </div>
            </div>

            {/* Full-width 4-column Proof Strip below Hero */}
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 surface-card p-6 sm:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.03)]">
              {content.heroMetrics.map((metric, idx) => (
                <div
                  key={metric.label}
                  className={`${
                    idx > 0 ? 'lg:border-l lg:border-[var(--theme-line)] lg:pl-8' : ''
                  }`}
                >
                  <div className="font-display text-2xl sm:text-3xl text-ink tabular-nums mb-1.5">
                    {metric.value}
                  </div>
                  <p className="text-xs sm:text-sm text-ink-secondary leading-snug">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES & ASYMMETRIC SHOWCASE */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="py-20 sm:py-28 px-5 sm:px-8"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="gsap-reveal max-w-2xl mb-12">
              <p className="text-sm font-medium text-accent mb-3 transition-colors">
                {mode === 'business' ? 'Коммерческие пространства' : 'Жилые интерьеры'}
              </p>
              <h2
                id="services-heading"
                className="font-display text-3xl sm:text-4xl text-ink leading-[1.12] transition-colors"
              >
                {content.showcaseTitle}
              </h2>
              <p className="mt-4 text-base text-ink-secondary leading-relaxed">
                {content.showcaseSubtitle}
              </p>
            </div>

            {/* Asymmetric 2-card Bento Photo Showcase — strictly mode-matched */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-16">
              <article className="gsap-reveal lg:col-span-7 flex flex-col surface-card overflow-hidden">
                <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[400px] w-full overflow-hidden bg-surface-subtle">
                  <SafeImage
                    src={content.showcasePrimaryImage}
                    alt={content.showcasePrimaryAlt}
                    mode={mode}
                    loading="eager"
                    className="gsap-parallax w-full h-full"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-start">
                  <p className="text-xs text-ink-muted mb-2">
                    {content.showcasePrimaryMeta}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl text-ink mb-2.5">
                    {content.showcasePrimaryTitle}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                    {content.showcasePrimaryDesc}
                  </p>
                </div>
              </article>

              <article className="gsap-reveal lg:col-span-5 flex flex-col surface-card overflow-hidden">
                <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[400px] w-full overflow-hidden bg-surface-subtle">
                  <SafeImage
                    src={content.showcaseSecondaryImage}
                    alt={content.showcaseSecondaryAlt}
                    mode={mode}
                    loading="eager"
                    className="gsap-parallax w-full h-full"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-start">
                  <p className="text-xs text-ink-muted mb-2">
                    {content.showcaseSecondaryMeta}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl text-ink mb-2.5">
                    {content.showcaseSecondaryTitle}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                    {content.showcaseSecondaryDesc}
                  </p>
                </div>
              </article>
            </div>

            {/* Service Lineup Table / Clean Editorial Rows */}
            <div className="gsap-reveal surface-card p-6 sm:p-10">
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-[var(--theme-line)]">
                <h3 className="font-display text-xl text-ink">
                  {mode === 'business' ? 'Программы обслуживания' : 'Форматы уборки'}
                </h3>
                <span className="text-xs text-ink-muted">
                  Нажмите на программу, чтобы рассчитать точную стоимость
                </span>
              </div>

              <div className="divide-y divide-[var(--theme-line)]">
                {content.services.map((service, index) => (
                  <div
                    key={service.id}
                    className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                  >
                    <div className="lg:col-span-4">
                      <span className="font-mono text-xs text-ink-muted block mb-1.5">
                        0{index + 1}.
                      </span>
                      <h4 className="text-lg font-semibold text-ink">
                        {service.title}
                      </h4>
                      <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    <ul className="lg:col-span-5 grid grid-cols-1 gap-2 text-sm text-ink-secondary">
                      {service.includes.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 leading-snug">
                          <Check
                            className="h-4 w-4 text-accent shrink-0 mt-0.5"
                            strokeWidth={2}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="lg:col-span-3 flex lg:flex-col items-center lg:items-end justify-between gap-3">
                      <div className="lg:text-right">
                        <div className="font-mono text-xl font-semibold text-ink tabular-nums">
                          от {formatRubles(service.basePrice)}
                        </div>
                        <div className="text-xs text-ink-muted tabular-nums">
                          + {service.pricePerSqm} ₽/м²
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToCalculator(service.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--theme-line-strong)] px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
                      >
                        <span>Рассчитать</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* STANDARDS SECTION (Macro linen / marble backdrop smoothly visible behind) */}
        <section
          id="standards"
          aria-labelledby="standards-heading"
          className="py-20 sm:py-28 px-5 sm:px-8"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="gsap-reveal max-w-2xl mb-14">
              <p className="text-sm font-medium text-accent mb-3 transition-colors">
                Стандарты студии
              </p>
              <h2
                id="standards-heading"
                className="font-display text-3xl sm:text-4xl text-ink leading-[1.12] transition-colors"
              >
                {content.standardsTitle}
              </h2>
              <p className="mt-4 text-base text-ink-secondary leading-relaxed">
                {content.standardsSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {content.standards.map((item) => (
                <article
                  key={item.index}
                  className="gsap-reveal surface-card p-7 sm:p-9 flex flex-col justify-between gap-6 shadow-[0_10px_30px_rgba(0,0,0,0.03)]"
                >
                  <div>
                    <span className="font-mono text-sm font-medium text-accent block mb-4">
                      {item.index}
                    </span>
                    <h3 className="font-display text-xl text-ink mb-3">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <p className="pt-5 border-t border-[var(--theme-line)] text-xs font-medium text-ink-muted">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE CALCULATOR */}
        <CalculatorSection
          mode={mode}
          onModeChange={handleModeChange}
          pricingInput={pricingInput}
          breakdown={breakdown}
          onUpdateInput={handleUpdatePricing}
          onOpenBooking={() => setBookingOpen(true)}
        />

        {/* PROOF & REVIEWS */}
        <section
          id="reviews"
          aria-labelledby="reviews-heading"
          className="py-20 sm:py-28 px-5 sm:px-8"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="gsap-reveal max-w-2xl mb-12">
              <p className="text-sm font-medium text-accent mb-3 transition-colors">
                Репутация
              </p>
              <h2
                id="reviews-heading"
                className="font-display text-3xl sm:text-4xl text-ink leading-[1.12] transition-colors"
              >
                {content.proofTitle}
              </h2>
              <p className="mt-4 text-base text-ink-secondary leading-relaxed">
                {content.proofSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {content.testimonials.map((t) => (
                <blockquote
                  key={t.author}
                  className="gsap-reveal surface-card p-7 sm:p-10 flex flex-col justify-between gap-8 shadow-[0_10px_30px_rgba(0,0,0,0.03)]"
                >
                  <p className="font-display text-lg sm:text-xl text-ink leading-[1.55]">
                    «{t.quote}»
                  </p>
                  <footer className="pt-5 border-t border-[var(--theme-line)] flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        {t.author}
                      </div>
                      <div className="text-xs text-ink-secondary mt-0.5">
                        {t.role} · {t.location}
                      </div>
                    </div>
                    <span className="text-xs font-mono text-ink-muted tabular-nums">
                      {t.metric}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL QUIET CONVERSION BAND */}
        <section className="py-16 sm:py-24 px-5 sm:px-8">
          <div
            className="gsap-reveal mx-auto max-w-[1200px] text-white p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xl transition-all duration-300"
            style={{
              backgroundColor: 'var(--theme-summary-bg)',
              borderRadius: 'var(--theme-radius-card)',
            }}
          >
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-4xl leading-[1.15]">
                {mode === 'business'
                  ? 'Готовы обсудить обслуживание вашего объекта в Москве'
                  : 'Освободите выходные от уборки уже на этой неделе'}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-white/70 leading-relaxed">
                {mode === 'business'
                  ? 'Сохраните предварительный расчёт в личном кабинете — технолог свяжется в течение 15 минут в рабочее время.'
                  : 'Оформите первый выезд с промокодом КАТАРО10 и сохраните адрес в личном кабинете для повторных уборок.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-accent hover:bg-accent-hover px-7 py-3.5 text-sm font-semibold text-white transition-colors duration-200 cursor-pointer whitespace-nowrap min-h-[48px]"
              >
                <span>Оформить заявку</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => setCabinetOpen(true)}
                className="rounded-full border border-white/20 hover:bg-white/10 px-6 py-3.5 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap min-h-[48px]"
              >
                Личный кабинет
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* QUIET ARCHITECTURAL FOOTER WITH RF LEGAL COMPLIANCE DETAILS */}
      <footer className="relative z-10 border-t border-[var(--theme-line)] bg-surface/95 py-12 px-5 sm:px-8 transition-colors">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start pb-8 border-b border-[var(--theme-line)]">
            <div className="md:col-span-5">
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToHash('#top');
                }}
                className="text-xl font-bold tracking-[0.06em] text-ink"
              >
                KATHARO
              </a>
              <p className="mt-3 text-sm text-ink-secondary max-w-sm leading-relaxed">
                Студия архитектурного клининга для частных резиденций и коммерческой недвижимости Москвы. Ежедневно с 08:00 до 22:00.
              </p>
              <p className="mt-3 text-xs text-ink-muted max-w-md leading-relaxed">
                ООО «КАТАРО» · ОГРН 1247700000000 · ИНН 7704000000 · 119034, г. Москва, ул. Остоженка, д. 11, пом. 4
              </p>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm text-ink-secondary">
              <div className="font-semibold text-ink mb-2">Разделы</div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {(['#services', '#standards', '#calculator', '#reviews'] as const).map((href) => (
                  <a
                    key={href}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToHash(href);
                    }}
                    className="hover:text-ink transition-colors"
                  >
                    {href === '#services'
                      ? 'Услуги'
                      : href === '#standards'
                        ? 'Стандарты'
                        : href === '#calculator'
                          ? 'Калькулятор'
                          : 'Отзывы'}
                  </a>
                ))}
              </div>
              <div className="pt-2 flex gap-4 text-xs">
                <button
                  type="button"
                  onClick={() => handleModeChange('home')}
                  className={`cursor-pointer transition-colors ${
                    mode === 'home' ? 'text-accent font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Для дома
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('business')}
                  className={`cursor-pointer transition-colors ${
                    mode === 'business' ? 'text-accent font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Для бизнеса
                </button>
              </div>
            </div>

            <div className="md:col-span-3 space-y-1.5 text-sm text-ink-secondary md:text-right">
              <div className="font-semibold text-ink mb-2">Москва</div>
              <div className="font-mono tabular-nums">+7 (495) 142-80-90</div>
              <div>info@katharo.ru</div>
              <div className="text-xs text-ink-muted pt-2">
                © 2026 KATHARO (ООО «КАТАРО»)
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs text-ink-muted">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-ink underline underline-offset-2 transition-colors cursor-pointer"
              >
                Политика обработки ПДн
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('consent')}
                className="hover:text-ink underline underline-offset-2 transition-colors cursor-pointer"
              >
                Согласие на обработку данных
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('offer')}
                className="hover:text-ink underline underline-offset-2 transition-colors cursor-pointer"
              >
                Условия и оферта
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('cookies')}
                className="hover:text-ink underline underline-offset-2 transition-colors cursor-pointer"
              >
                Файлы cookie
              </button>
            </div>
            <p className="leading-relaxed">
              Цены и расчёты не являются публичной офертой (ст. 437 ГК РФ).
            </p>
          </div>
        </div>
      </footer>

      {/* Booking Modal (Portfolio Demo + 152-FZ/156-FZ Separate Consent) */}
      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        mode={mode}
        pricingInput={pricingInput}
        breakdown={breakdown}
        onOpenLegalDoc={(doc) => setLegalDoc(doc)}
      />

      {/* Personal Account Slide-Over Drawer (Yandex ID Portfolio Stub) */}
      <CabinetDrawer
        open={cabinetOpen}
        onClose={() => setCabinetOpen(false)}
        onOpenLegalDoc={(doc) => setLegalDoc(doc)}
      />

      {/* Legal Compliance Documents Modal */}
      <LegalModal
        docType={legalDoc}
        onClose={() => setLegalDoc(null)}
        onSwitchDoc={(next) => setLegalDoc(next)}
      />

      {/* Minimal Cookie Notice Banner */}
      <CookieBanner onOpenDoc={(doc) => setLegalDoc(doc)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudioApp />
    </ErrorBoundary>
  );
}

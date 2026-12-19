import { useState } from 'react';
import { ArrowRight, Check, Minus, Plus, Tag } from 'lucide-react';
import { AUDIENCE_CONTENT } from '../data/content';
import type { AudienceMode, PricingBreakdown, PricingInput } from '../types';
import { formatHoursRu, formatRubles } from '../utils/pricing';

interface CalculatorSectionProps {
  mode: AudienceMode;
  onModeChange: (mode: AudienceMode) => void;
  pricingInput: PricingInput;
  breakdown: PricingBreakdown;
  onUpdateInput: (patch: Partial<PricingInput>) => void;
  onOpenBooking: () => void;
}

export function CalculatorSection({
  mode,
  onModeChange,
  pricingInput,
  breakdown,
  onUpdateInput,
  onOpenBooking,
}: CalculatorSectionProps) {
  const content = AUDIENCE_CONTENT[mode];
  const [promoDraft, setPromoDraft] = useState(pricingInput.promoCode);

  const activeService =
    content.services.find((s) => s.id === pricingInput.serviceId) ?? content.services[0];

  const toggleAddon = (id: string) => {
    const exists = pricingInput.addonIds.includes(id);
    const next = exists
      ? pricingInput.addonIds.filter((item) => item !== id)
      : [...pricingInput.addonIds, id];
    onUpdateInput({ addonIds: next });
  };

  const applyPromo = () => {
    onUpdateInput({ promoCode: promoDraft.trim().toUpperCase() });
  };

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-heading"
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent mb-3 transition-colors">
              Онлайн-калькулятор
            </p>
            <h2
              id="calculator-heading"
              className="font-display text-3xl sm:text-4xl text-ink leading-[1.12] transition-colors"
            >
              {content.calculatorTitle}
            </h2>
            <p
              className="mt-4 text-base text-ink/80 leading-relaxed"
              style={{ textShadow: '0 1px 14px var(--theme-canvas), 0 0 24px var(--theme-canvas)' }}
            >
              {content.calculatorSubtitle}
            </p>
          </div>

          {/* Segmented mode switcher mirrored for convenience */}
          <div
            role="tablist"
            aria-label="Тип помещения в калькуляторе"
            className="inline-flex items-center p-1 rounded-full bg-surface border border-[var(--theme-line-strong)] shadow-sm self-start lg:self-auto shrink-0 transition-colors"
          >
            {(['home', 'business'] as AudienceMode[]).map((item) => {
              const active = mode === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onModeChange(item);
                    setPromoDraft('');
                  }}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] ${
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Configuration Controls */}
          <div className="lg:col-span-7 xl:col-span-8 surface-card p-6 sm:p-10 space-y-10 shadow-[0_12px_40px_rgba(0,0,0,0.03)]">
            {/* 01. Service Type */}
            <div>
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <h3 className="text-base font-semibold text-ink">
                  01. Формат уборки
                </h3>
                <span className="text-xs text-ink-muted tabular-nums">
                  от {formatRubles(activeService.basePrice)} · {activeService.pricePerSqm} ₽/м²
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {content.services.map((service) => {
                  const active = service.id === activeService.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => onUpdateInput({ serviceId: service.id })}
                      aria-pressed={active}
                      className={`text-left surface-inner border p-4 cursor-pointer ${
                        active
                          ? 'border-accent bg-accent-soft/80'
                          : 'border-[var(--theme-line)] bg-surface-subtle/75 hover:border-[var(--theme-line-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-sm font-semibold text-ink">
                          {service.shortTitle}
                        </span>
                        <span className="font-mono text-xs text-ink-secondary tabular-nums shrink-0">
                          {service.pricePerSqm} ₽/м²
                        </span>
                      </div>
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {service.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-[var(--theme-line)]" />

            {/* 02. Area & Zones */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 items-start">
              <div className="sm:col-span-7">
                <div className="flex items-baseline justify-between mb-4">
                  <label
                    htmlFor="area-range"
                    className="text-base font-semibold text-ink"
                  >
                    02. {content.areaLabel}
                  </label>
                  <span className="font-mono text-2xl font-medium text-ink tabular-nums">
                    {pricingInput.areaSqm} м²
                  </span>
                </div>
                <input
                  id="area-range"
                  type="range"
                  className="studio-slider"
                  min={content.areaMin}
                  max={content.areaMax}
                  step={content.areaStep}
                  value={pricingInput.areaSqm}
                  onChange={(e) => onUpdateInput({ areaSqm: Number(e.target.value) })}
                />
                <div className="flex justify-between mt-2.5 text-xs text-ink-muted font-mono tabular-nums">
                  <span>{content.areaMin} м²</span>
                  <span>{Math.round((content.areaMin + content.areaMax) / 2)} м²</span>
                  <span>{content.areaMax} м²</span>
                </div>
              </div>

              <div className="sm:col-span-5">
                <span className="block text-base font-semibold text-ink mb-1">
                  {mode === 'business' ? 'Ключевые зоны' : 'Санузлы'}
                </span>
                <span className="block text-xs text-ink-muted mb-3">
                  {mode === 'business' ? 'Переговорные и санузлы' : 'Ванные и душевые комнаты'}
                </span>
                <div className="inline-flex items-center justify-between w-full max-w-[200px] rounded-full border border-[var(--theme-line-strong)] bg-surface-subtle p-1">
                  <button
                    type="button"
                    aria-label="Уменьшить количество зон"
                    onClick={() =>
                      onUpdateInput({
                        zonesCount: Math.max(content.zonesMin, pricingInput.zonesCount - 1),
                      })
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-surface border border-[var(--theme-line)] text-ink hover:bg-accent-soft transition-colors cursor-pointer disabled:opacity-40"
                    disabled={pricingInput.zonesCount <= content.zonesMin}
                  >
                    <Minus className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                  <span
                    data-testid="zones-count"
                    className="font-mono text-lg font-medium text-ink tabular-nums"
                  >
                    {pricingInput.zonesCount}
                  </span>
                  <button
                    type="button"
                    aria-label="Увеличить количество зон"
                    onClick={() =>
                      onUpdateInput({
                        zonesCount: Math.min(content.zonesMax, pricingInput.zonesCount + 1),
                      })
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-surface border border-[var(--theme-line)] text-ink hover:bg-accent-soft transition-colors cursor-pointer disabled:opacity-40"
                    disabled={pricingInput.zonesCount >= content.zonesMax}
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                </div>
              </div>
            </div>

            <div className="h-px bg-[var(--theme-line)]" />

            {/* 03. Frequency */}
            <div>
              <h3 className="text-base font-semibold text-ink mb-4">
                03. Периодичность
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {content.frequencies.map((freq) => {
                  const active = pricingInput.frequencyId === freq.id;
                  return (
                    <button
                      key={freq.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateInput({ frequencyId: freq.id })}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap min-h-[42px] ${
                        active
                          ? 'border-ink bg-ink text-white'
                          : 'border-[var(--theme-line-strong)] bg-surface text-ink hover:border-accent'
                      }`}
                    >
                      <span>{freq.label}</span>
                      {freq.note && (
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            active ? 'text-[var(--theme-summary-accent)]' : 'text-accent'
                          }`}
                        >
                          {freq.note}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-[var(--theme-line)]" />

            {/* 04. Add-ons */}
            <div>
              <h3 className="text-base font-semibold text-ink mb-4">
                04. Дополнительные опции
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {content.addons.map((addon) => {
                  const selected = pricingInput.addonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex items-center justify-between gap-3 surface-inner border px-4 py-3.5 text-left cursor-pointer min-h-[54px] ${
                        selected
                          ? 'border-accent bg-accent-soft/80'
                          : 'border-[var(--theme-line)] bg-surface-subtle/75 hover:border-[var(--theme-line-strong)]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            selected
                              ? 'border-accent bg-accent text-white'
                              : 'border-[var(--theme-line-strong)] bg-surface'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                        </span>
                        <span className="text-sm font-medium text-ink leading-snug">
                          {addon.label}
                        </span>
                      </span>
                      <span className="font-mono text-xs text-ink-secondary tabular-nums whitespace-nowrap shrink-0">
                        +{formatRubles(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Summary Card */}
          <aside
            className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 text-white p-7 sm:p-8 shadow-xl transition-all duration-300"
            style={{
              backgroundColor: 'var(--theme-summary-bg)',
              borderRadius: 'var(--theme-radius-card)',
            }}
          >
            <div className="flex items-baseline justify-between gap-2 mb-6">
              <span className="text-sm text-white/65">Предварительный расчёт</span>
              <span className="text-xs font-mono text-white/65 tabular-nums">
                {pricingInput.areaSqm} м² · {formatHoursRu(breakdown.estimatedHours)}
              </span>
            </div>

            <div
              data-testid="calculator-total"
              className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] tabular-nums mb-2"
            >
              {formatRubles(breakdown.total)}
            </div>
            <p className="text-xs text-white/60 mb-7">
              Команда: {breakdown.crewSize}{' '}
              {breakdown.crewSize === 1
                ? 'мастер'
                : breakdown.crewSize < 5
                  ? 'мастера'
                  : 'мастеров'}{' '}
              · ориентировочно {formatHoursRu(breakdown.estimatedHours)}
            </p>

            {/* Line breakdown */}
            <div className="space-y-3 text-sm border-t border-white/10 pt-5 mb-6">
              <div className="flex justify-between gap-4">
                <span className="text-white/70">{activeService.shortTitle}</span>
                <span className="font-mono tabular-nums">
                  {formatRubles(breakdown.baseTotal + breakdown.areaTotal)}
                </span>
              </div>
              {breakdown.zonesTotal > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-white/70">Дополнительные зоны</span>
                  <span className="font-mono tabular-nums">
                    {formatRubles(breakdown.zonesTotal)}
                  </span>
                </div>
              )}
              {breakdown.addonsTotal > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-white/70">
                    Дополнительные опции ({pricingInput.addonIds.length})
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatRubles(breakdown.addonsTotal)}
                  </span>
                </div>
              )}
              {breakdown.frequencyDiscountAmount > 0 && (
                <div className="flex justify-between gap-4 text-[var(--theme-summary-accent)]">
                  <span>
                    Скидка за график (−{Math.round(breakdown.frequencyDiscountRate * 100)}%)
                  </span>
                  <span className="font-mono tabular-nums">
                    −{formatRubles(breakdown.frequencyDiscountAmount)}
                  </span>
                </div>
              )}
              {breakdown.promoDiscountAmount > 0 && (
                <div className="flex justify-between gap-4 text-[var(--theme-summary-accent)]">
                  <span>Промокод {breakdown.appliedPromoCode}</span>
                  <span className="font-mono tabular-nums">
                    −{formatRubles(breakdown.promoDiscountAmount)}
                  </span>
                </div>
              )}
            </div>

            {/* Promo input */}
            <div className="mb-6">
              <label htmlFor="promo-code-input" className="sr-only">
                Промокод
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40"
                    strokeWidth={1.6}
                  />
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoDraft}
                    onChange={(e) => setPromoDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        applyPromo();
                      }
                    }}
                    placeholder="Промокод"
                    maxLength={32}
                    className="w-full rounded-full bg-white/10 border border-white/15 pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[var(--theme-summary-accent)] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={applyPromo}
                  className="rounded-full border border-white/20 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Применить
                </button>
              </div>
              {breakdown.promoMessage ? (
                <p
                  className={`mt-2 text-xs ${
                    breakdown.promoValid ? 'text-[var(--theme-summary-accent)]' : 'text-[#FCA5A5]'
                  }`}
                >
                  {breakdown.promoMessage}
                </p>
              ) : (
                <p className="mt-2 text-xs text-white/45">{content.promoHint}</p>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenBooking}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-accent hover:bg-accent-hover px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-200 cursor-pointer whitespace-nowrap min-h-[48px]"
            >
              <span>Оформить заявку</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>

            <p className="mt-4 text-xs text-white/50 text-center leading-relaxed">
              {content.billingNote}. Расчёт носит справочный характер и не является публичной офертой (ст. 437 ГК РФ).
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, X } from 'lucide-react';
import { AUDIENCE_CONTENT, MOSCOW_DISTRICTS } from '../data/content';
import type {
  AudienceMode,
  BookingFormValues,
  PricingBreakdown,
  PricingInput,
  ValidationErrors,
} from '../types';
import {
  LIMITS,
  formatHoursRu,
  formatRubles,
  formatShortDateRu,
  getTomorrowIsoDate,
  hasValidationErrors,
  validateBookingForm,
} from '../utils/pricing';
import { YandexMark } from './CabinetDrawer';
import type { LegalDocType } from './LegalModal';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  mode: AudienceMode;
  pricingInput: PricingInput;
  breakdown: PricingBreakdown;
  onOpenLegalDoc: (doc: LegalDocType) => void;
}

const TIME_SLOTS_HOME = ['09:00–12:00', '12:00–15:00', '15:00–18:00', '18:00–21:00'];
const TIME_SLOTS_BIZ = ['06:00–09:00', '09:00–12:00', '19:00–22:00', '22:00–04:00'];

export function BookingModal({
  open,
  onClose,
  mode,
  pricingInput,
  breakdown,
  onOpenLegalDoc,
}: BookingModalProps) {
  const content = AUDIENCE_CONTENT[mode];
  const service =
    content.services.find((s) => s.id === pricingInput.serviceId) ?? content.services[0];
  const frequency =
    content.frequencies.find((f) => f.id === pricingInput.frequencyId) ??
    content.frequencies[0];
  const timeSlots = mode === 'business' ? TIME_SLOTS_BIZ : TIME_SLOTS_HOME;

  const [values, setValues] = useState<BookingFormValues>({
    contactName: '',
    phone: '',
    address: '',
    district: MOSCOW_DISTRICTS[0],
    scheduledDate: getTomorrowIsoDate(),
    scheduledTime: timeSlots[0],
    companyName: '',
    inn: '',
    notes: '',
  });
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [demoOrderCode, setDemoOrderCode] = useState<string | null>(null);
  const [yandexStubHint, setYandexStubHint] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDemoOrderCode(null);
    setErrors({});
    setConsentChecked(false);
    setConsentError(null);
    setYandexStubHint(false);
    setValues((prev) => ({
      ...prev,
      scheduledTime: timeSlots.includes(prev.scheduledTime) ? prev.scheduledTime : timeSlots[0],
    }));
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingForm(values, mode);
    setErrors(validation);

    let hasConsentErr = false;
    if (!consentChecked) {
      setConsentError(
        'Необходимо подтвердить согласие на обработку персональных данных.',
      );
      hasConsentErr = true;
    } else {
      setConsentError(null);
    }

    if (hasValidationErrors(validation) || hasConsentErr) {
      return;
    }

    const code = `KT-${Math.floor(100000 + Math.random() * 899999)}`;
    setDemoOrderCode(code);
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D12]/55 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="relative w-full max-w-2xl bg-surface border border-[var(--theme-line-strong)] p-6 sm:p-8 shadow-2xl my-auto max-h-[92vh] overflow-y-auto transition-all duration-300"
        style={{ borderRadius: 'var(--theme-radius-card)' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно оформления"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--theme-line-strong)] text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>

        {demoOrderCode ? (
          <div className="py-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent">
              <CheckCircle2 className="h-7 w-7" strokeWidth={1.8} />
            </div>
            <h2
              id="booking-modal-title"
              className="font-display text-2xl sm:text-3xl text-ink mb-2"
            >
              Заявка принята
            </h2>
            <p className="text-sm text-ink-secondary max-w-md mx-auto leading-relaxed mb-4">
              {service.title} на {pricingInput.areaSqm} м² запланирована на{' '}
              <span className="font-medium text-ink">
                {formatShortDateRu(values.scheduledDate)} ({values.scheduledTime})
              </span>
              . Предварительный расчёт —{' '}
              <span className="font-mono font-medium text-ink tabular-nums">
                {formatRubles(breakdown.total)}
              </span>
              .
            </p>
            <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed mb-5">
              Менеджер свяжется с вами в ближайшее время для подтверждения деталей выезда.
            </p>
            <div className="text-xs font-mono text-ink-muted mb-8">
              Номер заявки: {demoOrderCode}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-ink hover:bg-accent px-7 py-3 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Вернуться на сайт
            </button>
          </div>
        ) : (
          <>
            <div className="pr-10 mb-6">
              <p className="text-xs font-medium text-accent mb-1.5">
                {mode === 'business'
                  ? 'Заявка для коммерческого объекта'
                  : 'Заявка для жилого пространства'}
              </p>
              <h2
                id="booking-modal-title"
                className="font-display text-2xl text-ink"
              >
                Подтвердите детали выезда
              </h2>
            </div>

            {/* Compact summary strip */}
            <div className="surface-inner bg-canvas border border-[var(--theme-line)] px-4 py-3.5 mb-6 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="text-ink-secondary">
                <span className="font-semibold text-ink">{service.shortTitle}</span>
                <span className="mx-2 opacity-30">·</span>
                <span className="tabular-nums">{pricingInput.areaSqm} м²</span>
                <span className="mx-2 opacity-30">·</span>
                <span>{frequency.label}</span>
                <span className="mx-2 opacity-30">·</span>
                <span className="tabular-nums">{formatHoursRu(breakdown.estimatedHours)}</span>
              </div>
              <div className="font-mono text-lg font-semibold text-ink tabular-nums">
                {formatRubles(breakdown.total)}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'business' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-company"
                      className="block text-xs font-medium text-ink-secondary mb-1.5"
                    >
                      Название компании *
                    </label>
                    <input
                      id="booking-company"
                      type="text"
                      maxLength={LIMITS.companyNameMax}
                      value={values.companyName}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, companyName: e.target.value }))
                      }
                      placeholder="ООО «Вектор»"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-surface text-ink focus:outline-none focus:border-accent ${
                        errors.companyName ? 'border-[#DC2626]' : 'border-[var(--theme-line-strong)]'
                      }`}
                    />
                    {errors.companyName && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors.companyName}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="booking-inn"
                      className="block text-xs font-medium text-ink-secondary mb-1.5"
                    >
                      ИНН (для счёта и ЭДО)
                    </label>
                    <input
                      id="booking-inn"
                      type="text"
                      inputMode="numeric"
                      maxLength={LIMITS.innMax}
                      value={values.inn}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          inn: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      placeholder="7703000000"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums bg-surface text-ink focus:outline-none focus:border-accent ${
                        errors.inn ? 'border-[#DC2626]' : 'border-[var(--theme-line-strong)]'
                      }`}
                    />
                    {errors.inn && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors.inn}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    Контактное лицо *
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    maxLength={LIMITS.contactNameMax}
                    value={values.contactName}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, contactName: e.target.value }))
                    }
                    placeholder="Александр"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-surface text-ink focus:outline-none focus:border-accent ${
                      errors.contactName ? 'border-[#DC2626]' : 'border-[var(--theme-line-strong)]'
                    }`}
                  />
                  {errors.contactName && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors.contactName}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    Телефон *
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    maxLength={LIMITS.phoneMax}
                    value={values.phone}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="+7 999 123-45-67"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums bg-surface text-ink focus:outline-none focus:border-accent ${
                      errors.phone ? 'border-[#DC2626]' : 'border-[var(--theme-line-strong)]'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-7">
                  <label
                    htmlFor="booking-address"
                    className="block text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    Адрес в Москве *
                  </label>
                  <input
                    id="booking-address"
                    type="text"
                    maxLength={LIMITS.addressMax}
                    value={values.address}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, address: e.target.value }))
                    }
                    placeholder={
                      mode === 'business'
                        ? 'Пресненская наб., 12, этаж 18'
                        : 'ул. Остоженка, 11, кв. 42'
                    }
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-surface text-ink focus:outline-none focus:border-accent ${
                      errors.address ? 'border-[#DC2626]' : 'border-[var(--theme-line-strong)]'
                    }`}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors.address}</p>
                  )}
                </div>
                <div className="sm:col-span-5">
                  <label
                    htmlFor="booking-district"
                    className="block text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    Район
                  </label>
                  <select
                    id="booking-district"
                    value={values.district}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, district: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--theme-line-strong)] px-3 py-2.5 text-sm bg-surface text-ink focus:outline-none focus:border-accent"
                  >
                    {MOSCOW_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="flex items-center gap-1.5 text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Дата выезда *</span>
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={getTomorrowIsoDate()}
                    value={values.scheduledDate}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, scheduledDate: e.target.value }))
                    }
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-surface text-ink focus:outline-none focus:border-accent ${
                      errors.scheduledDate ? 'border-[#DC2626]' : 'border-[var(--theme-line-strong)]'
                    }`}
                  />
                  {errors.scheduledDate && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors.scheduledDate}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="booking-time"
                    className="flex items-center gap-1.5 text-xs font-medium text-ink-secondary mb-1.5"
                  >
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Интервал приезда *</span>
                  </label>
                  <select
                    id="booking-time"
                    value={values.scheduledTime}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, scheduledTime: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--theme-line-strong)] px-3 py-2.5 text-sm bg-surface text-ink focus:outline-none focus:border-accent"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-medium text-ink-secondary mb-1.5"
                >
                  Комментарий (пропуск, домофон, пожелания к составам)
                </label>
                <textarea
                  id="booking-notes"
                  rows={2}
                  maxLength={LIMITS.notesMax}
                  value={values.notes}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder={
                    mode === 'business'
                      ? 'Нужен пропуск на разгрузку, доступ через северный вход'
                      : 'Пожалуйста, без запаха хвои, есть кот'
                  }
                  className="w-full rounded-xl border border-[var(--theme-line-strong)] px-3.5 py-2.5 text-sm bg-surface text-ink focus:outline-none focus:border-accent resize-none"
                />
              </div>

              {/* Separate unchecked personal data consent checkbox (152-FZ / 156-FZ) */}
              <div className="pt-1">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    id="booking-consent"
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => {
                      setConsentChecked(e.target.checked);
                      if (e.target.checked) setConsentError(null);
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-[var(--theme-line-strong)] accent-[var(--theme-accent)] cursor-pointer shrink-0"
                  />
                  <span className="text-xs text-ink-secondary leading-relaxed">
                    Я даю отдельное{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenLegalDoc('consent');
                      }}
                      className="underline underline-offset-2 text-ink hover:text-accent cursor-pointer"
                    >
                      согласие на обработку персональных данных
                    </button>{' '}
                    и ознакомлен(а) с{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenLegalDoc('privacy');
                      }}
                      className="underline underline-offset-2 text-ink hover:text-accent cursor-pointer"
                    >
                      Политикой конфиденциальности
                    </button>
                    .
                  </span>
                </label>
                {consentError && (
                  <p role="alert" className="mt-1.5 text-xs text-[#DC2626] pl-7">
                    {consentError}
                  </p>
                )}
              </div>

              {yandexStubHint && (
                <div
                  role="status"
                  className="rounded-xl bg-accent-soft/80 border border-accent/25 px-4 py-2.5 text-xs text-ink leading-relaxed"
                >
                  Вход через Яндекс ID временно недоступен. Пожалуйста, заполните поля формы вручную.
                </div>
              )}

              <div className="pt-2 border-t border-[var(--theme-line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setYandexStubHint(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--theme-line-strong)] bg-surface hover:bg-surface-subtle px-5 py-2.5 text-xs font-semibold text-ink transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
                >
                  <YandexMark />
                  <span>Заполнить через Яндекс ID</span>
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-accent hover:bg-accent-hover px-7 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  Оформить заявку
                </button>
              </div>
              <p className="text-[11px] text-ink-muted leading-snug">
                Расчёт носит справочный характер и не является публичной офертой (ст. 437 ч. 2 ГК РФ).
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

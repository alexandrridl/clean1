import { useEffect, useState } from 'react';
import { Info, X } from 'lucide-react';
import type { LegalDocType } from './LegalModal';

interface CabinetDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenLegalDoc: (doc: LegalDocType) => void;
}

export function YandexMark() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FC3F1D] text-white font-bold text-[12px] leading-none"
    >
      Я
    </span>
  );
}

export function CabinetDrawer({ open, onClose, onOpenLegalDoc }: CabinetDrawerProps) {
  const [noticeVisible, setNoticeVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setNoticeVisible(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex justify-end bg-[#0B0D12]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cabinet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="relative flex h-full w-full max-w-lg flex-col bg-canvas shadow-2xl border-l border-[var(--theme-line-strong)] transition-colors duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--theme-line)] bg-surface px-6 py-5">
          <div>
            <h2 id="cabinet-title" className="font-display text-xl text-ink">
              Личный кабинет
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Управление заказами и адресами
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть личный кабинет"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--theme-line-strong)] text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Body */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto p-6 flex flex-col justify-between gap-6"
        >
          <div>
            <h3 className="font-display text-2xl text-ink mb-2.5">
              Все ваши объекты и заказы в одном месте
            </h3>
            <p className="text-sm text-ink-secondary leading-relaxed mb-6">
              Войдите через Яндекс ID, чтобы сохранять расчёты, управлять выездами для квартиры или офиса, хранить адреса и повторять уборку в один клик.
            </p>

            <div className="space-y-4 border-t border-[var(--theme-line)] pt-5 mb-7">
              <div>
                <div className="text-sm font-semibold text-ink">
                  01. История и статусы заявок
                </div>
                <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                  Даты выезда, состав работ, фиксированная сумма и быстрый повтор уборки в один клик.
                </p>
              </div>
              <div>
                <div className="text-sm font-semibold text-ink">
                  02. Адреса в Москве
                </div>
                <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                  Сохраняйте квартиру, загородный дом или несколько офисов с их площадью.
                </p>
              </div>
              <div>
                <div className="text-sm font-semibold text-ink">
                  03. Реквизиты для бизнеса
                </div>
                <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                  Название компании и ИНН подставляются автоматически при оформлении сметы и договора.
                </p>
              </div>
            </div>

            {noticeVisible && (
              <div
                role="status"
                className="mb-4 rounded-xl bg-accent-soft/85 border border-accent/25 px-4 py-3 text-xs text-ink leading-relaxed flex items-start gap-2.5"
              >
                <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" strokeWidth={1.9} />
                <span>
                  Вход через Яндекс ID временно недоступен. Вы можете рассчитать стоимость и оформить заявку напрямую на сайте или по телефону +7 (495) 142-80-90.
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setNoticeVisible(true)}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#111111] hover:bg-[#222222] px-6 py-3.5 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap min-h-[48px] shadow-sm"
            >
              <YandexMark />
              <span>Войти через Яндекс ID</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[var(--theme-line)] space-y-1.5">
            <p className="text-xs text-ink-muted leading-relaxed">
              Ваши контакты и история заказов видны только вам.{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLegalDoc('privacy');
                }}
                className="underline underline-offset-2 text-ink-secondary hover:text-accent transition-colors cursor-pointer"
              >
                Политика обработки ПДн
              </button>
              .
            </p>
            <div className="text-[11px] text-ink-muted">
              KATHARO · Москва
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

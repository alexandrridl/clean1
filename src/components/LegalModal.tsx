import { useEffect } from 'react';
import { X } from 'lucide-react';

export type LegalDocType = 'privacy' | 'consent' | 'offer' | 'cookies';

interface LegalModalProps {
  docType: LegalDocType | null;
  onClose: () => void;
  onSwitchDoc: (next: LegalDocType) => void;
}

const DOC_TABS: { id: LegalDocType; label: string }[] = [
  { id: 'privacy', label: 'Политика ПДн' },
  { id: 'consent', label: 'Согласие' },
  { id: 'offer', label: 'Условия и оферта' },
  { id: 'cookies', label: 'Файлы cookie' },
];

export function LegalModal({ docType, onClose, onSwitchDoc }: LegalModalProps) {
  useEffect(() => {
    if (!docType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [docType, onClose]);

  if (!docType) return null;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D12]/55 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="relative w-full max-w-2xl bg-surface border border-[var(--theme-line-strong)] p-6 sm:p-8 shadow-2xl my-auto max-h-[88vh] flex flex-col transition-all duration-300"
        style={{ borderRadius: 'var(--theme-radius-card)' }}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--theme-line)]">
          <div>
            <p className="text-xs font-medium text-accent mb-1">
              Правовая информация
            </p>
            <h2 id="legal-modal-title" className="font-display text-xl sm:text-2xl text-ink">
              {docType === 'privacy' && 'Политика обработки персональных данных'}
              {docType === 'consent' && 'Согласие на обработку персональных данных'}
              {docType === 'offer' && 'Пользовательское соглашение и условия оферты'}
              {docType === 'cookies' && 'Политика использования файлов cookie'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть документ"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--theme-line-strong)] text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Document tabs */}
        <div className="flex flex-wrap gap-1.5 py-3 border-b border-[var(--theme-line)]">
          {DOC_TABS.map((t) => {
            const active = docType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSwitchDoc(t.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-ink text-white'
                    : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable body */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto pt-5 pr-1 space-y-4 text-sm text-ink-secondary leading-relaxed"
        >
          {docType === 'privacy' && (
            <>
              <p>
                Настоящая Политика разработана в соответствии с Федеральным законом от 27.07.2006 № 152-ФЗ «О персональных данных».
              </p>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">1. Оператор персональных данных</h3>
                <p>
                  ООО «КАТАРО» (KATHARO). Юридический адрес: 119034, г. Москва, ул. Остоженка, д. 11, пом. 4. ОГРН 1247700000000, ИНН 7704000000. Электронная почта для обращений: info@katharo.ru.
                </p>
              </section>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">2. Цели и состав обработки</h3>
                <p>
                  Обрабатываются имя контактного лица, номер телефона, адрес объекта, выбранные услуги и дата выезда — исключительно для расчёта стоимости, подтверждения заявки, заключения договора и ведения истории заказов.
                </p>
              </section>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">3. Хранение и защита данных</h3>
                <p>
                  Запись, систематизация и хранение персональных данных граждан РФ осуществляются на серверах, расположенных на территории Российской Федерации. Принимаются необходимые организационные и технические меры защиты от неправомерного доступа.
                </p>
              </section>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">4. Права субъекта данных</h3>
                <p>
                  Вы вправе запросить сведения об обработке, уточнить, заблокировать или удалить свои персональные данные, а также отозвать согласие, направив запрос на info@katharo.ru.
                </p>
              </section>
            </>
          )}

          {docType === 'consent' && (
            <>
              <p>
                Настоящее согласие оформляется отдельным документом в соответствии с требованиями Федерального закона № 152-ФЗ.
              </p>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">Текст согласия</h3>
                <p>
                  Проставляя отметку в форме заявки, пользователь свободно, своей волей и в своём интересе даёт согласие ООО «КАТАРО» (ИНН 7704000000) на автоматизированную и неавтоматизированную обработку следующих данных: имя, телефон, адрес уборки, дата и время выезда, наименование компании и ИНН (для юридических лиц).
                </p>
              </section>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">Действия и срок действия</h3>
                <p>
                  Согласие выдаётся на сбор, запись, систематизацию, хранение, уточнение, использование и удаление данных в целях обратной связи, расчёта стоимости и исполнения договора. Срок действия — до достижения целей обработки либо до отзыва согласия по адресу info@katharo.ru.
                </p>
              </section>
            </>
          )}

          {docType === 'offer' && (
            <>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">1. Информационный характер расчётов</h3>
                <p>
                  Расчёты в онлайн-калькуляторе, тарифы и примеры скидок на данном сайте носят справочный характер и не являются публичной офертой (ст. 437 ч. 2 ГК РФ). Итоговая стоимость определяется после подтверждения параметров объекта и закрепляется в договоре или заказе-наряде.
                </p>
              </section>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">2. Условия промокодов и акций</h3>
                <p>
                  Промокоды КАТАРО10 (−10% на первый визит для жилых помещений) и БИЗНЕС15 (−15% на запуск коммерческого объекта) не суммируются с иными специальными предложениями и акциями.
                </p>
              </section>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">3. Информация об исполнителе</h3>
                <p>
                  ООО «КАТАРО» · г. Москва, ул. Остоженка, д. 11, пом. 4 · Ежедневно с 08:00 до 22:00 · +7 (495) 142-80-90 · info@katharo.ru.
                </p>
              </section>
            </>
          )}

          {docType === 'cookies' && (
            <>
              <p>
                Сайт использует минимальный объём технических файлов cookie и данных локального хранилища браузера, необходимых для корректной работы интерфейса.
              </p>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">Какие данные сохраняются</h3>
                <p>
                  Сохраняется выбор параметров интерфейса и статус подтверждения уведомления о файлах cookie. Рекламные трекеры и сторонние профилирующие счётчики не используются.
                </p>
              </section>
              <section className="space-y-1.5">
                <h3 className="font-semibold text-ink">Управление настройками</h3>
                <p>
                  Вы можете в любой момент ограничить или удалить файлы cookie в настройках вашего браузера.
                </p>
              </section>
            </>
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-[var(--theme-line)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-ink hover:bg-accent px-6 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            Понятно
          </button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import type { LegalDocType } from './LegalModal';

interface CookieBannerProps {
  onOpenDoc: (doc: LegalDocType) => void;
}

const STORAGE_KEY = 'katharo_cookie_notice_accepted_v1';

export function CookieBanner({ onOpenDoc }: CookieBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const handleAccept = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    setVisible(false);
  };

  return (
    <aside
      aria-label="Уведомление об использовании файлов cookie"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-[780px] surface-card border border-[var(--theme-line-strong)] shadow-[0_14px_38px_rgba(0,0,0,0.10)] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300"
      style={{ borderRadius: 'var(--theme-radius-inner)' }}
    >
      <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
        Мы используем только технические файлы cookie для корректной работы сайта. Продолжая просмотр, вы соглашаетесь с{' '}
        <button
          type="button"
          onClick={() => onOpenDoc('cookies')}
          className="underline underline-offset-2 text-ink hover:text-accent transition-colors cursor-pointer"
        >
          политикой cookie
        </button>
        .
      </p>
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onOpenDoc('privacy')}
          className="rounded-full border border-[var(--theme-line-strong)] px-4 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
        >
          Подробнее
        </button>
        <button
          type="button"
          onClick={handleAccept}
          className="rounded-full bg-ink hover:bg-accent px-5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
        >
          Принять
        </button>
      </div>
    </aside>
  );
}

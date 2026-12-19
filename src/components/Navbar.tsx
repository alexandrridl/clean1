import { useState } from 'react';
import { Menu, User, X } from 'lucide-react';

interface NavbarProps {
  onOpenCabinet: () => void;
  onNavigate?: (href: string) => void;
}

const NAV_LINKS = [
  { href: '#services', label: 'Услуги' },
  { href: '#standards', label: 'Стандарты' },
  { href: '#calculator', label: 'Калькулятор' },
  { href: '#reviews', label: 'Отзывы' },
];

export function Navbar({ onOpenCabinet, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const accountLabel = 'Личный кабинет';

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
    setMobileOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-[var(--theme-line)] transition-colors duration-300"
      style={{ backgroundColor: 'var(--theme-header-bg)' }}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, '#top')}
          className="text-xl font-bold tracking-[0.06em] text-ink whitespace-nowrap shrink-0 transition-colors"
        >
          KATHARO
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="whitespace-nowrap shrink-0 py-1 hover:text-ink transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCabinet}
            aria-label="Открыть личный кабинет"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-accent transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <User className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            <span className="max-w-[130px] truncate">{accountLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-full border border-[var(--theme-line-strong)] bg-surface w-10 h-10 text-ink cursor-pointer shrink-0"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.8} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen && (
        <nav
          aria-label="Мобильная навигация"
          className="md:hidden border-t border-[var(--theme-line)] bg-surface px-5 py-4"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="py-3 text-base font-medium text-ink border-b border-[var(--theme-line)] last:border-b-0"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

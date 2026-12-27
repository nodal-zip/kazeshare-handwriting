import { ArrowRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AppScreen, BackendMode } from '../types/transfer';
import { Logo } from './Logo';

interface NavbarProps {
  currentScreen: AppScreen;
  backendMode: BackendMode;
  onNavigate: (screen: AppScreen) => void;
}

const SECTION_LINKS = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'lifecycle', label: 'File lifetime' },
  { id: 'faq', label: 'FAQ' },
] as const;

export function Navbar({ currentScreen, backendMode, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isHome = currentScreen === 'home';
  const statusLabel = backendMode === 'cloud-api' ? 'Connected' : 'Preview build';

  useEffect(() => { setMobileOpen(false); }, [currentScreen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const goSection = (id: string) => {
    setMobileOpen(false);
    if (isHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onNavigate('home');
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const goScreen = (screen: AppScreen) => {
    setMobileOpen(false);
    onNavigate(screen);
  };

  return (
    <header className="ks-header ks-header-editorial">
      <div className="ks-container ks-header-inner">
        <button type="button" className="ks-brand" onClick={() => goScreen('home')} aria-label="Kazeshare home">
          <Logo size={25} />
        </button>

        {isHome && (
          <nav className="ks-nav" aria-label="Primary navigation">
            {SECTION_LINKS.map((link) => (
              <button key={link.id} type="button" className="ks-nav-link" onClick={() => goSection(link.id)}>
                {link.label}
              </button>
            ))}
          </nav>
        )}

        <div className="ks-header-actions">
          <span className="ks-header-status" title={backendMode === 'cloud-api' ? 'Connected to a transfer server' : 'Transfers stay in this browser preview'}>
            <span className={'ks-status-dot ' + (backendMode === 'cloud-api' ? 'ks-status-dot--success' : 'ks-status-dot--idle')} aria-hidden="true" />
            {statusLabel}
          </span>
          {isHome && (
            <>
              <button type="button" className="ks-btn ks-btn--quiet ks-btn--sm ks-header-receive" onClick={() => goScreen('receive')}>Receive</button>
              <button type="button" className="ks-btn ks-btn--primary ks-btn--sm ks-header-send" onClick={() => goScreen('send')}>
                Send a file <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button type="button" className="ks-menu-btn" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} aria-controls="ks-mobile-nav">
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </>
          )}
        </div>
      </div>

      {isHome && (
        <div id="ks-mobile-nav" className={'ks-mobile-nav ' + (mobileOpen ? 'is-open' : '')}>
          <nav aria-label="Mobile navigation">
            {SECTION_LINKS.map((link) => (
              <button key={link.id} type="button" className="ks-nav-link" onClick={() => goSection(link.id)}>
                {link.label}
              </button>
            ))}
          </nav>
          <div className="ks-mobile-nav-actions">
            <button type="button" className="ks-btn ks-btn--secondary ks-btn--block" onClick={() => goScreen('receive')}>Receive a file</button>
            <button type="button" className="ks-btn ks-btn--primary ks-btn--block" onClick={() => goScreen('send')}>
              Send a file <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

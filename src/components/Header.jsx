import { useEffect, useRef, useState } from 'react';
import Icon, { Logo } from './Icon.jsx';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export default function Header({ page, theme, onToggleTheme, onSearch, menuOpen, onMenu, menuRef }) {
  const tabs = [
    { id: 'tutorials', label: 'Tutorials', icon: 'book', href: '#/', active: page === 'home' || page === 'lesson' },
    { id: 'playground', label: 'Playground', icon: 'play', href: '#/playground', active: page === 'playground' },
    { id: 'reference', label: 'Reference', icon: 'layers', href: '#/reference', active: page === 'reference' },
  ];
  return (
    <header className="header">
      <button
        ref={menuRef}
        className="tool-btn menu-btn"
        onClick={onMenu}
        aria-label={menuOpen ? 'Close course contents' : 'Open course contents'}
        aria-expanded={menuOpen}
        aria-controls="course-contents"
      >
        <Icon name={menuOpen ? 'close' : 'menu'} size={19} />
      </button>
      <a className="brand" href="#/" aria-label="Python Visualized — home">
        <Logo />
        <span className="brand__text">
          <strong>Python Visualized</strong>
          <small>How Python works, drawn step by step</small>
        </span>
      </a>
      <nav className="topnav" aria-label="Sections">
        {tabs.map((t) => (
          <a key={t.id} href={t.href} className={`topnav__item${t.active ? ' is-active' : ''}`} aria-current={t.active ? 'page' : undefined}>
            <Icon name={t.icon} size={20} stroke={1.7} />
            <span>{t.label}</span>
          </a>
        ))}
      </nav>
      <div className="header__tools">
        <button className="search" onClick={onSearch} aria-label="Search lessons">
          <Icon name="search" size={17} />
          <span className="search__hint">Search lessons…</span>
          <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <LangMenu />
        <button className="tool-btn" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title="Toggle theme">
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>
      </div>
    </header>
  );
}

function LangMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className="lang" ref={ref}>
      <button className={`lang__btn${open ? ' is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
        <Icon name="globe" size={16} />
        <span>EN</span>
        <Icon name="chev-down" size={13} />
      </button>
      {open && (
        <div className="lang__menu" role="menu">
          <div className="lang__head">Language</div>
          <button className="lang__item is-on" role="menuitemradio" aria-checked="true" onClick={() => setOpen(false)}>
            <span className="lang__tile">EN</span>
            <span className="lang__names">
              <b>English</b>
              <span>English</span>
            </span>
          </button>
          <div className="lang__item is-soon" aria-disabled="true">
            <span className="lang__tile">+</span>
            <span className="lang__names">
              <b>More languages</b>
              <span>coming later</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

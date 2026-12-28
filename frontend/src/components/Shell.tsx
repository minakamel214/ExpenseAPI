import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { api, type Category } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useDialogFocus } from '../lib/focus';
import { useDataRefresh } from '../lib/refresh';
import { ExpenseDialog } from './ExpenseDialog';

const NAV = [
  { to: '/', label: 'نظرة عامة', icon: '◈' },
  { to: '/expenses', label: 'المصاريف', icon: '☰' },
  { to: '/categories', label: 'التصنيفات', icon: '◉' },
  { to: '/reports', label: 'التقارير', icon: '◫' },
];

const TITLES: Record<string, string> = {
  '/': 'نظرة عامة',
  '/expenses': 'دفتر المصاريف',
  '/categories': 'التصنيفات',
  '/reports': 'التقارير',
};

interface Props { children: ReactNode }

export function Shell({ children }: Props) {
  const { email, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const drawerRef = useRef<HTMLElement>(null);

  useDialogFocus(drawerRef, menuOpen, () => setMenuOpen(false));

  const loadCategories = useCallback(() => {
    api.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);
  useDataRefresh(loadCategories);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('mizan:theme', next); } catch { /* ignore */ }
  };

  const today = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date());

  const navLinks = (className: string) => NAV.map((item) => (
    <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `${className} ${isActive ? 'is-active' : ''}`}>
      <span className="nav__icon" aria-hidden="true">{item.icon}</span>
      <span>{item.label}</span>
    </NavLink>
  ));

  return (
    <div className="app-shell">
      {menuOpen && <div className="drawer-backdrop" onMouseDown={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`} ref={drawerRef} aria-label="التنقل الرئيسي">
        <div className="brand">
          <svg className="brand__mark" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M24 7v33M10 16h28M10 16l-6 12h12L10 16zm28 0l-6 12h12l-6-12zM14 42h20" />
            <circle cx="24" cy="7" r="2.5" fill="currentColor" stroke="none" />
          </svg>
          <div>
            <div className="brand__name">مِيزان</div>
            <div className="brand__sub">دفتر المصاريف</div>
          </div>
          <button type="button" className="icon-btn sidebar__close" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة">✕</button>
        </div>

        <nav className="nav">{navLinks('nav__link')}</nav>

        <div className="sidebar__foot">
          <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="تبديل المظهر">
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
            <span>{theme === 'dark' ? 'المظهر النهاري' : 'المظهر الليلي'}</span>
          </button>
          <div className="account">
            <div className="account__email" title={email ?? ''}>{email ?? 'حسابك'}</div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => { logout(); navigate('/login', { replace: true }); }}
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar__start">
            <button type="button" className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة">☰</button>
            <div>
              <div className="topbar__eyebrow">{today}</div>
              <h1 className="topbar__title">{TITLES[location.pathname] ?? 'مِيزان'}</h1>
            </div>
          </div>
          <div className="topbar__actions">
            <button type="button" className="icon-btn desktop-only" onClick={toggleTheme} aria-label="تبديل المظهر">
              {theme === 'dark' ? '☀' : '☾'}
            </button>
            <button type="button" className="btn btn--primary" onClick={() => { loadCategories(); setAddOpen(true); }}>
              <span aria-hidden="true">＋</span> مصروف جديد
            </button>
          </div>
        </header>

        <main className="page-body">{children}</main>

        <nav className="bottom-nav" aria-label="التنقل السريع">{navLinks('bottom-nav__link')}</nav>
      </div>

      <ExpenseDialog
        open={addOpen}
        categories={categories}
        onClose={() => setAddOpen(false)}
        onSaved={loadCategories}
      />
    </div>
  );
}

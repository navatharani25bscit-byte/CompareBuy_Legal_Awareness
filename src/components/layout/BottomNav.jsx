// CompareBuy bottom navigation component
import { useState } from 'react';
import { Home, PlusCircle, Scale, History, MoreHorizontal, X, UserCog } from 'lucide-react';
import { NAV_ITEMS, EXTRA_NAV_ITEMS } from '../../config/navigation.js';
import { useApp } from '../../context/AppContext.jsx';

const PRIMARY = [
  { id: 'home', label: 'Home', icon: Home, isHome: true },
  { id: 'add', label: 'Add', icon: PlusCircle },
  { id: 'compare', label: 'Compare', icon: Scale },
  { id: 'history', label: 'Records', icon: History }
];

export default function BottomNav() {
  const { activePage, navigate, goHome, compareItems, wishlist, account } = useApp();
  const [moreOpen, setMoreOpen] = useState(false);
  const primaryIds = PRIMARY.map((item) => item.id);
  const moreItems = [...NAV_ITEMS, ...EXTRA_NAV_ITEMS].filter((item) => !primaryIds.includes(item.id));
  if (!account) {
    moreItems.push({ id: 'register', label: 'Create Account', icon: UserCog });
  }

  return (
    <>
      {moreOpen ? <div className="more-overlay" onClick={() => setMoreOpen(false)} /> : null}
      {moreOpen ? (
        <div className="more-sheet" role="dialog" aria-label="More pages">
          <div className="more-sheet-header">
            <strong>More tools</strong>
            <button type="button" className="icon-btn" onClick={() => setMoreOpen(false)} aria-label="Close more menu">
              <X size={18} />
            </button>
          </div>
          <div className="more-sheet-list">
            {moreItems.map((item) => {
              const Icon = item.icon;
              const count = item.id === 'compare' ? compareItems.length : item.id === 'wishlist' ? wishlist.length : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`more-sheet-item ${activePage === item.id ? 'more-sheet-item-active' : ''}`.trim()}
                  onClick={() => { navigate(item.id); setMoreOpen(false); }}
                >
                  <span className="more-sheet-icon"><Icon size={18} /></span>
                  <span>{item.label}{count > 0 ? ` (${count})` : ''}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <nav className="bottom-nav" aria-label="Quick navigation">
        {PRIMARY.map((item) => {
          const Icon = item.icon;
          const active = !item.isHome && activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-item ${active ? 'bottom-nav-active' : ''}`.trim()}
              onClick={() => { if (item.isHome) goHome(); else navigate(item.id); setMoreOpen(false); }}
              aria-current={active ? 'page' : undefined}
            >
              <span className="bottom-nav-icon">
                <Icon size={20} />
                {item.id === 'compare' && compareItems.length > 0 ? <span className="bottom-nav-dot" /> : null}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          className={`bottom-nav-item ${moreItems.some((i) => i.id === activePage) || moreOpen ? 'bottom-nav-active' : ''}`.trim()}
          onClick={() => setMoreOpen((v) => !v)}
        >
          <span className="bottom-nav-icon"><MoreHorizontal size={20} /></span>
          <span>More</span>
        </button>
      </nav>
    </>
  );
}

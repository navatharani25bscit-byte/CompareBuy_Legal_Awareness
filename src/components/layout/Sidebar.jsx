// CompareBuy sidebar component
import { ShieldCheck, X, Sun, Moon, ExternalLink, UserPlus } from 'lucide-react';
import BrandLogo from '../brand/BrandLogo.jsx';
import { ALL_NAV_ITEMS } from '../../config/navigation.js';
import { JURISDICTIONS } from '../../data/constants.js';
import { OFFICIAL_RESOURCES } from '../../data/legalResources.js';
import { useApp } from '../../context/AppContext.jsx';

export default function Sidebar({ open, onClose }) {
  const { activePage, navigate, goHome, profile, settings, updateSettings, compareItems, wishlist, account } = useApp();
  const jurisdiction = JURISDICTIONS.find((j) => j.id === profile.jurisdiction) || JURISDICTIONS[0];
  const primaryResource = OFFICIAL_RESOURCES[profile.jurisdiction]?.[0] || OFFICIAL_RESOURCES.global[0];

  const groups = [
    { id: 'start', label: 'Overview' },
    { id: 'shopping', label: 'Shopping & Tracking' },
    { id: 'insights', label: 'Insights' },
    { id: 'knowledge', label: 'Consumer Protection' },
    { id: 'account', label: 'Company & Account' }
  ];

  return (
    <>
      {open ? <div className="sidebar-overlay" onClick={onClose} /> : null}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`.trim()}>
        <div className="sidebar-brand">
          <button type="button" className="sidebar-brand-home" onClick={() => { goHome(); onClose(); }} title="Back to homepage" aria-label="Back to homepage">
            <BrandLogo size={38} />
            <div className="brand-text">
              <strong>CompareBuy</strong>
              <span>Legal Awareness</span>
            </div>
          </button>
          <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {groups.map((group) => (
            <div className="nav-group" key={group.id}>
              <p className="nav-group-label">{group.label}</p>
              {ALL_NAV_ITEMS.filter((item) => item.group === group.id).map((item) => {
                const Icon = item.icon;
                const active = !item.isHome && activePage === item.id;
                const count = item.id === 'compare' ? compareItems.length : item.id === 'wishlist' ? wishlist.length : 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${active ? 'nav-item-active' : ''}`.trim()}
                    onClick={() => { if (item.isHome) goHome(); else navigate(item.id); onClose(); }}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {count > 0 ? <span className="nav-count">{count}</span> : null}
                  </button>
                );
              })}
              {group.id === 'account' && !account ? (
                <button
                  type="button"
                  className={`nav-item ${activePage === 'register' ? 'nav-item-active' : ''}`.trim()}
                  onClick={() => { navigate('register'); onClose(); }}
                  aria-current={activePage === 'register' ? 'page' : undefined}
                >
                  <UserPlus size={18} />
                  <span>Create Account</span>
                </button>
              ) : null}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-jurisdiction">
            <ShieldCheck size={16} />
            <div>
              <span>Resources for</span>
              <strong>{jurisdiction.label}</strong>
            </div>
          </div>
          <a className="sidebar-help-link" href={primaryResource.url} target="_blank" rel="noopener noreferrer">
            Official consumer portal <ExternalLink size={13} />
          </a>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
          >
            {settings.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            <span>{settings.theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>
      </aside>
    </>
  );
}

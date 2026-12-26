// CompareBuy top navigation component
import { Menu, Plus, Sun, Moon, ShieldCheck, Scale } from 'lucide-react';
import { PAGE_TITLES } from '../../config/navigation.js';
import { JURISDICTIONS } from '../../data/constants.js';
import { useApp } from '../../context/AppContext.jsx';
import { initials } from '../../utils/format.js';
import Button from '../ui/Button.jsx';

const SUBTITLES = {
  home: 'Welcome to CompareBuy — Legal Awareness',
  dashboard: 'Your smart shopping and consumer-rights overview',
  add: 'Record a purchase with automatic, transparent calculations',
  history: 'Search, filter and manage every saved purchase',
  compare: 'Compare true cost per kg, litre or unit side by side',
  wishlist: 'Save items you plan to buy and track target prices',
  reports: 'Break down spending, tax, discounts and categories',
  legal: 'Know your rights and check official consumer law',
  complaints: 'Document evidence and follow a clear escalation path',
  about: 'Learn what CompareBuy does and how it protects your privacy',
  contact: 'Send a local note or reach official consumer portals',
  settings: 'Manage your profile, account and additional preferences',
  register: 'Create a local account on this device'
};

export default function Topbar({ onOpenMenu }) {
  const { activePage, navigate, goHome, profile, settings, updateSettings } = useApp();
  const jurisdiction = JURISDICTIONS.find((j) => j.id === profile.jurisdiction) || JURISDICTIONS[0];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn mobile-menu-btn" onClick={onOpenMenu} aria-label="Open navigation menu">
          <Menu size={21} />
        </button>
        <div className="topbar-title-wrap">
          <button type="button" className="topbar-eyebrow" onClick={goHome} title="Back to homepage">
            <Scale size={13} /> CompareBuy · Legal Awareness
          </button>
          <h1 className="topbar-title">{PAGE_TITLES[activePage]}</h1>
          <p className="topbar-subtitle">{SUBTITLES[activePage]}</p>
        </div>
      </div>
      <div className="topbar-actions">
        <span className="jurisdiction-chip" title="Official resources region (change in Settings)">
          <ShieldCheck size={14} /> {jurisdiction.short}
        </span>
        <button
          type="button"
          className="icon-btn theme-icon-btn"
          onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
          aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={settings.theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <Button variant="primary" icon={Plus} onClick={() => navigate('add')} className="topbar-add">
          Add Purchase
        </Button>
        <button type="button" className="avatar-btn" onClick={() => navigate('settings')} aria-label="Open profile and settings" title={profile.name}>
          {initials(profile.name)}
        </button>
      </div>
    </header>
  );
}

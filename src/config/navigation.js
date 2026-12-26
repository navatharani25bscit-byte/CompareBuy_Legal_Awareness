// CompareBuy navigation data
import {
  Home, LayoutDashboard, PlusCircle, Scale, History, Heart, BarChart3,
  BookOpenCheck, MessageSquareWarning, Info, Mail, UserCog
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', short: 'Home', icon: Home, group: 'start', isHome: true },
  { id: 'add', label: 'Add Purchase', short: 'Add', icon: PlusCircle, group: 'shopping' },
  { id: 'history', label: 'My Records', short: 'Records', icon: History, group: 'shopping' },
  { id: 'compare', label: 'Compare Product', short: 'Compare', icon: Scale, group: 'shopping' },
  { id: 'wishlist', label: 'Wishlist', short: 'Wishlist', icon: Heart, group: 'shopping' },
  { id: 'reports', label: 'Analytics', short: 'Analytics', icon: BarChart3, group: 'insights' },
  { id: 'legal', label: 'Legal Awareness', short: 'Rights', icon: BookOpenCheck, group: 'knowledge' },
  { id: 'about', label: 'About Us', short: 'About', icon: Info, group: 'account' },
  { id: 'contact', label: 'Contact', short: 'Contact', icon: Mail, group: 'account' },
  { id: 'settings', label: 'Profile', short: 'Profile', icon: UserCog, group: 'account' }
];

export const EXTRA_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', short: 'Overview', icon: LayoutDashboard, group: 'start' },
  { id: 'complaints', label: 'Complaint Guidance', short: 'Complaints', icon: MessageSquareWarning, group: 'knowledge' }
];

export const ALL_NAV_ITEMS = [...NAV_ITEMS, ...EXTRA_NAV_ITEMS];

export const PAGE_TITLES = Object.fromEntries(
  ALL_NAV_ITEMS.map((item) => [item.id, item.label]).concat([
    ['register', 'Create Account'],
    ['login', 'Login']
  ])
);

export const BOTTOM_NAV_IDS = ['home', 'add', 'compare', 'history', 'more'];

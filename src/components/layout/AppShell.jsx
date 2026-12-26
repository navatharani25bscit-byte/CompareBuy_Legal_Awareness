// CompareBuy application layout component
import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import BottomNav from './BottomNav.jsx';
import ToastStack from '../ui/ToastStack.jsx';
import PurchaseDetailModal from '../purchases/PurchaseDetailModal.jsx';
import { useApp } from '../../context/AppContext.jsx';

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { settings } = useApp();

  return (
    <div className={`app-shell ${settings.compactTables ? 'compact-tables' : ''}`.trim()}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Topbar onOpenMenu={() => setSidebarOpen(true)} />
        <main className="app-content">{children}</main>
        <footer className="app-footer">
          <span>CompareBuy · Legal Awareness</span>
          <span>Data is stored privately in your browser · Educational information, not legal advice</span>
        </footer>
      </div>
      <BottomNav />
      <PurchaseDetailModal />
      <ToastStack />
    </div>
  );
}

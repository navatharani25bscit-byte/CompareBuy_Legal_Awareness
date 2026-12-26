// CompareBuy application homepage
import { AppProvider, useApp } from './context/AppContext.jsx';
import AppShell from './components/layout/AppShell.jsx';
import HomePage from './pages/HomePagewelcome.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AddPurchasePage from './pages/AddPurchasePage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import LegalAwarenessPage from './pages/LegalAwarenessPage.jsx';
import ComplaintGuidancePage from './pages/ComplaintGuidancePage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import AboutUsPage from './pages/AboutUsPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import RegistrationPage from './pages/RegistrationPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
// Product comparison application
// Purchase management module
const PAGES = {
  dashboard: DashboardPage,
  add: AddPurchasePage,
  compare: ComparePage,
  history: HistoryPage,
  wishlist: WishlistPage,
  reports: ReportsPage,
  legal: LegalAwarenessPage,
  complaints: ComplaintGuidancePage,
  about: AboutUsPage,
  contact: ContactPage,
  settings: SettingsPage,
  register: RegistrationPage,
  login: LoginPage
};

function ActivePage() {
  const { activePage } = useApp();
  const Page = PAGES[activePage] || DashboardPage;
  return <Page key={activePage} />;
}

function AppContent() {
  const { showLanding } = useApp();
  if (showLanding) return <HomePage />;
  return (
    <AppShell>
      <ActivePage />
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

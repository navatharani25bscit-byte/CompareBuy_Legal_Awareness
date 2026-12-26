import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  STORAGE_KEYS,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  loadPurchases,
  savePurchases,
  loadProfile,
  saveProfile,
  loadSettings,
  saveSettings,
  loadCompareItems,
  saveCompareItems,
  loadComplaints,
  saveComplaints,
  loadChecklist,
  saveChecklist,
  loadWishlist,
  saveWishlist,
  loadMessages,
  saveMessages,
  normalizePurchases,
  getStorageUsage,
  clearAllAppStorage
} from '../utils/storage.js';
import {
  loadSession,
  saveSession,
  clearSession,
  registerAccount,
  loginAccount,
  updateAccountPassword
} from '../utils/auth.js';
import { createSamplePurchases } from '../data/samplePurchases.js';
import { BUYING_CHECKLIST } from '../data/legalResources.js';
import { EVIDENCE_CHECKLIST } from '../data/complaintData.js';
import { calculatePurchase, enrichPurchase, computeAnalytics } from '../utils/calculations.js';

const AppContext = createContext(null);

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function AppProvider({ children }) {
  const [purchases, setPurchases] = useState(loadPurchases);
  const [profile, setProfile] = useState(loadProfile);
  const [settings, setSettings] = useState(loadSettings);
  const [compareItems, setCompareItems] = useState(loadCompareItems);
  const [complaints, setComplaints] = useState(loadComplaints);
  const [checklist, setChecklist] = useState(() => loadChecklist(STORAGE_KEYS.checklist, BUYING_CHECKLIST));
  const [evidence, setEvidence] = useState(() => loadChecklist(STORAGE_KEYS.evidence, EVIDENCE_CHECKLIST));
  const [wishlist, setWishlist] = useState(loadWishlist);
  const [messages, setMessages] = useState(loadMessages);
  const [account, setAccount] = useState(loadSession);
  const [activePage, setActivePage] = useState('dashboard');
  const [showLanding, setShowLanding] = useState(true);
  const [editPurchaseId, setEditPurchaseId] = useState(null);
  const [viewPurchaseId, setViewPurchaseId] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => { savePurchases(purchases); }, [purchases]);
  useEffect(() => { saveProfile(profile); }, [profile]);
  useEffect(() => { saveSettings(settings); }, [settings]);
  useEffect(() => { saveCompareItems(compareItems); }, [compareItems]);
  useEffect(() => { saveComplaints(complaints); }, [complaints]);
  useEffect(() => { saveChecklist(STORAGE_KEYS.checklist, checklist); }, [checklist]);
  useEffect(() => { saveChecklist(STORAGE_KEYS.evidence, evidence); }, [evidence]);
  useEffect(() => { saveWishlist(wishlist); }, [wishlist]);
  useEffect(() => { saveMessages(messages); }, [messages]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  const notify = useCallback((message, type = 'success') => {
    const id = makeId('toast');
    setToasts((current) => [...current, { id, message, type }]);
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const [pageOptions, setPageOptions] = useState({});

  const navigate = useCallback((page, options = {}) => {
    setShowLanding(false);
    setActivePage(page);
    setEditPurchaseId(options.editId ?? null);
    setViewPurchaseId(options.viewId ?? null);
    setPageOptions(options);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const enterApp = useCallback((page = 'dashboard') => {
    navigate(page);
  }, [navigate]);

  const goHome = useCallback(() => {
    setShowLanding(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const addPurchase = useCallback((form) => {
    const clean = { ...form, id: makeId('purchase'), ...calculatePurchase(form) };
    setPurchases((current) => [clean, ...current]);
    notify('Purchase saved and calculations updated.');
    return clean;
  }, [notify]);

  const updatePurchase = useCallback((id, form) => {
    const updated = { ...form, id, ...calculatePurchase(form) };
    setPurchases((current) => current.map((p) => (p.id === id ? updated : p)));
    setEditPurchaseId(null);
    notify('Purchase updated successfully.');
    return updated;
  }, [notify]);

  const deletePurchase = useCallback((id) => {
    setPurchases((current) => current.filter((p) => p.id !== id));
    setCompareItems((current) => current.filter((c) => c.sourcePurchaseId !== id));
    if (editPurchaseId === id) setEditPurchaseId(null);
    if (viewPurchaseId === id) setViewPurchaseId(null);
    notify('Purchase deleted.', 'info');
  }, [editPurchaseId, viewPurchaseId, notify]);

  const duplicatePurchase = useCallback((purchase) => {
    const copy = {
      ...purchase,
      id: makeId('purchase'),
      productName: `${purchase.productName} (copy)`,
      purchaseDate: new Date().toISOString().slice(0, 10)
    };
    setPurchases((current) => [copy, ...current]);
    notify('Duplicate added with today’s date.');
    return copy;
  }, [notify]);

  const addCompareItem = useCallback((item) => {
    const record = {
      ...item,
      id: makeId('compare'),
      ...calculatePurchase(item),
      name: item.name || item.productName,
      productName: item.name || item.productName
    };
    setCompareItems((current) => [...current, record]);
    notify(`"${record.name}" added to comparison.`);
    return record;
  }, [notify]);

  const addPurchasesToCompare = useCallback((items) => {
    setCompareItems((current) => {
      const existing = new Set(current.map((c) => c.sourcePurchaseId).filter(Boolean));
      const fresh = items
        .filter((p) => !existing.has(p.id))
        .map((p) => ({
          ...enrichPurchase(p),
          id: makeId('compare'),
          sourcePurchaseId: p.id,
          name: p.productName
        }));
      notify(`${fresh.length} product${fresh.length === 1 ? '' : 's'} added to comparison.`);
      return [...current, ...fresh];
    });
  }, [notify]);

  const updateCompareItem = useCallback((id, item) => {
    const updated = {
      ...item,
      id,
      ...calculatePurchase(item),
      name: item.name || item.productName,
      productName: item.name || item.productName
    };
    setCompareItems((current) => current.map((c) => (c.id === id ? { ...updated, sourcePurchaseId: c.sourcePurchaseId } : c)));
    return updated;
  }, []);

  const removeCompareItem = useCallback((id) => {
    setCompareItems((current) => current.filter((c) => c.id !== id));
    notify('Removed from comparison.', 'info');
  }, [notify]);

  const clearCompareItems = useCallback(() => {
    setCompareItems([]);
    notify('Comparison list cleared.', 'info');
  }, [notify]);

  const addComplaint = useCallback((entry) => {
    const record = { ...entry, id: makeId('complaint'), createdAt: new Date().toISOString() };
    setComplaints((current) => [record, ...current]);
    notify('Complaint case saved.');
    return record;
  }, [notify]);

  const updateComplaint = useCallback((id, patch) => {
    setComplaints((current) => current.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    notify('Complaint case updated.');
  }, [notify]);

  const deleteComplaint = useCallback((id) => {
    setComplaints((current) => current.filter((c) => c.id !== id));
    notify('Complaint case removed.', 'info');
  }, [notify]);

  const updateSettings = useCallback((patch) => {
    setSettings((current) => ({ ...current, ...patch }));
    notify('Preferences saved.');
  }, [notify]);

  const updateProfile = useCallback((patch) => {
    setProfile((current) => ({ ...current, ...patch }));
    notify('Profile saved.');
  }, [notify]);

  const addWishlistItem = useCallback((item) => {
    const record = {
      id: makeId('wish'),
      name: String(item.name || '').trim(),
      merchant: String(item.merchant || '').trim(),
      category: item.category || 'other',
      targetPrice: Math.max(0, Number(item.targetPrice) || 0),
      priority: ['low', 'medium', 'high'].includes(item.priority) ? item.priority : 'medium',
      notes: String(item.notes || '').trim(),
      purchased: false,
      createdAt: new Date().toISOString()
    };
    setWishlist((current) => [record, ...current]);
    notify(`"${record.name}" added to your wishlist.`);
    return record;
  }, [notify]);

  const updateWishlistItem = useCallback((id, patch) => {
    setWishlist((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    notify('Wishlist item updated.');
  }, [notify]);

  const toggleWishlistPurchased = useCallback((id) => {
    let nextValue = false;
    setWishlist((current) => current.map((item) => {
      if (item.id !== id) return item;
      nextValue = !item.purchased;
      return { ...item, purchased: nextValue };
    }));
    notify(nextValue ? 'Wishlist item marked as purchased.' : 'Wishlist item marked as planned.', 'info');
  }, [notify]);

  const removeWishlistItem = useCallback((id) => {
    setWishlist((current) => current.filter((item) => item.id !== id));
    notify('Wishlist item removed.', 'info');
  }, [notify]);

  const clearWishlist = useCallback(() => {
    setWishlist([]);
    notify('Wishlist cleared.', 'info');
  }, [notify]);

  const addWishlistToCompare = useCallback((item) => {
    addCompareItem({
      name: item.name,
      productName: item.name,
      merchant: item.merchant || 'Wishlist',
      category: item.category,
      quantity: 1,
      unit: 'unit',
      amountPerUnit: 1,
      pricePerPack: item.targetPrice,
      discountPercent: 0,
      taxPercent: settings.defaultTax || 0,
      shippingFee: 0
    });
  }, [addCompareItem, settings.defaultTax]);

  const purchaseWishlistItem = useCallback((item) => {
    const record = {
      id: makeId('purchase'),
      productName: item.name,
      brand: '',
      category: item.category || 'other',
      merchant: item.merchant || 'Wishlist',
      purchaseDate: new Date().toISOString().slice(0, 10),
      quantity: 1,
      unit: 'unit',
      amountPerUnit: 1,
      pricePerPack: item.targetPrice,
      discountPercent: 0,
      taxPercent: settings.defaultTax || 0,
      shippingFee: 0,
      warrantyMonths: 0,
      paymentMethod: 'Card',
      rating: '',
      hasIssue: false,
      issueType: '',
      notes: item.notes || ''
    };
    addPurchase(record);
    setWishlist((current) => current.filter((w) => w.id !== item.id));
    return record;
  }, [addPurchase, settings.defaultTax]);

  const addContactMessage = useCallback((form) => {
    const record = {
      id: makeId('msg'),
      name: String(form.name || '').trim(),
      email: String(form.email || '').trim(),
      subject: String(form.subject || '').trim(),
      message: String(form.message || '').trim(),
      createdAt: new Date().toISOString()
    };
    setMessages((current) => [record, ...current]);
    notify('Message saved locally in your browser.');
    return record;
  }, [notify]);

  const registerUserAccount = useCallback(async (values) => {
    const result = await registerAccount(values);
    if (result.ok) {
      setAccount(result.user);
      setProfile((current) => ({ ...current, name: result.user.name, email: result.user.email }));
      notify('Account created successfully.');
    }
    return result;
  }, [notify]);

  const loginUserAccount = useCallback(async (values) => {
    const result = await loginAccount(values);
    if (result.ok) {
      setAccount(result.user);
      setProfile((current) => ({ ...current, name: result.user.name, email: result.user.email }));
      notify('Logged in successfully.');
    }
    return result;
  }, [notify]);

  const changeAccountPassword = useCallback(async (currentPassword, newPassword) => {
    if (!account?.email) return { ok: false, message: 'No local account found.' };
    const result = await updateAccountPassword(account.email, currentPassword, newPassword);
    if (result.ok) notify('Password updated successfully.');
    return result;
  }, [account, notify]);

  const signOutAccount = useCallback(() => {
    clearSession();
    setAccount(null);
    notify('Signed out of your local account.', 'info');
  }, [notify]);

  const toggleChecklist = useCallback((setter, index) => {
    setter((current) => current.map((v, i) => (i === index ? !v : v)));
  }, []);

  const importBackup = useCallback((parsed) => {
    const imported = normalizePurchases(parsed.purchases);
    setPurchases(imported);
    if (parsed.profile && typeof parsed.profile === 'object') {
      setProfile((current) => ({ ...current, ...parsed.profile }));
    }
    if (parsed.settings && typeof parsed.settings === 'object') {
      setSettings((current) => ({ ...current, ...parsed.settings }));
    }
    if (Array.isArray(parsed.complaints)) setComplaints(parsed.complaints.filter((c) => c && c.id));
    if (Array.isArray(parsed.wishlist)) setWishlist(parsed.wishlist.filter((w) => w && w.id && w.name));
    if (Array.isArray(parsed.messages)) setMessages(parsed.messages.filter((m) => m && m.id));
    notify(`Backup restored: ${imported.length} purchase${imported.length === 1 ? '' : 's'}.`);
    return imported.length;
  }, [notify]);

  const loadSampleData = useCallback(() => {
    const samples = createSamplePurchases();
    setPurchases(samples);
    notify(`Loaded ${samples.length} sample purchases.`);
  }, [notify]);

  const clearAllData = useCallback(() => {
    clearAllAppStorage();
    setPurchases([]);
    setProfile({ ...DEFAULT_PROFILE });
    setSettings((current) => ({ ...DEFAULT_SETTINGS, theme: current.theme }));
    setCompareItems([]);
    setComplaints([]);
    setChecklist(BUYING_CHECKLIST.map(() => false));
    setEvidence(EVIDENCE_CHECKLIST.map(() => false));
    setWishlist([]);
    setMessages([]);
    setAccount(null);
    setEditPurchaseId(null);
    setViewPurchaseId(null);
    notify('All app data has been cleared.', 'info');
  }, [notify]);

  const analytics = useMemo(() => computeAnalytics(purchases), [purchases]);
  const viewPurchase = useMemo(
    () => purchases.find((p) => p.id === viewPurchaseId) || null,
    [purchases, viewPurchaseId]
  );
  const editPurchase = useMemo(
    () => purchases.find((p) => p.id === editPurchaseId) || null,
    [purchases, editPurchaseId]
  );

  const value = {
    purchases,
    profile,
    settings,
    compareItems,
    complaints,
    checklist,
    evidence,
    wishlist,
    messages,
    account,
    activePage,
    pageOptions,
    showLanding,
    editPurchaseId,
    editPurchase,
    viewPurchase,
    toasts,
    analytics,
    navigate,
    enterApp,
    goHome,
    notify,
    dismissToast,
    addPurchase,
    updatePurchase,
    deletePurchase,
    duplicatePurchase,
    addCompareItem,
    addPurchasesToCompare,
    updateCompareItem,
    removeCompareItem,
    clearCompareItems,
    addComplaint,
    updateComplaint,
    deleteComplaint,
    updateSettings,
    updateProfile,
    addWishlistItem,
    updateWishlistItem,
    toggleWishlistPurchased,
    removeWishlistItem,
    clearWishlist,
    addWishlistToCompare,
    purchaseWishlistItem,
    addContactMessage,
    registerUserAccount,
    loginUserAccount,
    changeAccountPassword,
    signOutAccount,
    toggleChecklist,
    setChecklist,
    setEvidence,
    importBackup,
    loadSampleData,
    clearAllData,
    getStorageUsage
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

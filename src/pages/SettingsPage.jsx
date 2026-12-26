import { useEffect, useState } from 'react';
import {
  UserCog, Save, Download, Upload, Trash2, Database,
  ShieldCheck, Sun, Moon, RotateCcw, Sparkles, ExternalLink, Info,
  UserPlus, LogOut, KeyRound, Eye, EyeOff, AlertCircle, CheckCircle2
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import OfficialLinkCard from '../components/ui/OfficialLinkCard.jsx';
import { Field, Input, Select } from '../components/ui/Field.jsx';
import { useApp } from '../context/AppContext.jsx';
import { CURRENCIES, JURISDICTIONS, CATEGORIES, UNITS } from '../data/constants.js';
import { OFFICIAL_RESOURCES } from '../data/legalResources.js';
import { validateProfile } from '../utils/validation.js';
import { validatePassword } from '../utils/auth.js';
import { exportBackupJSON, parseBackupJSON } from '../utils/export.js';
import { initials } from '../utils/format.js';

export default function SettingsPage() {
  const {
    profile, settings, purchases, complaints, compareItems, wishlist, messages, account,
    updateProfile, updateSettings, importBackup, loadSampleData,
    clearAllData, getStorageUsage, notify, navigate,
    changeAccountPassword, signOutAccount
  } = useApp();

  const [profileForm, setProfileForm] = useState(profile);
  const [profileErrors, setProfileErrors] = useState({});
  const [taxDraft, setTaxDraft] = useState(String(settings.defaultTax ?? 0));
  const [confirmAction, setConfirmAction] = useState(null);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwStatus, setPwStatus] = useState(null);
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => { setProfileForm(profile); setProfileErrors({}); }, [profile]);
  useEffect(() => { setTaxDraft(String(settings.defaultTax ?? 0)); }, [settings.defaultTax]);

  const resources = OFFICIAL_RESOURCES[profile.jurisdiction] || OFFICIAL_RESOURCES.global;
  const usageKb = (getStorageUsage() / 1024).toFixed(1);

  const setProfileField = (key, value) => {
    setProfileForm((current) => ({ ...current, [key]: value }));
    if (profileErrors[key]) setProfileErrors((c) => ({ ...c, [key]: undefined }));
  };

  const saveProfileForm = (event) => {
    event.preventDefault();
    const errors = validateProfile(profileForm);
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) {
      notify('Please correct the highlighted profile fields.', 'error');
      return;
    }
    updateProfile({
      ...profileForm,
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      phone: profileForm.phone.trim(),
      city: profileForm.city.trim()
    });
  };

  const saveTaxDefault = () => {
    const value = Number(taxDraft);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      notify('Default tax must be between 0 and 100.', 'error');
      return;
    }
    updateSettings({ defaultTax: String(value) });
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!pwForm.current) errors.current = 'Enter your current password.';
    const nextError = validatePassword(pwForm.next);
    if (nextError) errors.next = nextError;
    if (!pwForm.confirm) errors.confirm = 'Confirm your new password.';
    else if (pwForm.confirm !== pwForm.next) errors.confirm = 'New passwords do not match.';
    setPwErrors(errors);
    if (Object.keys(errors).length > 0) {
      setPwStatus({ type: 'error', message: 'Please correct the highlighted password fields.' });
      return;
    }
    const result = await changeAccountPassword(pwForm.current, pwForm.next);
    setPwStatus({ type: result.ok ? 'success' : 'error', message: result.message });
    if (result.ok) setPwForm({ current: '', next: '', confirm: '' });
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupJSON(text);
      importBackup(parsed);
      setProfileForm((current) => ({ ...current, ...(parsed.profile || {}) }));
      if (parsed.settings) {
        setTaxDraft(String(parsed.settings.defaultTax ?? 0));
      }
    } catch (error) {
      notify(`Import failed: ${error.message}`, 'error');
    }
  };

  const handleBackup = () => {
    exportBackupJSON({ purchases, profile, settings, complaints, compareItems, wishlist, messages });
    notify('Complete backup downloaded as JSON.');
  };

  return (
    <div className="page-stack">
      <div className="settings-hero">
        <div className="settings-avatar">{initials(profile.name)}</div>
        <div>
          <h2>{profile.name || 'Consumer'}</h2>
          <p>{profile.email || 'Add your details below to personalise your experience'}</p>
          <div className="settings-badges">
            <Badge tone={account ? 'success' : 'neutral'} dot>{account ? 'Account active' : 'Guest profile'}</Badge>
            <Badge tone="primary" dot>{JURISDICTIONS.find((j) => j.id === profile.jurisdiction)?.label || 'International'}</Badge>
            <Badge tone="neutral">{purchases.length} purchases</Badge>
            <Badge tone="neutral">{wishlist.length} wishlist</Badge>
            <Badge tone="neutral">{complaints.length} cases</Badge>
          </div>
        </div>
      </div>

      <div className="settings-grid">
        <Card>
          <CardHeader title="Profile details" subtitle="Stored locally on this device only" icon={UserCog} />
          <form onSubmit={saveProfileForm} noValidate>
            <div className="form-grid">
              <Field label="Display name" htmlFor="prof-name" error={profileErrors.name} required>
                <Input id="prof-name" value={profileForm.name} onChange={(e) => setProfileField('name', e.target.value)} error={profileErrors.name} />
              </Field>
              <Field label="Email address" htmlFor="prof-email" error={profileErrors.email}>
                <Input id="prof-email" type="email" value={profileForm.email} onChange={(e) => setProfileField('email', e.target.value)} error={profileErrors.email} placeholder="you@example.com" />
              </Field>
              <Field label="Phone" htmlFor="prof-phone" error={profileErrors.phone}>
                <Input id="prof-phone" type="tel" value={profileForm.phone} onChange={(e) => setProfileField('phone', e.target.value)} error={profileErrors.phone} placeholder="+1 555 000 0000" />
              </Field>
              <Field label="City" htmlFor="prof-city">
                <Input id="prof-city" value={profileForm.city} onChange={(e) => setProfileField('city', e.target.value)} placeholder="Optional" />
              </Field>
              <Field label="Consumer jurisdiction" htmlFor="prof-jurisdiction" hint="Controls official laws, rights and complaint portals">
                <Select id="prof-jurisdiction" value={profileForm.jurisdiction} onChange={(e) => setProfileField('jurisdiction', e.target.value)}>
                  {JURISDICTIONS.map((j) => <option key={j.id} value={j.id}>{j.label}</option>)}
                </Select>
              </Field>
            </div>
            <div className="form-actions">
              <Button type="button" variant="ghost" icon={RotateCcw} onClick={() => { setProfileForm(profile); setProfileErrors({}); }}>Discard changes</Button>
              <Button type="submit" variant="primary" icon={Save}>Save profile</Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardHeader title="Preferences" subtitle="Display and calculation defaults" icon={Sparkles} />
          <div className="pref-stack">
            <Field label="Display currency" htmlFor="pref-currency">
              <Select
                id="pref-currency"
                value={settings.currency}
                onChange={(e) => updateSettings({ currency: e.target.value })}
              >
                {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.symbol} {c.code} — {c.label}</option>)}
              </Select>
            </Field>

            <div className="pref-row">
              <div>
                <strong>Default tax rate (%)</strong>
                <span>Pre-filled when adding purchases or comparison options</span>
              </div>
              <div className="pref-inline">
                <Input
                  aria-label="Default tax percent"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={taxDraft}
                  onChange={(e) => setTaxDraft(e.target.value)}
                  className="pref-number"
                />
                <Button variant="secondary" size="sm" onClick={saveTaxDefault}>Apply</Button>
              </div>
            </div>

            <Field label="Default purchase category" htmlFor="pref-category" hint="Pre-selected in the Add Purchase form">
              <Select id="pref-category" value={settings.defaultCategory || 'groceries'} onChange={(e) => updateSettings({ defaultCategory: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </Select>
            </Field>

            <Field label="Default unit" htmlFor="pref-unit" hint="Pre-selected when recording a new purchase">
              <Select id="pref-unit" value={settings.defaultUnit || 'unit'} onChange={(e) => updateSettings({ defaultUnit: e.target.value })}>
                {UNITS.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
              </Select>
            </Field>

            <div className="pref-row">
              <div>
                <strong>Appearance</strong>
                <span>Light or dark theme saved on this device</span>
              </div>
              <div className="theme-switch">
                <button
                  type="button"
                  className={`theme-option ${settings.theme === 'light' ? 'theme-option-active' : ''}`.trim()}
                  onClick={() => updateSettings({ theme: 'light' })}
                >
                  <Sun size={16} /> Light
                </button>
                <button
                  type="button"
                  className={`theme-option ${settings.theme === 'dark' ? 'theme-option-active' : ''}`.trim()}
                  onClick={() => updateSettings({ theme: 'dark' })}
                >
                  <Moon size={16} /> Dark
                </button>
              </div>
            </div>

            <div className="pref-row">
              <div>
                <strong>Compact table rows</strong>
                <span>Tighter spacing when viewing purchase records and reports</span>
              </div>
              <div className="theme-switch">
                <button
                  type="button"
                  className={`theme-option ${!settings.compactTables ? 'theme-option-active' : ''}`.trim()}
                  onClick={() => updateSettings({ compactTables: false })}
                >
                  Comfortable
                </button>
                <button
                  type="button"
                  className={`theme-option ${settings.compactTables ? 'theme-option-active' : ''}`.trim()}
                  onClick={() => updateSettings({ compactTables: true })}
                >
                  Compact
                </button>
              </div>
            </div>
          </div>
          <div className="pref-summary">
            <ShieldCheck size={16} />
            <span>Your profile, purchases, comparisons and cases never leave this browser unless you export a backup.</span>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Account & security" subtitle="Local account stored with a salted password hash" icon={KeyRound} />
        {account ? (
          <div className="account-panel">
            <div className="account-summary">
              <div>
                <strong>{account.name}</strong>
                <span>{account.email}</span>
                <small>Created {new Date(account.createdAt).toLocaleDateString()}</small>
              </div>
              <Button variant="ghost" size="sm" icon={LogOut} onClick={signOutAccount}>Sign out</Button>
            </div>
            {pwStatus ? (
              <div className={`alert alert-${pwStatus.type}`} role={pwStatus.type === 'error' ? 'alert' : 'status'}>
                {pwStatus.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <p>{pwStatus.message}</p>
              </div>
            ) : null}
            <form onSubmit={handlePasswordChange} noValidate className="account-password-form">
              <div className="password-field">
                <Field label="Current password" htmlFor="acc-current" error={pwErrors.current} required>
                  <Input id="acc-current" type={showPasswords ? 'text' : 'password'} autoComplete="current-password" value={pwForm.current} onChange={(e) => setPwForm((c) => ({ ...c, current: e.target.value }))} error={pwErrors.current} />
                </Field>
                <button type="button" className="password-toggle account-toggle" onClick={() => setShowPasswords((v) => !v)} aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}>
                  {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <div className="form-grid">
                <Field label="New password" htmlFor="acc-next" error={pwErrors.next} required>
                  <Input id="acc-next" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" value={pwForm.next} onChange={(e) => setPwForm((c) => ({ ...c, next: e.target.value }))} error={pwErrors.next} />
                </Field>
                <Field label="Confirm new password" htmlFor="acc-confirm" error={pwErrors.confirm} required>
                  <Input id="acc-confirm" type={showPasswords ? 'text' : 'password'} autoComplete="new-password" value={pwForm.confirm} onChange={(e) => setPwForm((c) => ({ ...c, confirm: e.target.value }))} error={pwErrors.confirm} />
                </Field>
              </div>
              <div className="form-actions">
                <Button type="submit" icon={KeyRound}>Update password</Button>
              </div>
            </form>
          </div>
        ) : (
          <div className="account-empty">
            <div className="account-empty-copy">
              <strong>No local account yet</strong>
              <p>Create an account with name, email and a hashed password to personalise your workspace. Everything stays on this device.</p>
            </div>
            <Button icon={UserPlus} onClick={() => navigate('register')}>Create Account</Button>
          </div>
        )}
      </Card>

      <Card>
        <CardHeader title="Local data & backups" subtitle={`Using ${usageKb} KB of browser localStorage`} icon={Database} />
        <div className="data-stats">
          <div><strong>{purchases.length}</strong><span>Purchases</span></div>
          <div><strong>{compareItems.length}</strong><span>Comparison options</span></div>
          <div><strong>{wishlist.length}</strong><span>Wishlist items</span></div>
          <div><strong>{messages.length}</strong><span>Local messages</span></div>
        </div>
        <div className="data-actions">
          <Button variant="primary" icon={Download} onClick={handleBackup}>Export backup (JSON)</Button>
          <label className="btn btn-secondary btn-md file-btn">
            <Upload size={17} /> <span>Import backup (JSON)</span>
            <input type="file" accept="application/json,.json" onChange={handleImport} />
          </label>
          <Button variant="secondary" icon={Sparkles} onClick={() => setConfirmAction('sample')}>Load sample data</Button>
          <Button variant="danger" icon={Trash2} onClick={() => setConfirmAction('clear')}>Clear all data</Button>
        </div>
        <p className="calc-note">
          Loading sample data or clearing all data replaces the current purchase records. Export a backup first if you want to keep them.
        </p>
      </Card>

      <Card>
        <CardHeader title="Quick consumer links" subtitle="Official portals for your selected region" icon={ExternalLink} />
        <div className="resource-grid">
          {resources.slice(0, 3).map((resource) => <OfficialLinkCard key={resource.url} resource={resource} />)}
        </div>
        <div className="settings-links">
          <Button variant="ghost" size="sm" onClick={() => navigate('legal')}>Explore Legal Awareness →</Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('complaints')}>Open Complaint Guidance →</Button>
        </div>
      </Card>

      <Card className="about-card">
        <div className="about-icon"><Info size={18} /></div>
        <div>
          <strong>About CompareBuy - Legal Awareness</strong>
          <p>
            Version 1.0 · A private, offline-first shopping companion that calculates true landed costs and normalized
            unit prices, records purchase history in localStorage, and connects you to official consumer-rights resources.
            Content is educational and does not constitute legal advice.
          </p>
          <div className="settings-links">
            <Button variant="ghost" size="sm" onClick={() => navigate('about')}>Learn more about us →</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('contact')}>Contact &amp; support</Button>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmAction === 'sample'}
        onClose={() => setConfirmAction(null)}
        onConfirm={loadSampleData}
        title="Load sample purchases?"
        message="This replaces your current purchase history with 11 example purchases. Export a backup first to keep your own records."
        confirmLabel="Load sample data"
      />
      <ConfirmDialog
        open={confirmAction === 'clear'}
        onClose={() => setConfirmAction(null)}
        onConfirm={clearAllData}
        title="Clear all app data?"
        message="This permanently deletes all purchases, comparison items, complaint cases, checklist progress and preferences from this browser."
        confirmLabel="Clear everything"
        danger
      />
    </div>
  );
}

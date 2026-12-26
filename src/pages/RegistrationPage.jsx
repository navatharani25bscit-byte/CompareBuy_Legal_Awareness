import { useState } from 'react';
import {
  UserPlus, Eye, EyeOff, CheckCircle2, AlertCircle, ShieldCheck,
  Lock, ArrowRight, Sparkles
} from 'lucide-react';
import BrandLogo from '../components/brand/BrandLogo.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import { Field, Input } from '../components/ui/Field.jsx';
import { useApp } from '../context/AppContext.jsx';
import { passwordStrength, validateRegistration } from '../utils/auth.js';

const INITIAL = { name: '', email: '', password: '', confirmPassword: '' };

export default function RegistrationPage() {
  const { registerUserAccount, navigate, goHome, account } = useApp();
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const strength = passwordStrength(form.password);
  const rules = [
    { key: 'length', label: 'At least 8 characters' },
    { key: 'upper', label: 'One uppercase letter' },
    { key: 'lower', label: 'One lowercase letter' },
    { key: 'number', label: 'One number' },
    { key: 'symbol', label: 'One symbol (recommended)' }
  ];

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
    if (status?.type === 'error') setStatus(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateRegistration(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus({ type: 'error', message: 'Registration failed. Please correct the highlighted fields.' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerUserAccount(form);
      if (!result.ok) {
        setErrors(result.errors || {});
        setStatus({ type: 'error', message: result.message });
      } else {
        setStatus({ type: 'success', message: result.message });
        setErrors({});
      }
    } catch {
      setStatus({ type: 'error', message: 'Something went wrong while creating your account. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-shell">
        <aside className="register-aside">
          <button type="button" className="register-brand" onClick={goHome}>
            <BrandLogo size={42} />
            <span>
              <strong>CompareBuy</strong>
              <small>Legal Awareness</small>
            </span>
          </button>
          <div className="register-aside-copy">
            <span className="register-pill"><Sparkles size={13} /> Your local consumer workspace</span>
            <h1>Create your account and shop with confidence.</h1>
            <p>
              Keep your profile, purchase records, wishlist, comparisons and consumer-rights checklists
              organised in one private place on this device.
            </p>
            <ul>
              <li><CheckCircle2 size={16} /> Accurate landed-cost and unit-price calculations</li>
              <li><CheckCircle2 size={16} /> Jurisdiction-aware legal awareness resources</li>
              <li><CheckCircle2 size={16} /> Private local storage with password hashing</li>
            </ul>
          </div>
          <div className="register-privacy">
            <ShieldCheck size={16} />
            <span>No server, no tracking. Your details stay in this browser unless you export a backup.</span>
          </div>
        </aside>

        <div className="register-main">
          <Card className="register-card">
            <CardHeader title="Create Account" subtitle="Fill in your details to get started" icon={UserPlus} />

            {account ? (
              <div className="alert alert-info" role="status">
                <CheckCircle2 size={17} />
                <div>
                  <strong>You already have a local account</strong>
                  <p>Signed in as {account.email}. You can update your profile or password there.</p>
                  <Button size="sm" iconRight={ArrowRight} onClick={() => navigate('settings')}>Go to Profile</Button>
                </div>
              </div>
            ) : null}

            {status ? (
              <div className={`alert alert-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
                {status.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                <div>
                  <strong>{status.type === 'success' ? 'Registration successful' : 'Could not register'}</strong>
                  <p>{status.message}</p>
                  {status.type === 'success' ? (
                    <Button size="sm" iconRight={ArrowRight} onClick={() => navigate('settings')}>Continue to Profile</Button>
                  ) : null}
                </div>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="register-form">
              <Field label="Full name" htmlFor="reg-name" error={errors.name} required>
                <Input
                  id="reg-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  error={errors.name}
                  disabled={status?.type === 'success'}
                />
              </Field>

              <Field label="Email address" htmlFor="reg-email" error={errors.email} required>
                <Input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  error={errors.email}
                  disabled={status?.type === 'success'}
                />
              </Field>

              <Field label="Password" htmlFor="reg-password" error={errors.password} required>
                <div className="password-field">
                  <Input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={(e) => setField('password', e.target.value)}
                    error={errors.password}
                    disabled={status?.type === 'success'}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </Field>

              <div className="strength-block">
                <div className="strength-head">
                  <span>Password strength</span>
                  <strong className={`strength-${strength.label.toLowerCase()}`}>{strength.label}</strong>
                </div>
                <div className="strength-track" aria-hidden="true">
                  <span className={`strength-fill strength-fill-${strength.score}`} />
                </div>
                <div className="strength-rules">
                  {rules.map((rule) => (
                    <span key={rule.key} className={strength.checks[rule.key] ? 'rule-pass' : ''}>
                      <CheckCircle2 size={13} /> {rule.label}
                    </span>
                  ))}
                </div>
              </div>

              <Field label="Confirm password" htmlFor="reg-confirm" error={errors.confirmPassword} required>
                <div className="password-field">
                  <Input
                    id="reg-confirm"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={form.confirmPassword}
                    onChange={(e) => setField('confirmPassword', e.target.value)}
                    error={errors.confirmPassword}
                    disabled={status?.type === 'success'}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                    title={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </Field>

              <div className="register-actions">
                <Button type="submit" icon={Lock} loading={submitting} disabled={status?.type === 'success'}>
                  {status?.type === 'success' ? 'Account Created' : 'Create Account'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => navigate('settings')}>
                  Manage Profile instead
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

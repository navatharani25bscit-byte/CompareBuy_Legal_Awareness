import { useState } from 'react';
import {
  LogIn, Eye, EyeOff, CheckCircle2, AlertCircle, ShieldCheck,
  Lock, ArrowRight, Sparkles, UserPlus
} from 'lucide-react';
import BrandLogo from '../components/brand/BrandLogo.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import { Field, Input } from '../components/ui/Field.jsx';
import { useApp } from '../context/AppContext.jsx';
import { validateLogin } from '../utils/auth.js';

const INITIAL = { email: '', password: '' };

export default function LoginPage() {
  const { loginUserAccount, navigate, goHome, account, signOutAccount } = useApp();
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
    if (status?.type === 'error') setStatus(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus({ type: 'error', message: 'Please correct the highlighted fields.' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginUserAccount(form);
      if (!result.ok) {
        setErrors(result.errors || {});
        setStatus({ type: 'error', message: result.message });
      } else {
        setStatus({ type: 'success', message: result.message });
        setErrors({});
        setForm(INITIAL);
      }
    } catch {
      setStatus({ type: 'error', message: 'Something went wrong while logging in. Please try again.' });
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
            <span className="register-pill"><Sparkles size={13} /> Welcome back</span>
            <h1>Log in to your local CompareBuy account.</h1>
            <p>
              Access your saved profile, purchase records, wishlist, comparisons and consumer-rights tools
              on this device.
            </p>
            <ul>
              <li><CheckCircle2 size={16} /> Private local account (no server)</li>
              <li><CheckCircle2 size={16} /> Your data stays in this browser</li>
              <li><CheckCircle2 size={16} /> Secure password verification</li>
            </ul>
          </div>
          <div className="register-privacy">
            <ShieldCheck size={16} />
            <span>Credentials are checked against your locally stored salted password hash.</span>
          </div>
        </aside>

        <div className="register-main">
          <Card className="register-card">
            <CardHeader title="Login" subtitle="Use your email and password" icon={LogIn} />

            {account ? (
              <div className="alert alert-info" role="status">
                <CheckCircle2 size={17} />
                <div>
                  <strong>You are logged in</strong>
                  <p>Signed in as {account.email}.</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                    <Button size="sm" iconRight={ArrowRight} onClick={() => navigate('dashboard')}>Go to Dashboard</Button>
                    <Button size="sm" variant="ghost" onClick={signOutAccount}>Sign out</Button>
                  </div>
                </div>
              </div>
            ) : null}

            {status ? (
              <div className={`alert alert-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
                {status.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                <div>
                  <strong>{status.type === 'success' ? 'Login successful' : 'Could not log in'}</strong>
                  <p>{status.message}</p>
                  {status.type === 'success' ? (
                    <Button size="sm" iconRight={ArrowRight} onClick={() => navigate('dashboard')}>Continue to Dashboard</Button>
                  ) : null}
                </div>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="register-form">
              <Field label="Email address" htmlFor="login-email" error={errors.email} required>
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  error={errors.email}
                />
              </Field>

              <Field label="Password" htmlFor="login-password" error={errors.password} required>
                <div className="password-field">
                  <Input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) => setField('password', e.target.value)}
                    error={errors.password}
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

              <div className="register-actions">
                <Button type="submit" icon={Lock} loading={submitting}>
                  Login
                </Button>
                <Button type="button" variant="ghost" icon={UserPlus} onClick={() => navigate('register')}>
                  Create account
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

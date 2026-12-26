import { useState } from 'react';
import {
  ArrowRight, ArrowUpRight, BookOpenCheck, Calculator, CheckCircle2,
  ExternalLink, History, Lock, LogIn, Menu, Moon, ReceiptText, Scale,
  Search, ShieldCheck, Sparkles, Sun, UserPlus, X
} from 'lucide-react';
import BrandLogo from '../components/brand/BrandLogo.jsx';
import Button from '../components/ui/Button.jsx';
import { useApp } from '../context/AppContext.jsx';
import { calculatePurchase } from '../utils/calculations.js';
import { formatMoney } from '../utils/format.js';
import { CATEGORIES, JURISDICTIONS } from '../data/constants.js';
import { OFFICIAL_RESOURCES } from '../data/legalResources.js';

const FEATURES = [
  {
    id: 'compare',
    tone: 'teal',
    icon: Scale,
    tag: 'True value',
    title: 'Purchase Comparison',
    description: 'See which offer really costs less after discounts, tax and shipping - normalized to price per kg, litre or unit.',
    bullets: ['Normalized unit price across pack sizes', 'Side-by-side cost breakdown', 'Instant best-value highlight'],
    cta: 'Compare products',
    page: 'compare'
  },
  {
    id: 'records',
    tone: 'indigo',
    icon: ReceiptText,
    tag: 'Stay organized',
    title: 'Purchase Records',
    description: 'Keep a clean, searchable ledger of everything you buy with automatic totals and no spreadsheets required.',
    bullets: ['Automatic discount, tax and total math', 'Search, filter, edit and duplicate', 'CSV, JSON and printable reports'],
    cta: 'View purchase records',
    page: 'history'
  },
  {
    id: 'rights',
    tone: 'violet',
    icon: ShieldCheck,
    tag: 'Stay protected',
    title: 'Consumer Legal Awareness',
    description: 'Understand your rights, check official laws for your region and know exactly how to escalate a complaint.',
    bullets: ['Rights guides and buying checklists', 'Official portals by jurisdiction', 'Complaint letter and case tracker'],
    cta: 'Explore your rights',
    page: 'legal'
  }
];

const STEPS = [
  {
    number: '01',
    icon: ReceiptText,
    title: 'Record your purchase',
    description: 'Enter the pack price, quantity, discount, tax and shipping. CompareBuy computes the true landed cost instantly.'
  },
  {
    number: '02',
    icon: Calculator,
    title: 'Compare the real value',
    description: 'Stack up different brands and pack sizes by normalized unit price so marketing tricks never mislead you.'
  },
  {
    number: '03',
    icon: BookOpenCheck,
    title: 'Protect your rights',
    description: 'Use jurisdiction-aware rights guides, checklists and official complaint channels when something goes wrong.'
  }
];

const SAMPLE_OFFERS = [
  {
    label: 'Family Pack - 1 L',
    store: 'FreshMart',
    pricePerPack: 12.5,
    quantity: 1,
    amountPerUnit: 1000,
    unit: 'ml',
    discountPercent: 10,
    taxPercent: 5,
    shippingFee: 2
  },
  {
    label: 'Value Pack - 750 ml',
    store: 'DailyMart',
    pricePerPack: 9.8,
    quantity: 1,
    amountPerUnit: 750,
    unit: 'ml',
    discountPercent: 0,
    taxPercent: 5,
    shippingFee: 1.5
  }
].map((offer) => ({ ...offer, ...calculatePurchase(offer) }));

export default function HomePage() {
  const { enterApp, goHome, navigate, settings, updateSettings, profile, account } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');

  const currency = settings.currency;
  const bestUnitPrice = Math.min(...SAMPLE_OFFERS.map((o) => o.normalizedUnitPrice));
  const worstUnitPrice = Math.max(...SAMPLE_OFFERS.map((o) => o.normalizedUnitPrice));
  const savings = worstUnitPrice - bestUnitPrice;
  const jurisdiction = JURISDICTIONS.find((j) => j.id === profile.jurisdiction) || JURISDICTIONS[0];
  const resources = (OFFICIAL_RESOURCES[profile.jurisdiction] || OFFICIAL_RESOURCES.global).slice(0, 3);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    navigate('history', {
      searchQuery: searchQuery.trim(),
      category: searchCategory
    });
    setMenuOpen(false);
  };

  return (
    <div className="home-page">
      <header className="home-nav">
        <div className="home-container home-nav-inner">
          <button type="button" className="home-brand" onClick={goHome} aria-label="CompareBuy homepage">
            <BrandLogo size={40} />
            <span className="home-brand-text">
              <strong>CompareBuy</strong>
              <span>Legal Awareness</span>
            </span>
          </button>

          <nav className="home-nav-links" aria-label="Homepage navigation">
            <button type="button" onClick={() => enterApp('dashboard')}>Dashboard</button>
            <button type="button" onClick={() => navigate('compare')}>Compare</button>
            <button type="button" onClick={() => navigate('history')}>My Records</button>
            <a href="#home-rights">Legal Awareness</a>
          </nav>

          <div className="home-nav-actions">
            <button
              type="button"
              className="home-theme-btn"
              onClick={toggleTheme}
              aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={settings.theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {!account ? (
              <div className="home-auth-actions">
                <button type="button" className="home-login-btn" onClick={() => navigate('login')}>
                  <LogIn size={16} /> Login
                </button>
                <Button size="sm" icon={UserPlus} className="home-register-btn" onClick={() => navigate('register')}>
                  Register
                </Button>
              </div>
            ) : (
              <Button size="sm" iconRight={ArrowRight} onClick={() => enterApp('dashboard')}>
                Dashboard
              </Button>
            )}

            <button
              type="button"
              className="home-menu-btn"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav className="home-mobile-menu" aria-label="Mobile navigation">
            <button type="button" onClick={() => { enterApp('dashboard'); setMenuOpen(false); }}>Dashboard</button>
            <button type="button" onClick={() => { navigate('compare'); setMenuOpen(false); }}>Compare Products</button>
            <button type="button" onClick={() => { navigate('history'); setMenuOpen(false); }}>My Records</button>
            <button type="button" onClick={() => { navigate('wishlist'); setMenuOpen(false); }}>Wishlist</button>
            <button type="button" onClick={() => { navigate('reports'); setMenuOpen(false); }}>Analytics</button>
            <a href="#home-rights" onClick={() => setMenuOpen(false)}>Legal Awareness</a>
            <button type="button" onClick={() => { navigate('settings'); setMenuOpen(false); }}>Profile</button>
            {!account ? (
              <div className="home-mobile-auth">
                <Button variant="secondary" icon={LogIn} onClick={() => { navigate('login'); setMenuOpen(false); }}>Login</Button>
                <Button icon={UserPlus} onClick={() => { navigate('register'); setMenuOpen(false); }}>Register</Button>
              </div>
            ) : (
              <Button iconRight={ArrowRight} onClick={() => { enterApp('dashboard'); setMenuOpen(false); }}>Go to Dashboard</Button>
            )}
          </nav>
        ) : null}
      </header>

      <main>
        <section className="home-hero">
          <div className="home-hero-bg" aria-hidden="true">
            <span className="home-hero-orb home-hero-orb-a" />
            <span className="home-hero-orb home-hero-orb-b" />
            <span className="home-hero-grid" />
          </div>
          <div className="home-container home-hero-inner">
            <div className="home-hero-copy">
              <div className="home-eyebrow"><Sparkles size={14} /> Smart shopping meets consumer rights</div>
              <h1 className="home-heading">
                Compare smarter.
                <span className="home-heading-accent">Buy with confidence.</span>
              </h1>
              <p className="home-description">
                Track purchases, compare real unit prices, and understand your consumer rights -
                all in one professional workspace designed for everyday decisions.
              </p>

              <form className="home-hero-search" role="search" onSubmit={handleSearch}>
                <div className="home-hero-search-field">
                  <Search size={18} />
                  <input
                    type="search"
                    aria-label="Search products, brands or shops"
                    placeholder="Search product, brand or shop..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="home-hero-search-divider" aria-hidden="true" />
                <select aria-label="Category" value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)}>
                  <option value="all">All categories</option>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
                <Button type="submit" icon={Search} className="home-hero-search-submit">Search</Button>
              </form>

              <div className="home-cta-row">
                {!account ? (
                  <>
                    <Button size="lg" className="landing-get-started" icon={UserPlus} onClick={() => navigate('register')}>
                      Register Free
                    </Button>
                    <Button size="lg" variant="secondary" className="home-login-cta" icon={LogIn} onClick={() => navigate('login')}>
                      Login
                    </Button>
                  </>
                ) : (
                  <Button size="lg" className="landing-get-started" iconRight={ArrowRight} onClick={() => enterApp('dashboard')}>
                    Open Dashboard
                  </Button>
                )}
                <button type="button" className="home-text-cta" onClick={() => scrollToSection('home-features')}>
                  Explore features <ArrowRight size={16} />
                </button>
              </div>

              <div className="home-trust-row">
                <span><Lock size={14} /> Private in your browser</span>
                <span><CheckCircle2 size={14} /> Transparent calculations</span>
                <span><ShieldCheck size={14} /> Official resources</span>
              </div>
            </div>

            <div className="home-hero-visual" aria-label="Live comparison preview">
              <div className="home-preview-card">
                <div className="home-preview-head">
                  <div>
                    <span className="home-preview-kicker">Live comparison</span>
                    <strong>Olive Oil - Price per litre</strong>
                  </div>
                  <span className="home-preview-pill"><CheckCircle2 size={13} /> Best value</span>
                </div>

                <div className="home-preview-list">
                  {SAMPLE_OFFERS.map((offer) => {
                    const isBest = offer.normalizedUnitPrice === bestUnitPrice;
                    return (
                      <div className={`home-preview-offer ${isBest ? 'home-preview-offer-best' : ''}`.trim()} key={offer.label}>
                        <div className="home-preview-offer-top">
                          <div>
                            <strong>{offer.label}</strong>
                            <span>{offer.store} - after discount, tax &amp; shipping</span>
                          </div>
                          <span className="home-preview-total">{formatMoney(offer.total, currency)}</span>
                        </div>
                        <div className="home-preview-offer-bottom">
                          <span className="home-preview-unit">
                            {formatMoney(offer.normalizedUnitPrice, currency)} / {offer.baseUnit}
                          </span>
                          {isBest ? <span className="home-preview-save">Recommended</span> : <span className="home-preview-diff">+{formatMoney(offer.normalizedUnitPrice - bestUnitPrice, currency)}/L</span>}
                        </div>
                        <div className="home-preview-meter">
                          <span style={{ width: `${Math.max(35, (bestUnitPrice / offer.normalizedUnitPrice) * 100)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="home-preview-foot">
                  <Calculator size={15} />
                  <span>You save <strong>{formatMoney(savings, currency)}</strong> per litre by checking unit price.</span>
                </div>
              </div>
              <div className="home-float-badge">
                <span className="home-float-icon"><ShieldCheck size={17} /></span>
                <div>
                  <strong>Rights-aware shopping</strong>
                  <span>Resources for {jurisdiction.label}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="home-section" id="home-features">
          <div className="home-container">
            <div className="home-section-head">
              <span className="home-section-eyebrow">Built for everyday decisions</span>
              <h2>Everything you need to buy with confidence</h2>
              <p>Three focused tools that turn receipts into real savings and legal clarity into practical action.</p>
            </div>

            <div className="home-feature-grid">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article className={`home-feature-card home-tone-${feature.tone}`} key={feature.id}>
                    <div className="home-feature-top">
                      <span className="home-feature-icon"><Icon size={24} /></span>
                      <span className="home-feature-tag">{feature.tag}</span>
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                    <ul className="home-feature-bullets">
                      {feature.bullets.map((bullet) => (
                        <li key={bullet}><CheckCircle2 size={15} /> {bullet}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="home-feature-link"
                      onClick={() => navigate(feature.page)}
                    >
                      {feature.cta} <ArrowRight size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="home-section home-section-alt" id="home-how">
          <div className="home-container">
            <div className="home-section-head">
              <span className="home-section-eyebrow">Simple by design</span>
              <h2>How CompareBuy works</h2>
              <p>From checkout to complaint, a calm workflow that keeps the facts on your side.</p>
            </div>
            <div className="home-steps-grid">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div className="home-step-card" key={step.number}>
                    <div className="home-step-head">
                      <span className="home-step-icon"><Icon size={20} /></span>
                      <span className="home-step-number">{step.number}</span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="home-section" id="home-rights">
          <div className="home-container">
            <div className="home-rights-panel">
              <div className="home-rights-copy">
                <span className="home-rights-eyebrow"><ShieldCheck size={15} /> Consumer protection</span>
                <h2>Backed by official resources, not guesswork</h2>
                <p>
                  Explore verified rights, checklists and government portals tailored to your region.
                  When a purchase goes wrong, follow a clear escalation path with a ready-to-send complaint letter.
                </p>
                <Button
                  variant="light"
                  iconRight={ArrowUpRight}
                  onClick={() => navigate('complaints')}
                >
                  Open complaint guidance
                </Button>
              </div>
              <div className="home-resource-list">
                {resources.map((resource) => (
                  <a
                    className="home-resource-item"
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    key={resource.url}
                  >
                    <div>
                      <strong>{resource.name}</strong>
                      <span>{resource.description}</span>
                    </div>
                    <ExternalLink size={16} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="home-final-cta">
          <div className="home-container home-final-inner">
            <div>
              <h2>Ready to make every purchase count?</h2>
              <p>Start comparing true costs and understanding your consumer rights in minutes.</p>
            </div>
            <Button
              size="lg"
              variant="light"
              className="landing-get-started-bottom"
              iconRight={ArrowRight}
              onClick={() => enterApp('dashboard')}
            >
              Get Started
            </Button>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-container home-footer-inner">
          <div className="home-footer-brand">
            <BrandLogo size={34} />
            <div>
              <strong>CompareBuy - Legal Awareness</strong>
              <span>Smart comparison, confident consumer choices.</span>
            </div>
          </div>
          <div className="home-footer-links">
            <a href="#home-features">Features</a>
            <a href="#home-how">How it works</a>
            <a href="#home-rights">Your rights</a>
            <button type="button" onClick={() => enterApp('dashboard')}>Dashboard</button>
          </div>
          <p className="home-footer-note">
            Data is stored privately in your browser - Educational information, not legal advice
          </p>
        </div>
      </footer>
    </div>
  );
}

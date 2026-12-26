import {
  ShieldCheck, Calculator, Lock, Scale, BookOpenCheck, Heart,
  ArrowRight, Sparkles, CheckCircle2, Info
} from 'lucide-react';
import BrandLogo from '../components/brand/BrandLogo.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import { useApp } from '../context/AppContext.jsx';

const VALUES = [
  {
    icon: Calculator,
    title: 'Transparent math',
    text: 'Every total shows its subtotal, discount, taxable amount, tax and shipping — no hidden rounding surprises.'
  },
  {
    icon: Lock,
    title: 'Privacy by default',
    text: 'Your purchases, wishlist, profile and cases stay in localStorage on your own device. Export a backup whenever you like.'
  },
  {
    icon: BookOpenCheck,
    title: 'Practical rights education',
    text: 'Clear checklists, jurisdiction-aware laws and official portals turn consumer rights into everyday habits.'
  },
  {
    icon: Scale,
    title: 'Fair value first',
    text: 'We normalise prices to kg, litre or unit so pack-size tricks and flashy discounts never hide the real cost.'
  }
];

export default function AboutUsPage() {
  const { navigate, goHome, purchases, wishlist } = useApp();

  return (
    <div className="page-stack about-page">
      <div className="about-hero">
        <div className="about-hero-copy">
          <span className="about-eyebrow"><Sparkles size={14} /> About CompareBuy</span>
          <h2>Confident buying, backed by clarity and consumer rights.</h2>
          <p>
            CompareBuy — Legal Awareness is a private, browser-based shopping companion built to help everyday
            consumers record purchases, compare true unit prices, plan a wishlist and understand the protections
            available to them when something goes wrong.
          </p>
          <div className="about-hero-actions">
            <Button iconRight={ArrowRight} onClick={() => navigate('add')}>Start recording</Button>
            <Button variant="secondary" onClick={() => navigate('legal')}>Explore your rights</Button>
          </div>
        </div>
        <div className="about-hero-brand">
          <BrandLogo size={64} />
          <strong>CompareBuy</strong>
          <span>Legal Awareness</span>
          <div className="about-hero-meta">
            <span><CheckCircle2 size={14} /> {purchases.length} purchases tracked</span>
            <span><Heart size={14} /> {wishlist.length} wishlist items</span>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader title="Our mission" subtitle="Why this workspace exists" icon={ShieldCheck} />
        <p className="about-long-copy">
          Shoppers are often asked to compare discounts, taxes, shipping fees and pack sizes in their heads, while
          consumer rights sit buried in dense legal text. CompareBuy brings both sides together in one calm,
          responsive workspace: accurate landed-cost calculations alongside plain-language rights guidance and
          links to verified official portals.
        </p>
      </Card>

      <div className="about-values-grid">
        {VALUES.map((item) => {
          const Icon = item.icon;
          return (
            <Card className="about-value-card" key={item.title}>
              <span className="about-value-icon"><Icon size={21} /></span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader title="How our calculations work" subtitle="Consistent, repeatable formulas" icon={Calculator} />
        <div className="about-formula-grid">
          <div><strong>Subtotal</strong><span>quantity × price per pack</span></div>
          <div><strong>Discount</strong><span>subtotal × discount %</span></div>
          <div><strong>Tax</strong><span>(subtotal − discount) × tax %</span></div>
          <div><strong>Total</strong><span>taxable amount + tax + shipping</span></div>
          <div><strong>Unit price</strong><span>total ÷ base quantity (kg, L, each)</span></div>
        </div>
      </Card>

      <Card className="about-disclaimer">
        <div className="about-icon"><Info size={18} /></div>
        <div>
          <strong>Educational information, not legal advice</strong>
          <p>
            CompareBuy provides general consumer awareness and links to official government and regulatory
            resources. Laws vary by jurisdiction and change over time; always confirm details with the relevant
            official authority or a qualified professional. No data is transmitted to a server by this application.
          </p>
          <div className="settings-links">
            <Button variant="ghost" size="sm" onClick={goHome}>Back to homepage</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('contact')}>Contact &amp; official portals →</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

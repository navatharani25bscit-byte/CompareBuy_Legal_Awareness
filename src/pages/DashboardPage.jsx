import {
  Wallet, Receipt, TrendingUp, PiggyBank, AlertTriangle, ArrowRight,
  PlusCircle, Scale, BookOpenCheck, MessageSquareWarning, BarChart3,
  ShieldCheck, Award, ExternalLink, Sparkles, Heart
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import LineChart from '../components/charts/LineChart.jsx';
import DonutChart from '../components/charts/DonutChart.jsx';
import PurchaseTable from '../components/purchases/PurchaseTable.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useApp } from '../context/AppContext.jsx';
import { formatMoney } from '../utils/format.js';
import { JURISDICTIONS } from '../data/constants.js';
import { OFFICIAL_RESOURCES } from '../data/legalResources.js';

export default function DashboardPage() {
  const {
    analytics, profile, settings, navigate, compareItems, wishlist,
    duplicatePurchase, deletePurchase, addPurchasesToCompare
  } = useApp();
  const currency = settings.currency;
  const money = (v) => formatMoney(v, currency);
  const jurisdiction = JURISDICTIONS.find((j) => j.id === profile.jurisdiction) || JURISDICTIONS[0];
  const portal = OFFICIAL_RESOURCES[profile.jurisdiction]?.[0] || OFFICIAL_RESOURCES.global[0];

  const kpis = [
    { label: 'Total spent', value: money(analytics.totalSpend), icon: Wallet, tone: 'teal', note: `${analytics.count} recorded purchase${analytics.count === 1 ? '' : 's'}` },
    { label: 'Average purchase', value: money(analytics.averagePurchase), icon: Receipt, tone: 'indigo', note: `Largest: ${money(analytics.largestPurchase)}` },
    { label: 'Discounts saved', value: money(analytics.totalDiscount), icon: PiggyBank, tone: 'green', note: `Tax paid: ${money(analytics.totalTax)}` },
    { label: 'Flagged issues', value: String(analytics.issueCount), icon: AlertTriangle, tone: 'amber', note: analytics.issueCount > 0 ? 'Review in complaint guidance' : 'No open issues' }
  ];

  const recent = analytics.purchases.slice(0, 5);
  const byUnitPrice = [...analytics.purchases]
    .filter((p) => p.normalizedUnitPrice > 0)
    .sort((a, b) => a.normalizedUnitPrice - b.normalizedUnitPrice);
  const bestValue = byUnitPrice[0];
  const highestValue = byUnitPrice[byUnitPrice.length - 1];

  const tableHandlers = {
    onView: (p) => navigate('history', { viewId: p.id }),
    onEdit: (p) => navigate('add', { editId: p.id }),
    onCompare: (p) => { addPurchasesToCompare([p]); navigate('compare'); },
    onDuplicate: (p) => duplicatePurchase(p),
    onDelete: (p) => deletePurchase(p)
  };

  const quickActions = [
    { id: 'add', label: 'Add a purchase', desc: 'Log a receipt with live totals', icon: PlusCircle, tone: 'teal' },
    { id: 'compare', label: 'Compare products', desc: `${compareItems.length} item${compareItems.length === 1 ? '' : 's'} in comparison`, icon: Scale, tone: 'indigo' },
    { id: 'wishlist', label: 'My wishlist', desc: `${wishlist.length} planned item${wishlist.length === 1 ? '' : 's'} saved`, icon: Heart, tone: 'rose' },
    { id: 'legal', label: 'Know your rights', desc: 'Consumer law & buying checklist', icon: BookOpenCheck, tone: 'purple' },
    { id: 'complaints', label: 'Complaint help', desc: 'Evidence, letters & escalation', icon: MessageSquareWarning, tone: 'amber' },
    { id: 'reports', label: 'View reports', desc: 'Spending & category insights', icon: BarChart3, tone: 'blue' },
    { id: 'settings', label: 'Profile & settings', desc: 'Currency, region & backup', icon: ShieldCheck, tone: 'slate' }
  ];

  return (
    <div className="page-stack">
      <div className="dashboard-hero">
        <div>
          <span className="hero-eyebrow"><Sparkles size={14} /> Smart shopping, informed rights</span>
          <h2>Hello, {profile.name || 'Consumer'}</h2>
          <p>Track what you spend, compare true unit prices, and know exactly what to do when something goes wrong.</p>
        </div>
        <div className="hero-actions">
          <Button variant="primary" icon={PlusCircle} onClick={() => navigate('add')}>Add Purchase</Button>
          <Button variant="secondary" icon={Scale} onClick={() => navigate('compare')}>Compare Products</Button>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className={`kpi-card kpi-${kpi.tone}`}>
              <div className="kpi-top">
                <span className="kpi-icon"><Icon size={19} /></span>
                <span className="kpi-label">{kpi.label}</span>
              </div>
              <strong className="kpi-value">{kpi.value}</strong>
              <span className="kpi-note">{kpi.note}</span>
            </Card>
          );
        })}
      </div>

      <div className="dashboard-charts">
        <Card>
          <CardHeader
            title="Spending trend"
            subtitle="Monthly total landed cost"
            icon={TrendingUp}
            action={<Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('reports')}>Full report</Button>}
          />
          <LineChart series={analytics.monthlySeries} formatValue={money} />
        </Card>
        <Card>
          <CardHeader title="By category" subtitle="Share of total spending" icon={PiggyBank} />
          <DonutChart
            data={analytics.categoryBreakdown.map((c) => ({ id: c.id, label: c.label, value: c.amount, color: c.color }))}
            formatValue={money}
            centerLabel="Total spend"
          />
        </Card>
      </div>

      <div className="dashboard-lower">
        <Card>
          <CardHeader
            title="Recent purchases"
            subtitle="Latest records with automatic unit-price calculations"
            icon={Receipt}
            action={<Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('history')}>View all</Button>}
          />
          {recent.length > 0 ? (
            <PurchaseTable purchases={recent} currency={currency} compact {...tableHandlers} />
          ) : (
            <EmptyState
              title="No purchases yet"
              description="Add your first purchase to start tracking spending and unit prices."
              actionLabel="Add your first purchase"
              actionIcon={PlusCircle}
              onAction={() => navigate('add')}
            />
          )}
        </Card>

        <div className="dashboard-side-stack">
          <Card className="insight-card">
            <CardHeader title="Price insight" subtitle="Best and highest unit price recorded" icon={Award} />
            {bestValue ? (
              <>
                <div className="insight-row">
                  <span className="insight-tag insight-tag-good">Best value</span>
                  <div>
                    <strong>{bestValue.productName}</strong>
                    <span>{money(bestValue.normalizedUnitPrice)}/{bestValue.baseUnit === 'each' ? 'each' : bestValue.baseUnit} · {bestValue.merchant}</span>
                  </div>
                </div>
                {highestValue && highestValue.id !== bestValue.id ? (
                  <div className="insight-row">
                    <span className="insight-tag insight-tag-warn">Highest</span>
                    <div>
                      <strong>{highestValue.productName}</strong>
                      <span>{money(highestValue.normalizedUnitPrice)}/{highestValue.baseUnit === 'each' ? 'each' : highestValue.baseUnit} · {highestValue.merchant}</span>
                    </div>
                  </div>
                ) : null}
                <Button variant="secondary" size="sm" icon={Scale} onClick={() => navigate('compare')}>
                  Compare options
                </Button>
              </>
            ) : (
              <p className="muted-text">Add purchases to unlock value insights.</p>
            )}
          </Card>

          <Card className="legal-tip-card">
            <div className="legal-tip-head">
              <span className="legal-tip-icon"><ShieldCheck size={18} /></span>
              <div>
                <strong>{jurisdiction.label} consumer tip</strong>
                <span>Official resource</span>
              </div>
            </div>
            <p>Always compare the price per kilogram, litre or unit — larger packs are not always better value once tax and shipping are included.</p>
            <div className="legal-tip-actions">
              <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('legal')}>Explore your rights</Button>
              <a className="inline-link" href={portal.url} target="_blank" rel="noopener noreferrer">
                {portal.name} <ExternalLink size={12} />
              </a>
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="Quick actions" subtitle="Everything you need in one place" />
        <div className="quick-action-grid">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button key={action.id} type="button" className={`quick-action quick-${action.tone}`} onClick={() => navigate(action.id)}>
                <span className="quick-icon"><Icon size={20} /></span>
                <strong>{action.label}</strong>
                <span>{action.desc}</span>
                <ArrowRight size={15} className="quick-arrow" />
              </button>
            );
          })}
        </div>
      </Card>

      {analytics.totalShipping > 0 ? (
        <p className="dashboard-footnote">
          Lifetime totals: {money(analytics.totalSubtotal)} subtotal · {money(analytics.totalDiscount)} discounts ·
          {' '}{money(analytics.totalTax)} tax · {money(analytics.totalShipping)} shipping.
        </p>
      ) : null}
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  Scale, Plus, Trash2, AlertTriangle, Award, ArrowRight,
  ShoppingBag, Info, Pencil, Sparkles
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import CompareItemForm from '../components/comparison/CompareItemForm.jsx';
import CompareItemCard from '../components/comparison/CompareItemCard.jsx';
import ComparisonMatrix from '../components/comparison/ComparisonMatrix.jsx';
import BarChart from '../components/charts/BarChart.jsx';
import { useApp } from '../context/AppContext.jsx';
import { compareProducts } from '../utils/calculations.js';
import { formatMoney, formatPercent } from '../utils/format.js';
import { CATEGORY_MAP } from '../data/constants.js';

export default function ComparePage() {
  const {
    purchases, compareItems, settings, addCompareItem, addPurchasesToCompare,
    updateCompareItem, removeCompareItem, clearCompareItems, navigate, notify
  } = useApp();
  const currency = settings.currency;
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedPurchaseId, setSelectedPurchaseId] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const comparison = useMemo(() => compareProducts(compareItems), [compareItems]);
  const baseUnitLabel = comparison.baseUnit === 'each' ? 'each' : comparison.baseUnit;
  const money = (v) => formatMoney(v, currency);

  const categoryOptions = useMemo(() => {
    const ids = new Set(purchases.map((p) => p.category));
    return Object.entries(CATEGORY_MAP).filter(([id]) => ids.has(id));
  }, [purchases]);

  const availablePurchases = useMemo(() => (
    purchases.filter((p) => categoryFilter === 'all' || p.category === categoryFilter)
  ), [purchases, categoryFilter]);

  const badgesByItem = useMemo(() => {
    const map = {};
    for (const item of comparison.items) {
      const badges = [];
      if (item.total === comparison.bestTotal && comparison.items.length > 1) badges.push('lowestTotal');
      if (Number(item.warrantyMonths) > 0 && Number(item.warrantyMonths) === comparison.bestWarranty) badges.push('bestWarranty');
      if (item.rating !== '' && Number(item.rating) === comparison.bestRating && comparison.bestRating > 0) badges.push('bestRating');
      map[item.id] = badges;
    }
    return map;
  }, [comparison]);

  const barData = comparison.items.map((item, i) => ({
    id: item.id,
    label: item.name.length > 22 ? `${item.name.slice(0, 21)}…` : item.name,
    value: item.normalizedUnitPrice,
    color: i === 0 ? '#0d9488' : '#6366f1'
  }));

  const spread = comparison.items.length > 1
    ? Math.max(...comparison.items.map((i) => i.normalizedUnitPrice)) - comparison.bestNormalized
    : 0;

  const handleAddFromHistory = () => {
    const found = purchases.find((p) => p.id === selectedPurchaseId);
    if (!found) return;
    if (compareItems.some((c) => c.sourcePurchaseId === found.id)) {
      notify('This purchase is already in the comparison.', 'info');
      return;
    }
    addPurchasesToCompare([found]);
    setSelectedPurchaseId('');
  };

  const handleAddCategory = () => {
    const pool = purchases.filter((p) => categoryFilter === 'all' || p.category === categoryFilter);
    if (pool.length === 0) {
      notify('No purchases in this category yet.', 'warning');
      return;
    }
    addPurchasesToCompare(pool.slice(0, 6));
  };

  return (
    <div className="page-stack">
      <div className="compare-toolbar">
        <Card className="compare-toolbar-card">
          <div className="compare-toolbar-row">
            <div className="compare-toolbar-label">
              <span className="toolbar-icon"><ShoppingBag size={18} /></span>
              <div>
                <strong>Pull from purchase history</strong>
                <span>Compare saved products using their exact landed cost</span>
              </div>
            </div>
            <div className="compare-toolbar-controls">
              <select className="input select" aria-label="Filter category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="all">All categories</option>
                {categoryOptions.map(([id, cat]) => <option key={id} value={id}>{cat.label}</option>)}
              </select>
              <select className="input select" aria-label="Select purchase to compare" value={selectedPurchaseId} onChange={(e) => setSelectedPurchaseId(e.target.value)}>
                <option value="">Choose a purchase...</option>
                {availablePurchases.map((p) => (
                  <option key={p.id} value={p.id}>{p.productName} — {p.merchant} ({money(p.normalizedUnitPrice)}/{p.baseUnit === 'each' ? 'each' : p.baseUnit})</option>
                ))}
              </select>
              <Button variant="primary" icon={Plus} onClick={handleAddFromHistory} disabled={!selectedPurchaseId}>Add</Button>
              <Button variant="secondary" onClick={handleAddCategory} disabled={purchases.length === 0}>Add category</Button>
            </div>
          </div>
        </Card>

        <div className="compare-toolbar-actions">
          <Button variant="secondary" icon={Plus} onClick={() => setFormOpen((v) => !v)}>
            {formOpen ? 'Hide manual form' : 'Add custom option'}
          </Button>
          {compareItems.length > 0 ? (
            <Button variant="ghost" icon={Trash2} onClick={clearCompareItems}>Clear all</Button>
          ) : null}
        </div>
      </div>

      {formOpen ? (
        <Card>
          <CardHeader title="Add a custom option" subtitle="Enter offer details to calculate its true unit price" icon={Plus} />
          <CompareItemForm
            onSubmit={(item) => {
              addCompareItem(item);
              setFormOpen(false);
            }}
            onCancel={() => setFormOpen(false)}
          />
        </Card>
      ) : null}

      {compareItems.length === 0 ? (
        <Card>
          <EmptyState
            icon={Scale}
            title="Your comparison board is empty"
            description="Add at least two options from your purchase history or enter custom offers to see which one truly costs less per kg, litre or unit."
            actionLabel="Browse purchase history"
            actionIcon={ArrowRight}
            onAction={() => navigate('history')}
          />
          <div className="empty-secondary">
            <Button variant="secondary" icon={Plus} onClick={() => setFormOpen(true)}>Add custom option</Button>
          </div>
        </Card>
      ) : (
        <>
          {comparison.items.length > 1 ? (
            <div className="compare-summary-grid">
              <div className="compare-summary-card compare-summary-best">
                <span className="summary-icon"><Award size={18} /></span>
                <div>
                  <span>Best value per {baseUnitLabel}</span>
                  <strong>{comparison.items[0].name}</strong>
                  <small>{money(comparison.bestNormalized)} / {baseUnitLabel}</small>
                </div>
              </div>
              <div className="compare-summary-card">
                <span className="summary-icon"><Sparkles size={18} /></span>
                <div>
                  <span>Potential saving</span>
                  <strong className="text-positive">{money(spread)} / {baseUnitLabel}</strong>
                  <small>vs the most expensive option{spread > 0 && comparison.bestNormalized > 0 ? ` (${formatPercent((spread / comparison.bestNormalized) * 100)} less)` : ''}</small>
                </div>
              </div>
              <div className="compare-summary-card">
                <span className="summary-icon"><Info size={18} /></span>
                <div>
                  <span>Options compared</span>
                  <strong>{comparison.items.length}</strong>
                  <small>Landed cost includes discount, tax & shipping</small>
                </div>
              </div>
            </div>
          ) : null}

          {!comparison.comparable && comparison.items.length > 1 ? (
            <div className="warning-banner">
              <AlertTriangle size={18} />
              <span>These options use different measurement bases (for example kg vs L). Add options with the same base unit for a like-for-like price comparison.</span>
            </div>
          ) : null}

          <div className="compare-cards-grid">
            {comparison.items.map((item, index) => (
              <CompareItemCard
                key={item.id}
                item={{ ...item, badges: badgesByItem[item.id] || [] }}
                rank={index + 1}
                isBestValue={index === 0 && comparison.items.length > 1}
                currency={currency}
                baseUnit={comparison.baseUnit}
                onEdit={(target) => setEditing(target)}
                onRemove={removeCompareItem}
              />
            ))}
          </div>

          <div className="compare-charts-row">
            <Card>
              <CardHeader title={`Unit price comparison (${baseUnitLabel})`} subtitle="Lower is better · Total landed cost divided by net quantity" icon={Scale} />
              <BarChart data={barData} formatValue={(v) => money(v)} orientation="horizontal" />
            </Card>
            <Card>
              <CardHeader title="Total landed cost" subtitle="What you actually pay per offer" icon={ShoppingBag} />
              <BarChart
                data={comparison.items.map((i) => ({ id: i.id, label: i.name, value: i.total }))}
                formatValue={money}
                orientation="vertical"
                color="#0d9488"
              />
            </Card>
          </div>

          <Card>
            <CardHeader title="Side-by-side breakdown" subtitle="Every calculation shown transparently" icon={Scale} />
            <ComparisonMatrix items={comparison.items} currency={currency} baseUnit={comparison.baseUnit} />
          </Card>

          <div className="compare-cta">
            <Badge tone="primary" dot>Consumer tip</Badge>
            <p>If a seller refuses to honour the advertised price or a warranty, <button type="button" className="text-link" onClick={() => navigate('complaints')}>follow the complaint guidance</button> and keep your comparison screenshots as evidence.</p>
          </div>
        </>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit comparison option"
        subtitle={editing?.name || ''}
        size="lg"
      >
        {editing ? (
          <CompareItemForm
            initial={editing}
            submitLabel="Update option"
            onCancel={() => setEditing(null)}
            onSubmit={(updated) => {
              updateCompareItem(editing.id, updated);
              setEditing(null);
              notify('Comparison option updated.');
            }}
          />
        ) : null}
      </Modal>
    </div>
  );
}

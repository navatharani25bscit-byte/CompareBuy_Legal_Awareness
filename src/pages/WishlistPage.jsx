import { useMemo, useState } from 'react';
import {
  Heart, Plus, Search, Trash2, Scale, ShoppingCart, Pencil,
  CheckCircle2, X, RotateCcw
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Field.jsx';
import { useApp } from '../context/AppContext.jsx';
import { CATEGORIES } from '../data/constants.js';
import { formatMoney } from '../utils/format.js';

const EMPTY_FORM = {
  name: '',
  merchant: '',
  category: 'groceries',
  targetPrice: '',
  priority: 'medium',
  notes: ''
};

const PRIORITY_TONES = { high: 'danger', medium: 'warning', low: 'info' };

export default function WishlistPage() {
  const {
    wishlist, settings, addWishlistItem, updateWishlistItem, toggleWishlistPurchased,
    removeWishlistItem, clearWishlist, addWishlistToCompare, purchaseWishlistItem, notify
  } = useApp();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('all');
  const [showPurchased, setShowPurchased] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [confirmAction, setConfirmAction] = useState(null);

  const currency = settings.currency;
  const activeItems = wishlist.filter((item) => !item.purchased);
  const totalTarget = activeItems.reduce((sum, item) => sum + Number(item.targetPrice || 0), 0);
  const highPriority = activeItems.filter((item) => item.priority === 'high').length;

  const visibleItems = useMemo(() => wishlist.filter((item) => {
    if (!showPurchased && item.purchased) return false;
    if (priority !== 'all' && item.priority !== priority) return false;
    if (search.trim()) {
      const query = search.trim().toLowerCase();
      return `${item.name} ${item.merchant} ${item.notes}`.toLowerCase().includes(query);
    }
    return true;
  }), [wishlist, search, priority, showPurchased]);

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = (values) => {
    const found = {};
    if (!String(values.name || '').trim()) found.name = 'Please enter a product name.';
    const price = Number(values.targetPrice);
    if (values.targetPrice !== '' && (!Number.isFinite(price) || price < 0)) {
      found.targetPrice = 'Target price must be 0 or greater.';
    }
    return found;
  };

  const handleAdd = (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      notify('Please fix the highlighted wishlist fields.', 'error');
      return;
    }
    addWishlistItem({ ...form, targetPrice: Number(form.targetPrice) || 0 });
    setForm(EMPTY_FORM);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      name: item.name,
      merchant: item.merchant,
      category: item.category,
      targetPrice: String(item.targetPrice),
      priority: item.priority,
      notes: item.notes
    });
  };

  const saveEdit = (event) => {
    event.preventDefault();
    const found = validate(editForm);
    if (Object.keys(found).length > 0) {
      notify('Please fix the highlighted wishlist fields.', 'error');
      return;
    }
    updateWishlistItem(editingId, {
      ...editForm,
      name: editForm.name.trim(),
      merchant: editForm.merchant.trim(),
      targetPrice: Number(editForm.targetPrice) || 0,
      notes: editForm.notes.trim()
    });
    setEditingId(null);
  };

  return (
    <div className="page-stack">
      <div className="wishlist-hero">
        <div className="wishlist-hero-copy">
          <span className="wishlist-eyebrow"><Heart size={14} /> Planned purchases</span>
          <h2>Your Wishlist</h2>
          <p>Track items you want, set a target price, then compare or record them when you are ready.</p>
        </div>
        <div className="wishlist-stats">
          <div><strong>{activeItems.length}</strong><span>Active items</span></div>
          <div><strong>{formatMoney(totalTarget, currency)}</strong><span>Target total</span></div>
          <div><strong>{highPriority}</strong><span>High priority</span></div>
        </div>
      </div>

      <div className="wishlist-layout">
        <Card className="wishlist-form-card">
          <CardHeader title="Add to wishlist" subtitle="Save an item and its target price" icon={Plus} />
          <form onSubmit={handleAdd} noValidate>
            <div className="form-grid">
              <Field label="Product name" htmlFor="wish-name" error={errors.name} required className="span-2">
                <Input id="wish-name" value={form.name} onChange={(e) => setField('name', e.target.value)} error={errors.name} placeholder="e.g. Stainless steel water bottle" />
              </Field>
              <Field label="Target price" htmlFor="wish-price" error={errors.targetPrice}>
                <Input id="wish-price" type="number" min="0" step="0.01" value={form.targetPrice} onChange={(e) => setField('targetPrice', e.target.value)} error={errors.targetPrice} placeholder="0.00" />
              </Field>
              <Field label="Priority" htmlFor="wish-priority">
                <Select id="wish-priority" value={form.priority} onChange={(e) => setField('priority', e.target.value)}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </Select>
              </Field>
              <Field label="Category" htmlFor="wish-category">
                <Select id="wish-category" value={form.category} onChange={(e) => setField('category', e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </Select>
              </Field>
              <Field label="Expected merchant" htmlFor="wish-merchant">
                <Input id="wish-merchant" value={form.merchant} onChange={(e) => setField('merchant', e.target.value)} placeholder="Optional" />
              </Field>
              <Field label="Notes" htmlFor="wish-notes" className="span-2">
                <Textarea id="wish-notes" rows="2" value={form.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="Size, colour, warranty or deal alerts..." />
              </Field>
            </div>
            <div className="form-actions">
              <Button type="submit" icon={Plus}>Add to Wishlist</Button>
            </div>
          </form>
        </Card>

        <div className="wishlist-list-col">
          <Card>
            <CardHeader
              title={`Saved items (${visibleItems.length})`}
              subtitle="Compare, purchase or remove items anytime"
              icon={Heart}
              action={wishlist.length > 0 ? <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setConfirmAction('clear')}>Clear all</Button> : undefined}
            />
            <div className="filter-bar wishlist-filters">
              <div className="search-input-wrap">
                <Search size={16} />
                <input className="input search-input" aria-label="Search wishlist" placeholder="Search items..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="all">All priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </Select>
              <label className="checkbox-row wishlist-toggle">
                <input type="checkbox" checked={showPurchased} onChange={(e) => setShowPurchased(e.target.checked)} />
                <span className="checkbox-copy"><span className="checkbox-label">Show purchased</span></span>
              </label>
            </div>

            {visibleItems.length === 0 ? (
              <EmptyState
                icon={Heart}
                title={wishlist.length === 0 ? 'Your wishlist is empty' : 'No items match these filters'}
                description={wishlist.length === 0 ? 'Add products you are considering and track their target price here.' : 'Try clearing the search or priority filter.'}
              />
            ) : (
              <div className="wishlist-items">
                {visibleItems.map((item) => (
                  <div className={`wishlist-item ${item.purchased ? 'wishlist-item-purchased' : ''}`.trim()} key={item.id}>
                    {editingId === item.id ? (
                      <form className="wishlist-edit-form" onSubmit={saveEdit} noValidate>
                        <div className="form-grid">
                          <Field label="Product name" htmlFor={`edit-wish-name-${item.id}`} required className="span-2">
                            <Input id={`edit-wish-name-${item.id}`} value={editForm.name} onChange={(e) => setEditForm((c) => ({ ...c, name: e.target.value }))} />
                          </Field>
                          <Field label="Target price" htmlFor={`edit-wish-price-${item.id}`}>
                            <Input id={`edit-wish-price-${item.id}`} type="number" min="0" step="0.01" value={editForm.targetPrice} onChange={(e) => setEditForm((c) => ({ ...c, targetPrice: e.target.value }))} />
                          </Field>
                          <Field label="Priority" htmlFor={`edit-wish-priority-${item.id}`}>
                            <Select id={`edit-wish-priority-${item.id}`} value={editForm.priority} onChange={(e) => setEditForm((c) => ({ ...c, priority: e.target.value }))}>
                              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
                            </Select>
                          </Field>
                          <Field label="Category" htmlFor={`edit-wish-category-${item.id}`}>
                            <Select id={`edit-wish-category-${item.id}`} value={editForm.category} onChange={(e) => setEditForm((c) => ({ ...c, category: e.target.value }))}>
                              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                            </Select>
                          </Field>
                          <Field label="Merchant" htmlFor={`edit-wish-merchant-${item.id}`}>
                            <Input id={`edit-wish-merchant-${item.id}`} value={editForm.merchant} onChange={(e) => setEditForm((c) => ({ ...c, merchant: e.target.value }))} />
                          </Field>
                        </div>
                        <div className="form-actions">
                          <Button type="button" variant="ghost" size="sm" icon={X} onClick={() => setEditingId(null)}>Cancel</Button>
                          <Button type="submit" size="sm" icon={CheckCircle2}>Save changes</Button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="wishlist-item-head">
                          <div className="wishlist-item-title">
                            <strong>{item.name}</strong>
                            <span>{item.merchant || 'Any merchant'} · {CATEGORIES.find((c) => c.id === item.category)?.label || 'Other'}</span>
                          </div>
                          <div className="wishlist-item-price">
                            <strong>{formatMoney(item.targetPrice, currency)}</strong>
                            <span>target</span>
                          </div>
                        </div>
                        <div className="wishlist-item-badges">
                          <Badge tone={PRIORITY_TONES[item.priority] || 'neutral'}>{item.priority} priority</Badge>
                          {item.purchased ? <Badge tone="success" dot>Purchased</Badge> : null}
                        </div>
                        {item.notes ? <p className="wishlist-item-notes">{item.notes}</p> : null}
                        <div className="wishlist-item-actions">
                          {!item.purchased ? (
                            <>
                              <Button variant="secondary" size="sm" icon={Scale} onClick={() => addWishlistToCompare(item)}>Add to compare</Button>
                              <Button variant="secondary" size="sm" icon={ShoppingCart} onClick={() => purchaseWishlistItem(item)}>Record purchase</Button>
                            </>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={item.purchased ? RotateCcw : CheckCircle2}
                            onClick={() => toggleWishlistPurchased(item.id)}
                          >
                            {item.purchased ? 'Mark planned' : 'Mark purchased'}
                          </Button>
                          <Button variant="ghost" size="sm" icon={Pencil} onClick={() => startEdit(item)}>Edit</Button>
                          <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setConfirmAction(item.id)}>Remove</Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction === 'clear'}
        onClose={() => setConfirmAction(null)}
        onConfirm={clearWishlist}
        title="Clear your wishlist?"
        message="All saved wishlist items will be removed. Your purchase records are not affected."
        confirmLabel="Clear wishlist"
        danger
      />
      <ConfirmDialog
        open={Boolean(confirmAction) && confirmAction !== 'clear'}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => { removeWishlistItem(confirmAction); setConfirmAction(null); }}
        title="Remove this item?"
        message="This wishlist item will be deleted from this device."
        confirmLabel="Remove item"
        danger
      />
    </div>
  );
}

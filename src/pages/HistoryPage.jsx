import { useEffect, useMemo, useState } from 'react';
import {
  Search, Filter, ArrowUpDown, Download, PlusCircle, X, ChevronLeft,
  ChevronRight, AlertTriangle, RotateCcw, History
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import PurchaseTable from '../components/purchases/PurchaseTable.jsx';
import PurchaseCard from '../components/purchases/PurchaseCard.jsx';
import { useApp } from '../context/AppContext.jsx';
import { CATEGORIES, CATEGORY_MAP } from '../data/constants.js';
import { enrichPurchase, filterByRange } from '../utils/calculations.js';
import { formatMoney, formatNumber } from '../utils/format.js';
import { exportPurchasesCSV } from '../utils/export.js';

const PAGE_SIZE = 10;

export default function HistoryPage() {
  const {
    purchases, settings, navigate, duplicatePurchase, deletePurchase,
    addPurchasesToCompare, notify, pageOptions, activePage
  } = useApp();
  const currency = settings.currency;

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [merchant, setMerchant] = useState('all');
  const [issuesOnly, setIssuesOnly] = useState(false);
  const [range, setRange] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    if (activePage !== 'history') return;
    if (typeof pageOptions.searchQuery === 'string') {
      setSearch(pageOptions.searchQuery);
      setPage(1);
    }
    if (typeof pageOptions.category === 'string' && pageOptions.category) {
      setCategory(pageOptions.category);
      setPage(1);
    }
  }, [activePage, pageOptions.searchQuery, pageOptions.category]);

  const merchants = useMemo(() => {
    const set = new Set(purchases.map((p) => p.merchant).filter(Boolean));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [purchases]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const ranged = filterByRange(purchases, range, { from, to });
    const list = ranged.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (merchant !== 'all' && p.merchant !== merchant) return false;
      if (issuesOnly && !p.hasIssue) return false;
      if (term) {
        const haystack = [p.productName, p.brand, p.merchant, p.notes, p.issueType, CATEGORY_MAP[p.category]?.label]
          .filter(Boolean).join(' ').toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    const enriched = list.map(enrichPurchase);
    const dir = sortDir === 'asc' ? 1 : -1;
    enriched.sort((a, b) => {
      if (sortBy === 'total') return (a.total - b.total) * dir;
      if (sortBy === 'unitPrice') return (a.normalizedUnitPrice - b.normalizedUnitPrice) * dir;
      if (sortBy === 'name') return a.productName.localeCompare(b.productName) * dir;
      return String(a.purchaseDate).localeCompare(String(b.purchaseDate)) * dir;
    });
    return enriched;
  }, [purchases, search, category, merchant, issuesOnly, range, from, to, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const filteredTotal = filtered.reduce((sum, p) => sum + p.total, 0);
  const hasFilters = search || category !== 'all' || merchant !== 'all' || issuesOnly || range !== 'all';

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setMerchant('all');
    setIssuesOnly(false);
    setRange('all');
    setFrom('');
    setTo('');
    setSortBy('date');
    setSortDir('desc');
    setPage(1);
  };

  const handlers = {
    onView: (p) => navigate('history', { viewId: p.id }),
    onEdit: (p) => navigate('add', { editId: p.id }),
    onCompare: (p) => { addPurchasesToCompare([p]); navigate('compare'); },
    onDuplicate: (p) => duplicatePurchase(p),
    onDelete: (p) => setPendingDelete(p)
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      notify('No matching purchases to export.', 'warning');
      return;
    }
    exportPurchasesCSV(filtered, currency);
    notify(`Exported ${filtered.length} purchase${filtered.length === 1 ? '' : 's'} as CSV.`);
  };

  return (
    <div className="page-stack">
      <Card>
        <CardHeader
          title="Filter & search"
          subtitle="Find purchases by product, merchant, category, date or issue"
          icon={Filter}
          action={hasFilters ? <Button variant="ghost" size="sm" icon={RotateCcw} onClick={resetFilters}>Reset filters</Button> : null}
        />
        <div className="filter-bar">
          <div className="search-input-wrap">
            <Search size={17} />
            <input
              className="input search-input"
              type="search"
              placeholder="Search product, brand, store or notes..."
              aria-label="Search purchases"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
            {search ? <button type="button" className="search-clear" onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button> : null}
          </div>
          <select className="input select" aria-label="Category filter" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <select className="input select" aria-label="Merchant filter" value={merchant} onChange={(e) => { setMerchant(e.target.value); setPage(1); }}>
            <option value="all">All merchants</option>
            {merchants.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select className="input select" aria-label="Date range" value={range} onChange={(e) => { setRange(e.target.value); setPage(1); }}>
            <option value="all">All dates</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="year">This year</option>
            <option value="custom">Custom range</option>
          </select>
          <select className="input select" aria-label="Sort by" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }}>
            <option value="date">Sort: Date</option>
            <option value="total">Sort: Total</option>
            <option value="unitPrice">Sort: Unit price</option>
            <option value="name">Sort: Name</option>
          </select>
          <button
            type="button"
            className="btn btn-secondary btn-md sort-dir-btn"
            onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
            aria-label={`Sort ${sortDir === 'asc' ? 'ascending' : 'descending'}`}
          >
            <ArrowUpDown size={16} /> {sortDir === 'asc' ? 'Asc' : 'Desc'}
          </button>
        </div>
        {range === 'custom' ? (
          <div className="custom-range-row">
            <label>From <input className="input" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} /></label>
            <label>To <input className="input" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} /></label>
          </div>
        ) : null}
        <div className="issue-filter-row">
          <label className="checkbox-inline">
            <input type="checkbox" checked={issuesOnly} onChange={(e) => { setIssuesOnly(e.target.checked); setPage(1); }} />
            <AlertTriangle size={15} /> Show only purchases with reported issues
          </label>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Purchase records"
          subtitle={`${filtered.length} of ${purchases.length} purchase${purchases.length === 1 ? '' : 's'} · Total ${formatMoney(filteredTotal, currency)}`}
          icon={History}
          action={
            <div className="header-btn-group">
              <Button variant="secondary" size="sm" icon={Download} onClick={handleExport}>Export CSV</Button>
              <Button variant="primary" size="sm" icon={PlusCircle} onClick={() => navigate('add')}>Add Purchase</Button>
            </div>
          }
        />
        {filtered.length === 0 ? (
          <EmptyState
            title={purchases.length === 0 ? 'No purchases saved yet' : 'No purchases match your filters'}
            description={purchases.length === 0 ? 'Start by recording a purchase to build your history and unlock reports.' : 'Try clearing a filter or searching for a different term.'}
            actionLabel={purchases.length === 0 ? 'Add Purchase' : 'Reset filters'}
            actionIcon={purchases.length === 0 ? PlusCircle : RotateCcw}
            onAction={purchases.length === 0 ? () => navigate('add') : resetFilters}
          />
        ) : (
          <>
            <div className="history-summary-strip">
              <span>Matching spend <strong>{formatMoney(filteredTotal, currency)}</strong></span>
              <span>Average <strong>{formatMoney(filtered.length ? filteredTotal / filtered.length : 0, currency)}</strong></span>
              <span>Issues <strong>{filtered.filter((p) => p.hasIssue).length}</strong></span>
            </div>
            <div className="desktop-only">
              <PurchaseTable purchases={visible} currency={currency} {...handlers} />
            </div>
            <div className="mobile-only purchase-card-list">
              {visible.map((p) => <PurchaseCard key={p.id} purchase={p} currency={currency} {...handlers} />)}
            </div>
            {totalPages > 1 ? (
              <div className="pagination">
                <Button variant="ghost" size="sm" icon={ChevronLeft} disabled={currentPage === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <span>Page {currentPage} of {totalPages} · {formatNumber(filtered.length, 0)} results</span>
                <Button variant="ghost" size="sm" iconRight={ChevronRight} disabled={currentPage === totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            ) : null}
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => { if (pendingDelete) deletePurchase(pendingDelete.id); }}
        title="Delete purchase?"
        message={`"${pendingDelete?.productName || ''}" will be permanently removed from your local purchase history and any comparison lists.`}
        confirmLabel="Delete purchase"
        danger
      />
    </div>
  );
}

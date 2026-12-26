import { useMemo, useState } from 'react';
import {
  BarChart3, Download, Printer, Wallet, Receipt, PiggyBank,
  Landmark, TrendingUp, FileSpreadsheet, AlertTriangle
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import DonutChart from '../components/charts/DonutChart.jsx';
import BarChart from '../components/charts/BarChart.jsx';
import LineChart from '../components/charts/LineChart.jsx';
import { useApp } from '../context/AppContext.jsx';
import { computeAnalytics, filterByRange } from '../utils/calculations.js';
import { formatMoney, formatNumber, formatDate } from '../utils/format.js';
import { exportBackupJSON, exportPurchasesCSV } from '../utils/export.js';

export default function ReportsPage() {
  const { purchases, settings, profile, complaints, notify, navigate } = useApp();
  const currency = settings.currency;
  const money = (v) => formatMoney(v, currency);

  const [range, setRange] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const filtered = useMemo(() => filterByRange(purchases, range, { from, to }), [purchases, range, from, to]);
  const stats = useMemo(() => computeAnalytics(filtered), [filtered]);
  const topPurchases = useMemo(() => [...stats.purchases].sort((a, b) => b.total - a.total).slice(0, 6), [stats.purchases]);

  const savingsRate = stats.totalSubtotal > 0
    ? (stats.totalDiscount / stats.totalSubtotal) * 100
    : 0;

  const reportKpis = [
    { label: 'Total spend', value: money(stats.totalSpend), icon: Wallet, tone: 'teal' },
    { label: 'Transactions', value: String(stats.count), icon: Receipt, tone: 'indigo', note: `Avg ${money(stats.averagePurchase)}` },
    { label: 'Discounts saved', value: money(stats.totalDiscount), icon: PiggyBank, tone: 'green', note: `${formatNumber(savingsRate, 1)}% of subtotal` },
    { label: 'Tax + shipping', value: money(stats.totalTax + stats.totalShipping), icon: Landmark, tone: 'amber', note: `${money(stats.totalTax)} tax · ${money(stats.totalShipping)} shipping` }
  ];

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      notify('No purchases in this period to export.', 'warning');
      return;
    }
    exportPurchasesCSV(filtered, currency);
    notify(`Exported ${filtered.length} purchase${filtered.length === 1 ? '' : 's'} for this report.`);
  };

  const handleBackup = () => {
    exportBackupJSON({ purchases, profile, settings, complaints });
    notify('Full backup JSON downloaded.');
  };

  return (
    <div className="page-stack report-page">
      <Card className="report-controls">
        <div className="report-controls-left">
          <span className="toolbar-icon"><BarChart3 size={18} /></span>
          <div>
            <strong>Reporting period</strong>
            <span>{range === 'all' ? 'All recorded purchases' : `${filtered.length} matching purchase${filtered.length === 1 ? '' : 's'}`}</span>
          </div>
        </div>
        <div className="report-controls-right">
          <select className="input select" aria-label="Report period" value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="all">All time</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="year">This year</option>
            <option value="custom">Custom range</option>
          </select>
          {range === 'custom' ? (
            <div className="custom-range-inline">
              <input className="input" type="date" aria-label="From date" value={from} onChange={(e) => setFrom(e.target.value)} />
              <input className="input" type="date" aria-label="To date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          ) : null}
          <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={handleExportCSV}>Export CSV</Button>
          <Button variant="secondary" size="sm" icon={Download} onClick={handleBackup}>Backup JSON</Button>
          <Button variant="primary" size="sm" icon={Printer} onClick={() => window.print()}>Print</Button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={BarChart3}
            title="No data for this reporting period"
            description="Add purchases or choose a wider date range to generate charts and insights."
            actionLabel="Add Purchase"
            actionIcon={Receipt}
            onAction={() => navigate('add')}
          />
        </Card>
      ) : (
        <>
          <div className="kpi-grid">
            {reportKpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Card key={kpi.label} className={`kpi-card kpi-${kpi.tone}`}>
                  <div className="kpi-top"><span className="kpi-icon"><Icon size={19} /></span><span className="kpi-label">{kpi.label}</span></div>
                  <strong className="kpi-value">{kpi.value}</strong>
                  {kpi.note ? <span className="kpi-note">{kpi.note}</span> : null}
                </Card>
              );
            })}
          </div>

          <div className="dashboard-charts">
            <Card>
              <CardHeader title="Monthly spending trend" subtitle="Total landed cost by month" icon={TrendingUp} />
              <LineChart series={stats.monthlySeries} formatValue={money} />
            </Card>
            <Card>
              <CardHeader title="Category distribution" subtitle="Where your money goes" icon={PiggyBank} />
              <DonutChart
                data={stats.categoryBreakdown.map((c) => ({ id: c.id, label: c.label, value: c.amount, color: c.color }))}
                formatValue={money}
                centerLabel="Total spend"
              />
            </Card>
          </div>

          <div className="report-charts-row">
            <Card>
              <CardHeader title="Spending by category" subtitle="Absolute amounts" icon={BarChart3} />
              <BarChart
                data={stats.categoryBreakdown.map((c) => ({ id: c.id, label: c.label, value: c.amount, color: c.color }))}
                formatValue={money}
                orientation="horizontal"
              />
            </Card>
            <Card>
              <CardHeader title="Top merchants" subtitle="Ranked by total spend" icon={Landmark} />
              <BarChart
                data={stats.merchantBreakdown.slice(0, 7).map((m) => ({ id: m.label, label: m.label, value: m.amount }))}
                formatValue={money}
                orientation="horizontal"
                color="#4f46e5"
              />
            </Card>
          </div>

          <div className="report-tables-row">
            <Card>
              <CardHeader title="Category breakdown" subtitle="Accurate share of total spending" icon={BarChart3} />
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr><th>Category</th><th className="num">Purchases</th><th className="num">Amount</th><th className="num">Share</th></tr>
                  </thead>
                  <tbody>
                    {stats.categoryBreakdown.map((c) => (
                      <tr key={c.id}>
                        <td><span className="cat-dot-label"><span className="cat-dot" style={{ background: c.color }} />{c.label}</span></td>
                        <td className="num">{c.count}</td>
                        <td className="num strong">{money(c.amount)}</td>
                        <td className="num">{formatNumber(c.share, 1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card>
              <CardHeader title="Largest purchases" subtitle="Highest total landed cost in this period" icon={Receipt} />
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr><th>Product</th><th>Date</th><th className="num">Total</th></tr>
                  </thead>
                  <tbody>
                    {topPurchases.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="table-product">
                            <span className="table-product-name">{p.productName}</span>
                            <span className="table-product-meta">{p.merchant}</span>
                          </div>
                        </td>
                        <td className="nowrap">{formatDate(p.purchaseDate)}</td>
                        <td className="num strong nowrap">{money(p.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Cost composition" subtitle="How your final totals are built" icon={Landmark} />
            <div className="composition-grid">
              <div className="composition-item"><span>Subtotal (before adjustments)</span><strong>{money(stats.totalSubtotal)}</strong></div>
              <div className="composition-item"><span>Discounts saved</span><strong className="text-positive">− {money(stats.totalDiscount)}</strong></div>
              <div className="composition-item"><span>Tax collected</span><strong>+ {money(stats.totalTax)}</strong></div>
              <div className="composition-item"><span>Shipping & fees</span><strong>+ {money(stats.totalShipping)}</strong></div>
              <div className="composition-item composition-total"><span>Total landed cost</span><strong>{money(stats.totalSpend)}</strong></div>
            </div>
            <p className="calc-note">
              Formula: (quantity × price per pack) − discount, then tax applied to the discounted amount, then shipping added.
            </p>
          </Card>

          {stats.issueCount > 0 ? (
            <div className="warning-banner">
              <AlertTriangle size={18} />
              <span>{stats.issueCount} purchase{stats.issueCount === 1 ? '' : 's'} in this period have a reported issue. <button type="button" className="text-link" onClick={() => navigate('complaints')}>Open complaint guidance</button></span>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

// Compare purchase detail modal component
import { Pencil, Copy, Trash2, Scale } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import CalculationBreakdown from './CalculationBreakdown.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { CATEGORY_MAP } from '../../data/constants.js';
import { formatDate, formatMoney, formatNumber } from '../../utils/format.js';
import ProductImage from '../ui/ProductImage.jsx';

export default function PurchaseDetailModal() {
  const { viewPurchase, settings, navigate, duplicatePurchase, deletePurchase, addPurchasesToCompare } = useApp();
  const open = Boolean(viewPurchase);
  const currency = settings.currency;

  const handleClose = () => navigate('history', { viewId: null });

  if (!viewPurchase) return <Modal open={false} onClose={handleClose} title="" />;

  const category = CATEGORY_MAP[viewPurchase.category];
  const onCompare = () => {
    addPurchasesToCompare([viewPurchase]);
    handleClose();
    navigate('compare');
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={viewPurchase.productName}
      subtitle={`${viewPurchase.merchant} - ${formatDate(viewPurchase.purchaseDate)}`}
      size="lg"
      footer={
        <>
          <Button variant="ghost" icon={Trash2} onClick={() => { deletePurchase(viewPurchase.id); }}>
            Delete
          </Button>
          <Button variant="secondary" icon={Copy} onClick={() => { duplicatePurchase(viewPurchase); handleClose(); }}>
            Duplicate
          </Button>
          <Button variant="secondary" icon={Scale} onClick={onCompare}>
            Compare
          </Button>
          <Button variant="primary" icon={Pencil} onClick={() => navigate('add', { editId: viewPurchase.id, viewId: null })}>
            Edit Purchase
          </Button>
        </>
      }
    >
      <div className="detail-grid">
        <div className="detail-main">
          <div className="detail-product-head">
            <ProductImage productName={viewPurchase.productName} brand={viewPurchase.brand} category={viewPurchase.category} size={84} className="product-image-detail" />
            <div className="detail-badges">
              <Badge tone="primary">{category?.label || 'Other'}</Badge>
              {viewPurchase.brand ? <Badge tone="neutral">{viewPurchase.brand}</Badge> : null}
              {viewPurchase.hasIssue ? <Badge tone="danger" dot>{viewPurchase.issueType || 'Issue reported'}</Badge> : null}
              {viewPurchase.rating ? <Badge tone="warning">★ {viewPurchase.rating}/5</Badge> : null}
            </div>
          </div>
          <dl className="detail-list">
            <div><dt>Quantity</dt><dd>{formatNumber(viewPurchase.quantity)} × {viewPurchase.amountPerUnit} {viewPurchase.unit} ({formatNumber(viewPurchase.baseQuantity)} {viewPurchase.baseUnit})</dd></div>
            <div><dt>Price per pack</dt><dd>{formatMoney(viewPurchase.pricePerPack, currency)}</dd></div>
            <div><dt>Payment method</dt><dd>{viewPurchase.paymentMethod || '—'}</dd></div>
            <div><dt>Warranty</dt><dd>{viewPurchase.warrantyMonths > 0 ? `${viewPurchase.warrantyMonths} months` : 'None recorded'}</dd></div>
          </dl>
          {viewPurchase.notes ? (
            <div className="detail-notes">
              <strong>Notes</strong>
              <p>{viewPurchase.notes}</p>
            </div>
          ) : null}
        </div>
        <div className="detail-calc">
          <h3>Automatic calculation</h3>
          <CalculationBreakdown calc={viewPurchase} currency={currency} />
        </div>
      </div>
    </Modal>
  );
}

import { PencilLine, Info, PlusCircle } from 'lucide-react';
import PurchaseForm from '../components/purchases/PurchaseForm.jsx';
import Button from '../components/ui/Button.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function AddPurchasePage() {
  const { editPurchase, navigate } = useApp();

  return (
    <div className="page-stack">
      {editPurchase ? (
        <div className="edit-banner">
          <PencilLine size={18} />
          <div>
            <strong>Editing: {editPurchase.productName}</strong>
            <span>All recalculations update automatically when you save.</span>
          </div>
          <Button variant="ghost" size="sm" icon={PlusCircle} onClick={() => navigate('add')}>
            New purchase instead
          </Button>
        </div>
      ) : null}
      <div className="info-banner">
        <Info size={18} />
        <span>
          Enter the net size per pack (for example 500 g or 1.5 L) so CompareBuy can calculate an accurate
          price per kg, litre or each. Discount is applied before tax, then shipping is added.
        </span>
      </div>
      <PurchaseForm />
    </div>
  );
}

import { PackageOpen } from 'lucide-react';
import Button from './Button.jsx';

export default function EmptyState({ icon: Icon = PackageOpen, title, description, actionLabel, onAction, actionIcon }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={28} /></div>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {actionLabel && onAction ? (
        <Button variant="primary" icon={actionIcon} onClick={onAction}>{actionLabel}</Button>
      ) : null}
    </div>
  );
}

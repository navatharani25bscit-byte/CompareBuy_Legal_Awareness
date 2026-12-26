export function Card({ children, className = '', ...props }) {
  return <section className={`card ${className}`.trim()} {...props}>{children}</section>;
}

export function CardHeader({ title, subtitle, action, icon: Icon, className = '' }) {
  return (
    <div className={`card-header ${className}`.trim()}>
      <div className="card-header-text">
        {Icon ? <span className="card-header-icon"><Icon size={18} /></span> : null}
        <div>
          <h2 className="card-title">{title}</h2>
          {subtitle ? <p className="card-subtitle">{subtitle}</p> : null}
        </div>
      </div>
      {action ? <div className="card-header-action">{action}</div> : null}
    </div>
  );
}

export function Field({ label, htmlFor, error, hint, required, children, className = '' }) {
  return (
    <div className={`field ${error ? 'field-error' : ''} ${className}`.trim()}>
      {label ? (
        <label className="field-label" htmlFor={htmlFor}>
          {label}{required ? <span className="field-required" aria-hidden="true"> *</span> : null}
        </label>
      ) : null}
      {children}
      {error ? <span className="field-message" role="alert">{error}</span> : null}
      {!error && hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}

export function Input({ id, error, ...props }) {
  return <input id={id} className={`input ${error ? 'input-invalid' : ''}`.trim()} {...props} />;
}

export function Select({ id, error, children, ...props }) {
  return (
    <select id={id} className={`input select ${error ? 'input-invalid' : ''}`.trim()} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ id, error, ...props }) {
  return <textarea id={id} className={`input textarea ${error ? 'input-invalid' : ''}`.trim()} {...props} />;
}

export function Checkbox({ id, label, description, ...props }) {
  return (
    <label className="checkbox-row" htmlFor={id}>
      <input id={id} type="checkbox" {...props} />
      <span className="checkbox-copy">
        <span className="checkbox-label">{label}</span>
        {description ? <span className="checkbox-description">{description}</span> : null}
      </span>
    </label>
  );
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: RightIcon,
  loading = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${className}`.trim()}
      disabled={props.disabled || loading}
      {...props}
    >
      {Icon ? <Icon size={size === 'sm' ? 15 : 17} aria-hidden="true" /> : null}
      <span>{children}</span>
      {RightIcon ? <RightIcon size={size === 'sm' ? 15 : 17} aria-hidden="true" /> : null}
    </button>
  );
}

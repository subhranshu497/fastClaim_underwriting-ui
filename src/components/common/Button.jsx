import './Button.css'

export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  size = 'md',
  isLoading = false,
  disabled = false,
  onClick,
  className = '',
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`btn btn--${variant} btn--${size} ${className}`}
    >
      {isLoading && <span className="btn__spinner" aria-hidden="true" />}
      <span>{isLoading ? 'Please wait…' : children}</span>
    </button>
  )
}

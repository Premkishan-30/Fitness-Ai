import './ui.css';

export function Button({
  className = '',
  size = 'default',
  variant = 'primary',
  type = 'button',
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      className={`mv-button${variant !== 'primary' ? ` mv-button--${variant}` : ''}${size === 'small' ? ' mv-button--small' : ''}${className ? ` ${className}` : ''}`}
    />
  );
}

export function Card({
  children,
  className = '',
  interactive = false,
  tone,
  ...props
}) {
  return (
    <section
      {...props}
      className={`mv-card${interactive ? ' mv-card--interactive' : ''}${className ? ` ${className}` : ''}`}
      data-tone={tone}
    >
      {children}
    </section>
  );
}

export function Pill({ children, className = '', tone = 'neutral', ...props }) {
  return (
    <span
      {...props}
      className={`mv-pill mv-pill--${tone}${className ? ` ${className}` : ''}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({ label, value, tone = 'primary', className = '' }) {
  const progress = Math.max(0, Math.min(100, value));

  return (
    <div
      className={`mv-progress${className ? ` ${className}` : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      <span
        className="mv-progress__fill"
        data-tone={tone}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

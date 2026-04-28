export default function Card({ title, value, subtitle, icon: Icon, color = '#6366f1', className = '', children }) {
  return (
    <div
      className={`glass-card p-5 flex flex-col h-full animate-fade-in ${className}`}
      style={{ animationDelay: '0.1s' }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 pr-3">
          {title && (
            <p className="text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
              {title}
            </p>
          )}
          {value !== undefined && (
            <p className="text-2xl font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
              {value}
            </p>
          )}
          {subtitle && (
            <p className="text-xs mt-1.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}15`, color }}
          >
            <Icon size={20} />
          </div>
        )}
      </div>
      {children && <div className="mt-auto pt-4">{children}</div>}
    </div>
  );
}

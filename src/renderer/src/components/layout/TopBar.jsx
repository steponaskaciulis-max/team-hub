export default function TopBar({ title, subtitle, actions }) {
  return (
    <header
      className="h-16 flex items-center justify-between px-8 shrink-0"
      style={{
        backgroundColor: '#2c2c2e',
        borderBottom: '1px solid #3a3a3c',
      }}
    >
      <div>
        <h1 className="text-lg font-bold leading-tight" style={{ color: '#f2f2f7' }}>{title}</h1>
        {subtitle && (
          <p className="text-xs mt-0.5 font-medium" style={{ color: '#8e8e93' }}>{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-3">{actions}</div>
      )}
    </header>
  )
}

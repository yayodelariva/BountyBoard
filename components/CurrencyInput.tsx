type CurrencyInputSize = 'md' | 'sm'

const sizeClasses: Record<CurrencyInputSize, { input: string; symbol: string }> = {
  md: {
    input:  'w-full bg-surface-2 border border-border text-ink pl-6 pr-3 py-3 text-xs font-body transition-colors',
    symbol: 'absolute left-3 top-1/2 -translate-y-1/2 font-display text-lg text-accent pointer-events-none',
  },
  sm: {
    input:  'w-full bg-bg border border-border text-ink pl-6 pr-3 py-2 text-xs font-body transition-colors',
    symbol: 'absolute left-2.5 top-1/2 -translate-y-1/2 font-display text-base text-accent pointer-events-none',
  },
}

export default function CurrencyInput({
  name,
  placeholder = '0.00',
  size = 'md',
  required,
}: {
  name: string
  placeholder?: string
  size?: CurrencyInputSize
  required?: boolean
}) {
  const s = sizeClasses[size]
  return (
    <div className="relative">
      <span className={s.symbol}>$</span>
      <input
        name={name}
        type="number"
        min="1"
        max="1000000"
        step="0.01"
        placeholder={placeholder}
        className={s.input}
        required={required}
      />
    </div>
  )
}

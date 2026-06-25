export default function Avatar({ name, url, size = 40, className = '' }: {
  name?: string | null; url?: string | null; size?: number; className?: string
}) {
  const initials = (name ?? '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
  if (url) return <img src={url} alt={name ?? ''} style={{ width: size, height: size }} className={`rounded-full object-cover flex-shrink-0 ${className}`} />
  return (
    <div style={{ width: size, height: size, background: 'var(--navy)', fontSize: size * 0.35 }}
      className={`rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 ${className}`}>
      {initials}
    </div>
  )
}

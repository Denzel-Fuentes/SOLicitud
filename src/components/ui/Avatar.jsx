export default function Avatar({ initials, color = 'bg-brand-600', size = 'md', name }) {
  const sizes = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-sm', md: 'w-9 h-9 text-sm', lg: 'w-11 h-11 text-base' }
  return (
    <div
      className={`${sizes[size]} ${color} text-white rounded-full flex items-center justify-center font-semibold flex-shrink-0`}
      title={name}
    >
      {initials}
    </div>
  )
}

const CONFIG = {
  // Service statuses
  activo:    { label: 'Activo',    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  degradado: { label: 'Degradado', cls: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  inactivo:  { label: 'Inactivo',  cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  caido:     { label: 'Caído',     cls: 'bg-red-100 text-red-700 border-red-200' },
  // Chat statuses
  pendiente:   { label: 'Pendiente',   cls: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  en_revision: { label: 'En revisión', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  en_atencion: { label: 'En atención', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  completado:  { label: 'Completado',  cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  cerrado:     { label: 'Cerrado',     cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  resuelto:    { label: 'Resuelto',    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  // Results
  resuelto_callcenter: { label: 'Resuelto por Call Center', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  reporte_generado:    { label: 'Reporte generado',         cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  // Priority
  alta:  { label: 'Alta',  cls: 'bg-red-100 text-red-700 border-red-200' },
  media: { label: 'Media', cls: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  baja:  { label: 'Baja',  cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  // Playbook
  publicado: { label: 'Publicado', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  borrador:  { label: 'Borrador',  cls: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  inactivo_pb: { label: 'Inactivo', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  // Origin
  chat:    { label: 'Chat en vivo',       cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  llamada: { label: 'Llamada telefónica', cls: 'bg-brand-100 text-brand-800 border-brand-200' },
}

export default function Badge({ type, label, size = 'sm' }) {
  const cfg = CONFIG[type] || { label: type, cls: 'bg-gray-100 text-gray-600 border-gray-200' }
  const sz = size === 'xs' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1'
  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${cfg.cls} ${sz}`}>
      {label || cfg.label}
    </span>
  )
}

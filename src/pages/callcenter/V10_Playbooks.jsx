import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import { Search, BookOpen, Copy, ChevronRight, Check } from 'lucide-react'

export default function V10_Playbooks() {
  const { playbooks } = useApp()
  const navigate = useNavigate()
  const [search, setSearch]       = useState('')
  const [filterService, setFilter] = useState('')
  const [copied, setCopied]       = useState(null)
  const [expanded, setExpanded]   = useState(null)

  const filtered = playbooks.filter(p => {
    const q = search.toLowerCase()
    const match = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    const svc = !filterService || p.service === filterService
    return match && svc
  })

  function handleCopy(pb) {
    navigator.clipboard?.writeText(pb.suggestedMessage)
    setCopied(pb.id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-extrabold text-gray-900">Playbooks</h1>
        <p className="text-gray-500 text-sm">Base de conocimiento para atención consistente.</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <div className="flex items-center gap-2 flex-1">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            className="input py-2 text-sm"
            placeholder="Buscar playbooks…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="input py-2 text-sm w-44" value={filterService} onChange={e => setFilter(e.target.value)}>
          <option value="">Todos los servicios</option>
          <option value="appsol">Appsol</option>
          <option value="altoque">Al toque</option>
          <option value="solnet">Solnet Empresas</option>
          <option value="institucional">Página Institucional</option>
        </select>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="card p-10 text-center text-gray-400">
            <BookOpen size={36} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">No se encontraron playbooks.</p>
          </div>
        )}

        {filtered.map(pb => (
          <div key={pb.id} className="card overflow-hidden animate-fadeIn">
            <button
              className="w-full text-left px-5 py-4 flex items-start justify-between gap-3"
              onClick={() => setExpanded(expanded === pb.id ? null : pb.id)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="font-mono text-xs font-bold text-brand-600">{pb.code}</span>
                  <Badge type="publicado" size="xs" />
                  <Badge type={pb.priority} size="xs" />
                  <span className="text-xs text-gray-400">v{pb.version}</span>
                </div>
                <p className="font-semibold text-gray-900 text-sm">{pb.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{pb.serviceName}</p>
              </div>
              <ChevronRight size={18} className={`text-gray-400 flex-shrink-0 transition-transform ${expanded === pb.id ? 'rotate-90' : ''}`} />
            </button>

            {expanded === pb.id && (
              <div className="border-t border-gray-100 px-5 py-4 space-y-4 animate-fadeIn">
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1.5">Descripción</p>
                  <p className="text-sm text-gray-700">{pb.description}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1.5">Causa probable</p>
                  <p className="text-sm text-gray-700">{pb.cause}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1.5">Pasos de solución</p>
                  <ol className="list-decimal list-inside space-y-1.5">
                    {pb.steps.map((s, i) => (
                      <li key={i} className="text-sm text-gray-700 leading-relaxed">{s}</li>
                    ))}
                  </ol>
                </div>

                <div className="bg-brand-50 border border-brand-100 rounded-xl p-4">
                  <p className="text-xs font-semibold text-brand-700 mb-2">Mensaje sugerido al cliente</p>
                  <p className="text-sm text-gray-700 italic leading-relaxed">"{pb.suggestedMessage}"</p>
                  <button
                    onClick={() => handleCopy(pb)}
                    className={`mt-3 flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                      copied === pb.id ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-100 text-brand-700 hover:bg-brand-200'
                    }`}
                  >
                    {copied === pb.id ? <><Check size={13} /> Copiado</> : <><Copy size={13} /> Copiar respuesta sugerida</>}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-emerald-50 rounded-lg p-3">
                    <p className="text-xs font-semibold text-emerald-700 mb-1">Aplica para</p>
                    <p className="text-xs text-gray-600">{pb.appliesTo}</p>
                  </div>
                  <div className="bg-red-50 rounded-lg p-3">
                    <p className="text-xs font-semibold text-red-600 mb-1">No aplica para</p>
                    <p className="text-xs text-gray-600">{pb.doesNotApply}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
                  <span>Actualizado {pb.updatedAt} por {pb.updatedBy}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

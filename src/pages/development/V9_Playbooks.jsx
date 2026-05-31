import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import { Plus, Search, BookOpen, ChevronRight, Edit3, Clock } from 'lucide-react'

export default function V9_Playbooks() {
  const { playbooks } = useApp()
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [filterSvc, setFSvc]  = useState('')
  const [filterStat, setFStat] = useState('')

  const filtered = playbooks.filter(p => {
    const q = search.toLowerCase()
    return (
      (!q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)) &&
      (!filterSvc  || p.service === filterSvc) &&
      (!filterStat || p.status === filterStat)
    )
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">Playbooks</h1>
          <p className="text-gray-500 text-sm">Base de conocimiento — gestión completa.</p>
        </div>
        <button onClick={() => navigate('/desarrollo/playbooks/nuevo')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Crear nuevo
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5 flex-wrap">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input type="text" className="input py-2 text-sm" placeholder="Buscar playbooks…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input py-2 text-sm w-44" value={filterSvc} onChange={e => setFSvc(e.target.value)}>
          <option value="">Todos los servicios</option>
          <option value="appsol">Appsol</option>
          <option value="altoque">Al toque</option>
          <option value="solnet">Solnet Empresas</option>
          <option value="institucional">Página Institucional</option>
        </select>
        <select className="input py-2 text-sm w-36" value={filterStat} onChange={e => setFStat(e.target.value)}>
          <option value="">Todos los estados</option>
          <option value="publicado">Publicado</option>
          <option value="borrador">Borrador</option>
        </select>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="card p-10 text-center text-gray-400">
            <BookOpen size={40} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">No se encontraron playbooks.</p>
            <button onClick={() => navigate('/desarrollo/playbooks/nuevo')} className="btn-primary mt-4 text-sm">
              Crear el primero
            </button>
          </div>
        )}
        {filtered.map(pb => (
          <div key={pb.id} className="card p-5 hover:shadow-md transition-shadow animate-fadeIn">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="font-mono text-xs font-bold text-brand-600">{pb.code}</span>
                  <Badge type={pb.status === 'publicado' ? 'publicado' : 'borrador'} size="xs" />
                  <Badge type={pb.priority} size="xs" />
                  <span className="text-xs text-gray-400">v{pb.version}</span>
                </div>
                <h3 className="font-bold text-gray-900 text-sm mb-0.5">{pb.name}</h3>
                <p className="text-xs text-gray-500 mb-2">{pb.serviceName}</p>
                <p className="text-xs text-gray-600 line-clamp-2">{pb.description}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Clock size={11} />Actualizado {pb.updatedAt}</span>
                  <span>por {pb.updatedBy}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 ml-4 flex-shrink-0">
                <button
                  onClick={() => navigate(`/desarrollo/playbooks/${pb.id}`)}
                  className="flex items-center gap-1 text-brand-600 hover:text-brand-800 text-xs font-medium px-3 py-1.5 bg-brand-50 rounded-lg hover:bg-brand-100 transition-colors"
                >
                  Ver <ChevronRight size={13} />
                </button>
                <button
                  onClick={() => navigate(`/desarrollo/playbooks/${pb.id}/editar`)}
                  className="flex items-center gap-1 text-gray-600 hover:text-gray-900 text-xs font-medium px-3 py-1.5 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Edit3 size={13} /> Editar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

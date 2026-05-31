import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import { Plus, Search, Filter, Clock, ChevronRight } from 'lucide-react'

export default function V7_Reports() {
  const { reports } = useApp()
  const navigate = useNavigate()
  const [search, setSearch]         = useState('')
  const [filterStatus, setFilter]   = useState('')
  const [filterOrigin, setOrigin]   = useState('')
  const [filterService, setService] = useState('')

  const ccReports = reports // CC sees all
  const filtered = ccReports.filter(r => {
    const q = search.toLowerCase()
    const matchSearch = !q || r.id.toLowerCase().includes(q) || r.client.toLowerCase().includes(q) || r.phone.includes(q)
    const matchStatus = !filterStatus || r.status === filterStatus
    const matchOrigin = !filterOrigin || r.origin === filterOrigin
    const matchService = !filterService || r.service === filterService
    return matchSearch && matchStatus && matchOrigin && matchService
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">Reportes</h1>
          <p className="text-gray-500 text-sm">Historial operativo de todos los casos atendidos.</p>
        </div>
        <button onClick={() => navigate('/callcenter/reportes/nuevo')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Registrar nuevo
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-5 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            className="input py-2 text-sm"
            placeholder="Buscar por código, cliente, teléfono…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="input py-2 text-sm w-36" value={filterStatus} onChange={e => setFilter(e.target.value)}>
          <option value="">Todos los estados</option>
          <option value="en_revision">En revisión</option>
          <option value="resuelto">Resuelto</option>
        </select>
        <select className="input py-2 text-sm w-40" value={filterOrigin} onChange={e => setOrigin(e.target.value)}>
          <option value="">Todos los orígenes</option>
          <option value="chat">Chat en vivo</option>
          <option value="llamada">Llamada telefónica</option>
        </select>
        <select className="input py-2 text-sm w-40" value={filterService} onChange={e => setService(e.target.value)}>
          <option value="">Todos los servicios</option>
          <option value="appsol">Appsol</option>
          <option value="altoque">Al toque</option>
          <option value="solnet">Solnet Empresas</option>
          <option value="institucional">Página Institucional</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Código', 'Cliente', 'Teléfono', 'Servicio', 'Origen', 'Estado', 'Prioridad', 'Creado', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-gray-400 text-sm">No se encontraron reportes.</td></tr>
              )}
              {filtered.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-brand-700">{r.id}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 whitespace-nowrap">{r.client}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{r.phone}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{r.serviceName}</td>
                  <td className="px-4 py-3"><Badge type={r.origin} size="xs" /></td>
                  <td className="px-4 py-3"><Badge type={r.status} size="xs" /></td>
                  <td className="px-4 py-3"><Badge type={r.priority} size="xs" /></td>
                  <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap flex items-center gap-1"><Clock size={11} />{r.createdAt}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => navigate(`/callcenter/reportes/${r.id}`)}
                      className="flex items-center gap-1 text-brand-600 hover:text-brand-800 text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      Ver detalle <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
          {filtered.length} de {ccReports.length} reportes
        </div>
      </div>
    </div>
  )
}

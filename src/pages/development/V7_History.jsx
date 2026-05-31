import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import { HISTORY_METRICS } from '../../data/mockData'
import { Clock, ChevronRight, BarChart2, Search, Users, TrendingUp } from 'lucide-react'

function MetricCard({ label, value, sub, color = 'bg-brand-50 border-brand-100', textColor = 'text-brand-700' }) {
  return (
    <div className={`card p-4 border ${color}`}>
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-extrabold ${textColor}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

export default function V7_History() {
  const { reports } = useApp()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filterService, setService] = useState('')
  const [filterMember, setMember] = useState('')

  const resolved = reports.filter(r => r.devStatus === 'completado')
  const filtered = resolved.filter(r => {
    const q = search.toLowerCase()
    return (
      (!q || r.id.toLowerCase().includes(q) || r.client.toLowerCase().includes(q)) &&
      (!filterService || r.service === filterService) &&
      (!filterMember || r.assignedDevId === filterMember || r.resolvedBy === filterMember)
    )
  })

  const m = HISTORY_METRICS

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-extrabold text-gray-900">Historial de Reportes</h1>
        <p className="text-gray-500 text-sm">Todos los reportes resueltos por el equipo.</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <MetricCard label="Total resueltos" value={m.totalResolved} sub="todos los tiempos" />
        <MetricCard label="Tiempo promedio" value={m.avgResolutionTime} sub="de resolución" color="bg-emerald-50 border-emerald-100" textColor="text-emerald-700" />
        <MetricCard label="Resueltos hoy" value={resolved.length} sub="en esta sesión" color="bg-blue-50 border-blue-100" textColor="text-blue-700" />
        <MetricCard label="Playbooks usados" value={m.topPlaybooks.reduce((s, p) => s + p.uses, 0)} sub="referencias totales" color="bg-accent/10 border-accent/20" textColor="text-amber-700" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card p-4">
          <h3 className="section-title mb-3 flex items-center gap-2"><BarChart2 size={16} />Por servicio</h3>
          <div className="space-y-2">
            {m.byService.map(s => (
              <div key={s.service} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-32 flex-shrink-0">{s.service}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-brand-600 h-2 rounded-full" style={{ width: `${(s.count / m.totalResolved) * 100}%` }} />
                </div>
                <span className="text-sm font-bold text-gray-900 w-6 text-right">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-4">
          <h3 className="section-title mb-3 flex items-center gap-2"><Users size={16} />Por integrante</h3>
          <div className="space-y-2">
            {m.byMember.map(mb => (
              <div key={mb.name} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 flex-1">{mb.name}</span>
                <div className="w-24 bg-gray-100 rounded-full h-2">
                  <div className="bg-accent h-2 rounded-full" style={{ width: `${(mb.count / m.totalResolved) * 100}%` }} />
                </div>
                <span className="text-sm font-bold text-gray-900 w-6 text-right">{mb.count}</span>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <h4 className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1"><TrendingUp size={12} />Top Playbooks</h4>
            {m.topPlaybooks.map(p => (
              <div key={p.id} className="flex items-center justify-between text-xs text-gray-600 py-1 border-b border-gray-50 last:border-0">
                <span className="truncate">{p.name}</span>
                <span className="font-bold text-brand-600 ml-2">{p.uses}x</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex gap-3 mb-4">
        <div className="flex items-center gap-2 flex-1">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input type="text" className="input py-2 text-sm" placeholder="Buscar en historial…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input py-2 text-sm w-44" value={filterService} onChange={e => setService(e.target.value)}>
          <option value="">Todos los servicios</option>
          <option value="appsol">Appsol</option>
          <option value="altoque">Al toque</option>
          <option value="solnet">Solnet Empresas</option>
          <option value="institucional">Página Institucional</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {['Código', 'Servicio', 'Prioridad', 'Integrante', 'Resuelto', 'Tiempo', 'Playbook', ''].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400 text-sm">Sin reportes resueltos que coincidan.</td></tr>
            )}
            {filtered.map(r => (
              <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs font-bold text-brand-700">{r.id}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{r.serviceName}</td>
                <td className="px-4 py-3"><Badge type={r.priority} size="xs" /></td>
                <td className="px-4 py-3 text-sm text-gray-600">{r.resolvedByName || r.assignedDevName || '—'}</td>
                <td className="px-4 py-3 text-xs text-gray-400 flex items-center gap-1 whitespace-nowrap"><Clock size={11} />{r.resolvedAt || '—'}</td>
                <td className="px-4 py-3 text-xs text-gray-500">{r.resolutionTime || '—'}</td>
                <td className="px-4 py-3 text-xs font-mono text-brand-600">{r.playbookRelated || '—'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => navigate(`/desarrollo/historial/${r.id}`)} className="flex items-center gap-1 text-brand-600 hover:text-brand-800 text-sm font-medium whitespace-nowrap">
                    Ver <ChevronRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
          {filtered.length} de {resolved.length} reportes resueltos
        </div>
      </div>
    </div>
  )
}

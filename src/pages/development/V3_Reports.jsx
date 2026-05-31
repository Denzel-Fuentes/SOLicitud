import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import { Clock, ClipboardList, ChevronRight, Bot } from 'lucide-react'
import { DEV_USERS } from '../../data/mockData'

const COL = {
  pendiente:   { label: 'Pendientes',   cls: 'text-yellow-700 bg-yellow-50 border-yellow-200', dot: 'bg-yellow-400' },
  en_revision: { label: 'En revisión',  cls: 'text-blue-700 bg-blue-50 border-blue-200',       dot: 'bg-blue-400' },
  completado:  { label: 'Completados',  cls: 'text-emerald-700 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-400' },
}

function ReportCard({ report, onTake, onOpen, currentUserId }) {
  const dev = DEV_USERS.find(u => u.id === report.assignedDevId)
  return (
    <div className="kanban-card animate-fadeIn" onClick={() => onOpen(report)}>
      <div className="flex items-start justify-between mb-2.5">
        <span className="font-mono text-xs font-bold text-brand-700">{report.id}</span>
        <div className="flex items-center gap-1.5">
          <Badge type={report.priority} size="xs" />
        </div>
      </div>

      <p className="text-sm font-semibold text-gray-900 mb-0.5">{report.serviceName}</p>
      <Badge type={report.origin} size="xs" />

      {report.aiSummary && (
        <div className="mt-2.5 bg-brand-50 border border-brand-100 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1">
            <Bot size={11} className="text-brand-600" />
            <span className="text-xs font-semibold text-brand-600">Resumen IA</span>
          </div>
          <p className="text-xs text-gray-600 line-clamp-2">{report.aiSummary}</p>
        </div>
      )}

      <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
        <span className="flex items-center gap-1"><Clock size={11} />{report.createdAt}</span>
        {dev && report.devStatus === 'en_revision' && (
          <span className="flex items-center gap-1 text-blue-600">
            <Avatar initials={dev.initials} color={dev.color} size="xs" />
            {dev.name.split(' ')[0]}
          </span>
        )}
      </div>

      {report.playbooksReferenced?.length > 0 && (
        <p className="text-xs text-gray-400 mt-1.5">
          📖 {report.playbooksReferenced.map(p => p.id).join(', ')}
        </p>
      )}

      {report.devStatus === 'pendiente' && (
        <button
          onClick={e => { e.stopPropagation(); onTake(report.id) }}
          className="btn-primary w-full mt-3 text-xs py-2"
        >
          Tomar reporte
        </button>
      )}
      {report.devStatus === 'en_revision' && (
        <button className="btn-secondary w-full mt-3 text-xs py-2 flex items-center justify-center gap-1">
          {report.assignedDevId === currentUserId ? 'Continuar revisión' : 'Ver detalle'}
          <ChevronRight size={13} />
        </button>
      )}
      {report.devStatus === 'completado' && (
        <button className="btn-ghost w-full mt-3 text-xs py-1.5 flex items-center justify-center gap-1">
          Ver detalle resuelto <ChevronRight size={13} />
        </button>
      )}
    </div>
  )
}

export default function V3_Reports() {
  const { reports, takeReport, currentUser } = useApp()
  const navigate = useNavigate()

  const devReports = reports.filter(r => r.devStatus !== undefined)

  function handleTake(reportId) {
    takeReport(reportId, currentUser.id)
    navigate(`/desarrollo/reportes/${reportId}`)
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">Tablero de Reportes</h1>
          <p className="text-gray-500 text-sm">Gestión de casos escalados a Desarrollo.</p>
        </div>
        <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-2">
          <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
          <span className="text-sm text-yellow-700 font-medium">
            {devReports.filter(r => r.devStatus === 'pendiente').length} pendientes
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {(['pendiente', 'en_revision', 'completado']).map(status => {
          const cfg = COL[status]
          const col = devReports.filter(r => r.devStatus === status)
          return (
            <div key={status}>
              <div className={`flex items-center gap-2 mb-3 px-3 py-2 rounded-lg border ${cfg.cls}`}>
                <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                <span className={`font-semibold text-sm`}>{cfg.label}</span>
                <span className="ml-auto text-xs font-bold bg-white rounded-full px-2 py-0.5">{col.length}</span>
              </div>
              <div className="kanban-col">
                {col.length === 0 && (
                  <div className="text-center py-10 text-gray-400 text-sm">
                    <ClipboardList size={28} className="mx-auto mb-2 opacity-40" />
                    Sin reportes
                  </div>
                )}
                {col.map(r => (
                  <ReportCard
                    key={r.id}
                    report={r}
                    onTake={handleTake}
                    onOpen={r => navigate(`/desarrollo/reportes/${r.id}`)}
                    currentUserId={currentUser?.id}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import { CheckCircle2, ArrowLeft, BookOpen, Clock, History } from 'lucide-react'
import { DEV_USERS } from '../../data/mockData'

export default function V6_CompletedReport() {
  const { reportId } = useParams()
  const navigate = useNavigate()
  const { reports } = useApp()
  const report = reports.find(r => r.id === reportId)

  if (!report) return <div className="p-6 text-gray-500">Reporte no encontrado.</div>

  const dev = DEV_USERS.find(u => u.id === report.resolvedBy) || DEV_USERS.find(u => u.id === report.assignedDevId)

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate('/desarrollo/reportes')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5">
        <ArrowLeft size={16} /> Volver al tablero
      </button>

      <div className="space-y-4">
        {/* Status banner */}
        <div className="card overflow-hidden">
          <div className="bg-emerald-600 px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={24} className="text-white" />
                <div>
                  <h1 className="text-lg font-bold text-white">Reporte Completado</h1>
                  <p className="text-emerald-100 text-sm">{report.id} · Resultado: Resuelto</p>
                </div>
              </div>
              {dev && <Avatar initials={dev.initials} color={dev.color} />}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                ['Servicio', report.serviceName],
                ['Cliente', report.client],
                ['Creado', report.createdAt],
                ['Resuelto', report.resolvedAt || '—'],
              ].map(([k, v]) => (
                <div key={k} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">{k}</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">{v}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <Badge type="completado" />
              <Badge type={report.priority} />
              <Badge type={report.origin} size="xs" />
              {dev && (
                <span className="text-xs text-gray-500 flex items-center gap-1.5 ml-auto">
                  <Avatar initials={dev.initials} color={dev.color} size="xs" />
                  {dev.name}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* AI Summary */}
        <div className="card p-5">
          <h2 className="section-title mb-3">Resumen IA del caso</h2>
          <p className="text-sm text-gray-600 leading-relaxed">{report.aiSummary}</p>
        </div>

        {/* Solution */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Diagnóstico y solución</h2>
          {report.diagnosis && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-1">Diagnóstico</p>
              <p className="text-sm text-gray-700 leading-relaxed">{report.diagnosis}</p>
            </div>
          )}
          {report.solution && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-1">Solución técnica aplicada</p>
              <p className="text-sm text-gray-700 leading-relaxed">{report.solution}</p>
            </div>
          )}
          {report.clientResponse && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-1">Respuesta entregada al cliente</p>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <p className="text-sm text-gray-700 leading-relaxed">{report.clientResponse}</p>
              </div>
            </div>
          )}
          {report.recommendation && (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-1">Recomendación final</p>
              <div className="bg-accent/10 border border-accent/20 rounded-xl p-3">
                <p className="text-sm text-gray-700">{report.recommendation}</p>
              </div>
            </div>
          )}
        </div>

        {/* Playbook related */}
        {report.playbookRelated && (
          <div className="card p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen size={18} className="text-brand-600" />
              <div>
                <p className="text-sm font-semibold text-gray-900">Playbook relacionado</p>
                <p className="text-xs text-gray-500">{report.playbookRelated}</p>
              </div>
            </div>
            <button onClick={() => navigate(`/desarrollo/playbooks/${report.playbookRelated}`)} className="btn-secondary text-xs py-1.5 px-3">
              Ver playbook
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={() => navigate('/desarrollo/reportes')} className="btn-secondary flex-1 flex items-center justify-center gap-2">
            ← Tablero
          </button>
          <button onClick={() => navigate('/desarrollo/historial')} className="btn-ghost flex items-center justify-center gap-2 flex-1 border border-gray-200">
            <History size={15} /> Ver historial
          </button>
          {report.playbookAction === 'create' && (
            <button onClick={() => navigate('/desarrollo/playbooks/nuevo')} className="btn-primary flex items-center justify-center gap-2 flex-1">
              <BookOpen size={15} /> Crear playbook
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

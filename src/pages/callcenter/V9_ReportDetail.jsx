import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import { ImgPlaceholder, FilePlaceholder } from '../../components/ui/ImagePlaceholder'
import { ArrowLeft, MessageSquare, BookOpen, Clock, Download, CheckCircle2 } from 'lucide-react'

export default function V9_ReportDetail() {
  const { reportId } = useParams()
  const navigate = useNavigate()
  const { reports } = useApp()
  const report = reports.find(r => r.id === reportId)

  if (!report) return <div className="p-6 text-gray-500">Reporte no encontrado.</div>

  const resolved = report.status === 'resuelto'

  return (
    <div className="p-6 max-w-3xl">
      <button onClick={() => navigate('/callcenter/reportes')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5 transition-colors">
        <ArrowLeft size={16} /> Volver a Reportes
      </button>

      <div className="space-y-4">
        {/* Header card */}
        <div className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="font-mono font-bold text-brand-700 text-base">{report.id}</span>
                <Badge type={report.status} />
                <Badge type={report.origin} size="xs" />
              </div>
              <h1 className="text-lg font-extrabold text-gray-900">{report.client}</h1>
              <p className="text-sm text-gray-500">{report.phone} · {report.serviceName}</p>
            </div>
            <Badge type={report.priority} label={`Prioridad ${report.priority}`} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            {[
              ['Creado', report.createdAt],
              ['Actualizado', report.updatedAt],
              ['Origen', report.origin === 'chat' ? 'Chat en vivo' : 'Llamada'],
              ['Código chat', report.chatId || '—'],
            ].map(([k, v]) => (
              <div key={k} className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-0.5">{k}</p>
                <p className="text-sm font-semibold text-gray-900 truncate">{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Problem summary */}
        <div className="card p-5">
          <h2 className="section-title mb-3">Resumen del problema</h2>
          <p className="text-sm text-gray-700 leading-relaxed">{report.summary}</p>
          {report.reason && (
            <div className="mt-3 bg-yellow-50 border border-yellow-100 rounded-lg p-3">
              <p className="text-xs font-semibold text-yellow-800 mb-1">Motivo de escalamiento</p>
              <p className="text-sm text-gray-700">{report.reason}</p>
            </div>
          )}
          {report.observations && (
            <div className="mt-3 bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-600 mb-1">Observaciones del operador</p>
              <p className="text-sm text-gray-700">{report.observations}</p>
            </div>
          )}
        </div>

        {/* Evidences */}
        {report.evidences?.length > 0 && (
          <div className="card p-5">
            <h2 className="section-title mb-3">Evidencias</h2>
            <div className="grid grid-cols-2 gap-3">
              {report.evidences.map(ev => (
                <div key={ev.id}>
                  {ev.type === 'image'
                    ? <ImgPlaceholder label={ev.name} className="h-28" />
                    : <FilePlaceholder label={ev.name} />
                  }
                  <p className="text-xs text-gray-400 mt-1">{ev.date} · {ev.size} · {ev.origin}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Playbooks */}
        {report.playbooksReferenced?.length > 0 && (
          <div className="card p-5">
            <h2 className="section-title mb-3 flex items-center gap-2"><BookOpen size={18} />Playbooks referenciados</h2>
            {report.playbooksReferenced.map((pb, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-3 mb-2">
                <p className="text-sm font-semibold text-gray-800">{pb.id} · {pb.name}</p>
                {pb.result && <p className="text-xs text-gray-500 mt-0.5">Resultado: {pb.result}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Solution (if resolved) */}
        {resolved && report.clientResponse && (
          <div className="card p-5 border-emerald-200">
            <h2 className="section-title mb-3 flex items-center gap-2 text-emerald-700">
              <CheckCircle2 size={18} /> Solución aplicada
            </h2>
            <div className="space-y-3">
              {report.diagnosis && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1">Diagnóstico</p>
                  <p className="text-sm text-gray-700">{report.diagnosis}</p>
                </div>
              )}
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">Respuesta al cliente</p>
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                  <p className="text-sm text-gray-700">{report.clientResponse}</p>
                </div>
              </div>
              {report.recommendation && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1">Recomendación final</p>
                  <p className="text-sm text-gray-700">{report.recommendation}</p>
                </div>
              )}
              {report.resolvedAt && (
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock size={11} /> Resuelto el {report.resolvedAt} por {report.resolvedByName}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Chat link */}
        {report.origin === 'chat' && report.chatId && (
          <div className="card p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-brand-600" />
              <div>
                <p className="text-sm font-semibold text-gray-900">Chat relacionado</p>
                <p className="text-xs text-gray-500">{report.chatId}</p>
              </div>
            </div>
            <button
              onClick={() => navigate(`/callcenter/chats/${report.chatId}`)}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Ver chat
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={() => navigate('/callcenter/reportes')} className="btn-secondary flex-1">
            Volver a Reportes
          </button>
          <button className="btn-ghost flex items-center gap-2 px-5 border border-gray-200">
            <Download size={15} /> Descargar resumen
          </button>
        </div>
      </div>
    </div>
  )
}

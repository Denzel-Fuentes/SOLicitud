import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import { ImgPlaceholder, FilePlaceholder } from '../../components/ui/ImagePlaceholder'
import { ArrowLeft, BookOpen, Clock, Copy, CheckCircle2 } from 'lucide-react'
import { DEV_USERS } from '../../data/mockData'
import { useState } from 'react'

export default function V8_HistoryDetail() {
  const { reportId } = useParams()
  const navigate = useNavigate()
  const { reports } = useApp()
  const report = reports.find(r => r.id === reportId)
  const [usedAsRef, setUsedAsRef] = useState(false)

  if (!report) return <div className="p-6 text-gray-500">Reporte no encontrado.</div>

  const dev = DEV_USERS.find(u => u.id === report.resolvedBy) || DEV_USERS.find(u => u.id === report.assignedDevId)

  return (
    <div className="p-6 max-w-3xl">
      <button onClick={() => navigate('/desarrollo/historial')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5">
        <ArrowLeft size={16} /> Volver al historial
      </button>

      <div className="space-y-4">
        {/* Header */}
        <div className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono font-bold text-brand-700">{report.id}</span>
                <Badge type="completado" />
                <Badge type={report.priority} size="xs" />
              </div>
              <h1 className="text-lg font-extrabold text-gray-900">{report.serviceName}</h1>
              <p className="text-sm text-gray-500">{report.client} · {report.phone}</p>
            </div>
            {dev && <div className="flex items-center gap-2 text-sm text-gray-600">
              <Avatar initials={dev.initials} color={dev.color} size="sm" />
              {dev.name}
            </div>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            {[
              ['Creado', report.createdAt],
              ['Resuelto', report.resolvedAt || '—'],
              ['Tiempo total', report.resolutionTime || '—'],
              ['Origen', report.origin === 'chat' ? 'Chat' : 'Llamada'],
            ].map(([k, v]) => (
              <div key={k} className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-0.5">{k}</p>
                <p className="text-sm font-semibold text-gray-900">{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Problem */}
        <div className="card p-5">
          <h2 className="section-title mb-3">Resumen del problema</h2>
          <p className="text-sm text-gray-700 leading-relaxed">{report.summary}</p>
          {report.reason && (
            <div className="mt-3 bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Motivo de escalamiento</p>
              <p className="text-sm text-gray-600">{report.reason}</p>
            </div>
          )}
        </div>

        {/* Evidences */}
        {report.evidences?.length > 0 && (
          <div className="card p-5">
            <h2 className="section-title mb-4">Evidencias enviadas</h2>
            <div className="grid grid-cols-2 gap-4">
              {report.evidences.map(ev => (
                <div key={ev.id}>
                  {ev.type === 'image' ? <ImgPlaceholder label={ev.name} className="h-28" /> : <FilePlaceholder label={ev.name} />}
                  <p className="text-xs text-gray-400 mt-1">{ev.date} · {ev.size}</p>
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
              <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg p-3 mb-2">
                <div>
                  <p className="text-sm font-semibold">{pb.id} · {pb.name}</p>
                  {pb.result && <p className="text-xs text-gray-500">{pb.result}</p>}
                </div>
                <button onClick={() => navigate(`/desarrollo/playbooks/${pb.id}`)} className="btn-secondary text-xs py-1.5 px-3">Abrir</button>
              </div>
            ))}
          </div>
        )}

        {/* Full solution */}
        <div className="card p-5">
          <h2 className="section-title mb-4 flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-500" />Diagnóstico y solución</h2>
          {report.diagnosis && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-1">Diagnóstico</p>
              <p className="text-sm text-gray-700 leading-relaxed">{report.diagnosis}</p>
            </div>
          )}
          {report.solution && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-1">Solución aplicada</p>
              <p className="text-sm text-gray-700 leading-relaxed">{report.solution}</p>
            </div>
          )}
          {report.clientResponse && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-1">Respuesta al cliente</p>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                <p className="text-sm text-gray-700">{report.clientResponse}</p>
              </div>
            </div>
          )}
          {report.recommendation && (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-1">Recomendación final</p>
              <p className="text-sm text-gray-700">{report.recommendation}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => navigate('/desarrollo/historial')} className="btn-secondary flex-1">← Historial</button>
          {report.playbookRelated && (
            <button onClick={() => navigate(`/desarrollo/playbooks/${report.playbookRelated}`)} className="btn-ghost flex items-center gap-2 px-5 border border-gray-200">
              <BookOpen size={15} /> Playbook relacionado
            </button>
          )}
          <button
            onClick={() => setUsedAsRef(true)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              usedAsRef ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
            }`}
          >
            {usedAsRef ? <><CheckCircle2 size={14} /> Marcado como referencia</> : <><Copy size={14} /> Usar como referencia</>}
          </button>
        </div>
      </div>
    </div>
  )
}

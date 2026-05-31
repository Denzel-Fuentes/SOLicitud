import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import { ImgPlaceholder, FilePlaceholder } from '../../components/ui/ImagePlaceholder'
import { ArrowLeft, Bot, BookOpen, Image, CheckCircle, Save, ChevronDown, ChevronUp } from 'lucide-react'
import { DEV_USERS } from '../../data/mockData'

export default function V4_ReportDetail() {
  const { reportId } = useParams()
  const navigate = useNavigate()
  const { reports } = useApp()
  const report = reports.find(r => r.id === reportId)
  const [section, setSection] = useState('summary')

  if (!report) return <div className="p-6 text-gray-500">Reporte no encontrado.</div>

  const dev = DEV_USERS.find(u => u.id === report.assignedDevId)
  const completed = report.devStatus === 'completado'

  const SECTIONS = [
    { key: 'summary',   label: 'Resumen del reporte', icon: Bot },
    { key: 'evidences', label: 'Evidencias y recursos', icon: Image },
    { key: 'playbooks', label: 'Playbooks referenciados', icon: BookOpen },
    { key: 'response',  label: 'Respuesta de solución', icon: CheckCircle },
  ]

  return (
    <div className="flex h-full">
      {/* Main */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-5 border-b border-gray-200 bg-white flex items-center gap-3 sticky top-0 z-10">
          <button onClick={() => navigate('/desarrollo/reportes')} className="text-gray-400 hover:text-gray-700">
            <ArrowLeft size={18} />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-brand-700">{report.id}</span>
              <Badge type={report.devStatus === 'completado' ? 'completado' : report.devStatus === 'en_revision' ? 'en_revision' : 'pendiente'} />
              <Badge type={report.priority} size="xs" />
            </div>
            <p className="text-sm text-gray-500 mt-0.5">{report.serviceName} · {report.client}</p>
          </div>
          {dev && (
            <div className="flex items-center gap-2">
              <Avatar initials={dev.initials} color={dev.color} size="sm" />
              <p className="text-sm text-gray-600">{dev.name}</p>
            </div>
          )}
        </div>

        {/* Section tabs */}
        <div className="flex gap-1 px-6 py-3 bg-white border-b border-gray-100 overflow-x-auto">
          {SECTIONS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSection(key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                section === key ? 'bg-brand-700 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Summary */}
          {section === 'summary' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="card p-5">
                <h2 className="section-title mb-3">Resumen del reporte</h2>
                <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Bot size={15} className="text-brand-600" />
                    <span className="text-xs font-bold text-brand-700">Resumen generado por IA</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{report.aiSummary}</p>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{report.summary}</p>
              </div>

              <div className="card p-5">
                <h2 className="section-title mb-3">Datos del caso</h2>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ['Código', report.id],
                    ['Cliente', report.client],
                    ['Teléfono', report.phone],
                    ['Servicio', report.serviceName],
                    ['Origen', report.origin === 'chat' ? 'Chat en vivo' : 'Llamada'],
                    ['Prioridad', <Badge key="p" type={report.priority} />],
                    ['Creado', report.createdAt],
                    ['Actualizado', report.updatedAt],
                    ...(report.chatId ? [['Chat relacionado', report.chatId]] : []),
                  ].map(([k, v]) => (
                    <div key={k} className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-0.5">{k}</p>
                      {typeof v === 'string'
                        ? <p className="text-sm font-semibold text-gray-900">{v}</p>
                        : v
                      }
                    </div>
                  ))}
                </div>
              </div>

              {report.reason && (
                <div className="card p-5">
                  <h2 className="section-title mb-2">Intentos previos</h2>
                  <p className="text-sm text-gray-600">{report.reason}</p>
                  {report.observations && <p className="text-sm text-gray-500 mt-2 italic">{report.observations}</p>}
                </div>
              )}
            </div>
          )}

          {/* Evidences */}
          {section === 'evidences' && (
            <div className="space-y-4 animate-fadeIn">
              {report.evidences?.length === 0 ? (
                <div className="card p-10 text-center text-gray-400">
                  <Image size={36} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm">No hay evidencias adjuntas en este reporte.</p>
                </div>
              ) : (
                <div className="card p-5">
                  <h2 className="section-title mb-4">Evidencias ({report.evidences?.length})</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {report.evidences?.map(ev => (
                      <div key={ev.id} className="space-y-1">
                        {ev.type === 'image'
                          ? <ImgPlaceholder label={ev.name} className="h-32" />
                          : <FilePlaceholder label={ev.name} />
                        }
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-400">{ev.date} · {ev.size}</p>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{ev.origin}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Playbooks */}
          {section === 'playbooks' && (
            <div className="space-y-3 animate-fadeIn">
              {report.playbooksReferenced?.length === 0 ? (
                <div className="card p-10 text-center text-gray-400">
                  <BookOpen size={36} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm">No se referenciaron playbooks en este reporte.</p>
                </div>
              ) : (
                report.playbooksReferenced?.map((pb, i) => (
                  <div key={i} className="card p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">{pb.id} · {pb.name}</p>
                        {pb.result && <p className="text-xs text-gray-500 mt-0.5">Resultado: {pb.result}</p>}
                      </div>
                      <button
                        onClick={() => navigate(`/desarrollo/playbooks/${pb.id}`)}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        Abrir
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Response section */}
          {section === 'response' && (
            <div className="animate-fadeIn">
              {completed ? (
                <div className="space-y-4">
                  <div className="card p-5 border-emerald-200 bg-emerald-50">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle size={18} className="text-emerald-500" />
                      <h2 className="section-title text-emerald-700">Reporte resuelto</h2>
                    </div>
                    {report.diagnosis && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-500 mb-1">Diagnóstico</p>
                        <p className="text-sm text-gray-700">{report.diagnosis}</p>
                      </div>
                    )}
                    {report.solution && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-500 mb-1">Solución aplicada</p>
                        <p className="text-sm text-gray-700">{report.solution}</p>
                      </div>
                    )}
                    {report.clientResponse && (
                      <div className="mb-3 bg-white border border-emerald-200 rounded-xl p-3">
                        <p className="text-xs font-semibold text-emerald-700 mb-1">Respuesta al cliente</p>
                        <p className="text-sm text-gray-700">{report.clientResponse}</p>
                      </div>
                    )}
                    {report.recommendation && (
                      <div>
                        <p className="text-xs font-semibold text-gray-500 mb-1">Recomendación final</p>
                        <p className="text-sm text-gray-700">{report.recommendation}</p>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => navigate(`/desarrollo/reportes/${reportId}/completado`)}
                    className="btn-primary w-full"
                  >
                    Ver reporte completado
                  </button>
                </div>
              ) : (
                <div className="card p-5">
                  <h2 className="section-title mb-4">Completar solución</h2>
                  <p className="text-sm text-gray-500 mb-5">Registra el diagnóstico y solución antes de marcar el reporte como resuelto.</p>
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => navigate(`/desarrollo/reportes/${reportId}/resolver`)}
                      className="btn-primary flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={16} /> Resolver reporte
                    </button>
                    <button className="btn-secondary flex items-center justify-center gap-2">
                      <Save size={15} /> Guardar avance
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

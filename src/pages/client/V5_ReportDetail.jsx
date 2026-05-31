import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import { ArrowLeft, Clock, CheckCircle2, Loader2, Star, MessageSquare } from 'lucide-react'
import { useState } from 'react'

export default function V5_ReportDetail() {
  const { reportId } = useParams()
  const navigate = useNavigate()
  const { reports } = useApp()
  const report = reports.find(r => r.id === reportId)
  const [rating, setRating] = useState(0)
  const [ratingSent, setRatingSent] = useState(false)

  if (!report) return (
    <div className="min-h-screen flex items-center justify-center bg-brand-900">
      <p className="text-white">Reporte no encontrado.</p>
    </div>
  )

  const resolved = report.status === 'resuelto'

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
      <header className="px-6 py-4 flex items-center gap-3">
        <button onClick={() => navigate('/atencion')} className="text-brand-200 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <img src="/assets/logo.png" alt="BancoSol" className="w-7 h-7 object-contain" />
        <span className="text-white font-bold">BancoSol · Reportes</span>
      </header>

      <div className="max-w-xl mx-auto px-4 pb-10">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          {/* Status banner */}
          <div className={`px-6 py-5 ${resolved ? 'bg-emerald-50 border-b border-emerald-100' : 'bg-blue-50 border-b border-blue-100'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-sm font-bold text-gray-600">{report.id}</span>
              <Badge type={report.status} />
            </div>
            <h1 className="text-lg font-extrabold text-gray-900 mb-1">{report.serviceName}</h1>
            <div className="flex items-center gap-2 mt-2">
              {resolved
                ? <><CheckCircle2 size={16} className="text-emerald-500" /><p className="text-sm text-emerald-700 font-medium">Tu reporte fue resuelto.</p></>
                : <><Loader2 size={16} className="text-blue-500 animate-spin" /><p className="text-sm text-blue-700">Tu reporte está en revisión. La solución estará disponible cuando el caso sea finalizado.</p></>
              }
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Metadata */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Fecha de creación</p>
                <div className="flex items-center gap-1"><Clock size={13} className="text-gray-400" /><p className="text-sm font-semibold text-gray-900">{report.createdAt}</p></div>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Última actualización</p>
                <div className="flex items-center gap-1"><Clock size={13} className="text-gray-400" /><p className="text-sm font-semibold text-gray-900">{report.updatedAt}</p></div>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Prioridad</p>
                <Badge type={report.priority} />
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Origen</p>
                <Badge type={report.origin} />
              </div>
            </div>

            {/* Problem summary */}
            <div>
              <h2 className="font-semibold text-gray-900 text-sm mb-2">Resumen del problema</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{report.summary}</p>
            </div>

            {/* Solution (if resolved) */}
            {resolved && report.clientResponse && (
              <>
                <div className="border-t border-gray-100" />
                <div>
                  <h2 className="font-semibold text-gray-900 text-sm mb-3 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500" /> Solución entregada
                  </h2>
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 mb-3">
                    <p className="text-sm text-gray-700 leading-relaxed">{report.clientResponse}</p>
                  </div>
                  {report.recommendation && (
                    <div className="bg-accent/10 border border-accent/20 rounded-xl p-3">
                      <p className="text-xs font-semibold text-accent mb-1">Recomendación final</p>
                      <p className="text-sm text-gray-700">{report.recommendation}</p>
                    </div>
                  )}
                  {report.resolvedAt && (
                    <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
                      <Clock size={11} /> Resuelto el {report.resolvedAt}
                    </p>
                  )}
                </div>

                {/* Rating */}
                {!ratingSent && (
                  <div className="bg-brand-50 border border-brand-100 rounded-xl p-4">
                    <p className="text-sm font-semibold text-brand-800 mb-3">¿Cómo calificarías la solución?</p>
                    <div className="flex gap-1 mb-3">
                      {[1,2,3,4,5].map(n => (
                        <button key={n} onClick={() => setRating(n)} className="p-0.5 transition-transform hover:scale-110">
                          <Star size={26} fill={rating >= n ? '#FF9F32' : 'none'} className={rating >= n ? 'text-accent' : 'text-gray-300'} />
                        </button>
                      ))}
                    </div>
                    <button
                      disabled={!rating}
                      onClick={() => setRatingSent(true)}
                      className="btn-primary text-sm w-full disabled:opacity-50"
                    >
                      Enviar calificación
                    </button>
                  </div>
                )}
                {ratingSent && (
                  <div className="flex items-center gap-2 text-emerald-600 text-sm">
                    <CheckCircle2 size={16} /> ¡Gracias por calificar!
                  </div>
                )}
              </>
            )}

            {/* Actions */}
            <div className="pt-2 flex gap-3">
              <button onClick={() => navigate('/atencion')} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                <MessageSquare size={15} /> Volver a la atención
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

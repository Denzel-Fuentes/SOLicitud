import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { FileWarning, ArrowLeft } from 'lucide-react'

export default function V6_GenerateReport() {
  const { chatId } = useParams()
  const navigate = useNavigate()
  const { chats, generateReportFromChat } = useApp()
  const chat = chats.find(c => c.id === chatId)

  const [summary, setSummary]   = useState(chat?.aiSummary || '')
  const [priority, setPriority] = useState('media')
  const [reason, setReason]     = useState('')
  const [obs, setObs]           = useState('')
  const [errors, setErrors]     = useState({})

  if (!chat) return <div className="p-6">Chat no encontrado.</div>

  function handleSubmit(e) {
    e.preventDefault()
    const e2 = {}
    if (!summary.trim()) e2.summary = 'El resumen es obligatorio.'
    if (!reason.trim())  e2.reason  = 'El motivo es obligatorio.'
    setErrors(e2)
    if (Object.keys(e2).length) return

    generateReportFromChat(chatId, { summary, priority, reason, observations: obs })
    navigate('/callcenter/reportes')
  }

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate(`/callcenter/chats/${chatId}`)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5 transition-colors">
        <ArrowLeft size={16} /> Volver al chat
      </button>

      <div className="card overflow-hidden">
        <div className="bg-brand-700 px-6 py-5">
          <div className="flex items-center gap-3">
            <FileWarning size={22} className="text-white" />
            <div>
              <h1 className="text-lg font-bold text-white">Generar reporte</h1>
              <p className="text-brand-200 text-sm">{chat.id} · {chat.client} · {chat.serviceName}</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Precargado */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-5 space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Datos precargados del chat</p>
            {[
              ['Código del chat', chat.id],
              ['Cliente', chat.client],
              ['Teléfono', chat.phone],
              ['Servicio', chat.serviceName],
              ['Creado', chat.createdAt],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-gray-500">{k}</span>
                <span className="font-medium text-gray-800">{v}</span>
              </div>
            ))}
            {chat.playbooksUsed?.length > 0 && (
              <div>
                <span className="text-gray-500 text-sm">Playbooks usados</span>
                {chat.playbooksUsed.map(p => (
                  <span key={p.id} className="ml-2 text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded">{p.id}</span>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
              El cliente recibirá: <strong>"Tu caso fue registrado y está siendo atendido con máxima prioridad por el equipo del banco."</strong>
            </div>

            <div>
              <label className="label">Resumen final del problema *</label>
              <textarea
                rows={4}
                className={`input resize-none ${errors.summary ? 'border-red-400' : ''}`}
                value={summary}
                onChange={e => setSummary(e.target.value)}
                placeholder="Describe el problema principal que no pudo resolverse…"
              />
              {errors.summary && <p className="text-red-500 text-xs mt-1">{errors.summary}</p>}
            </div>

            <div>
              <label className="label">Nivel de prioridad</label>
              <select className="input" value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>

            <div>
              <label className="label">Motivo por el que no se resolvió *</label>
              <textarea
                rows={3}
                className={`input resize-none ${errors.reason ? 'border-red-400' : ''}`}
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="¿Por qué no pudo resolverse en vivo? ¿Qué se intentó?"
              />
              {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason}</p>}
            </div>

            <div>
              <label className="label">Observación adicional (opcional)</label>
              <textarea
                rows={2}
                className="input resize-none"
                value={obs}
                onChange={e => setObs(e.target.value)}
                placeholder="Notas adicionales para el equipo de Desarrollo…"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => navigate(`/callcenter/chats/${chatId}`)} className="btn-secondary flex-1">
                Cancelar
              </button>
              <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                <FileWarning size={15} /> Generar reporte
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

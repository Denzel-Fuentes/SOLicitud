import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { CheckCircle, ArrowLeft, BookOpen } from 'lucide-react'
import { PLAYBOOKS_INITIAL } from '../../data/mockData'

export default function V5_CloseChat() {
  const { chatId } = useParams()
  const navigate = useNavigate()
  const { chats, resolveChat } = useApp()
  const chat = chats.find(c => c.id === chatId)

  const [solution, setSolution] = useState('')
  const [playbook, setPlaybook] = useState('')
  const [comment, setComment]   = useState('')
  const [errors, setErrors]     = useState({})

  if (!chat) return <div className="p-6">Chat no encontrado.</div>

  function handleSubmit(e) {
    e.preventDefault()
    const e2 = {}
    if (!solution.trim()) e2.solution = 'Ingresa el resumen de la solución aplicada.'
    setErrors(e2)
    if (Object.keys(e2).length) return

    resolveChat(chatId, { solution, playbookUsed: playbook, comment })
    navigate('/callcenter/chats')
  }

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate(`/callcenter/chats/${chatId}`)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5 transition-colors">
        <ArrowLeft size={16} /> Volver al chat
      </button>

      <div className="card overflow-hidden">
        <div className="bg-emerald-600 px-6 py-5">
          <div className="flex items-center gap-3">
            <CheckCircle size={22} className="text-white" />
            <div>
              <h1 className="text-lg font-bold text-white">Marcar como resuelto</h1>
              <p className="text-emerald-100 text-sm">{chat.id} · {chat.client} · {chat.serviceName}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-sm text-emerald-800">
            Al marcar como resuelto, el cliente recibirá: <strong>"Tu problema fue resuelto correctamente. Gracias por comunicarte con BancoSol."</strong>
          </div>

          <div>
            <label className="label">Resumen de la solución aplicada *</label>
            <textarea
              rows={4}
              className={`input resize-none ${errors.solution ? 'border-red-400' : ''}`}
              placeholder="Describe brevemente cómo se resolvió el problema del cliente…"
              value={solution}
              onChange={e => setSolution(e.target.value)}
            />
            {errors.solution && <p className="text-red-500 text-xs mt-1">{errors.solution}</p>}
          </div>

          <div>
            <label className="label flex items-center gap-1.5"><BookOpen size={14} /> Playbook utilizado (opcional)</label>
            <select className="input" value={playbook} onChange={e => setPlaybook(e.target.value)}>
              <option value="">— Sin playbook —</option>
              {PLAYBOOKS_INITIAL.map(p => (
                <option key={p.id} value={p.id}>{p.id} · {p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Comentario interno (opcional)</label>
            <textarea
              rows={3}
              className="input resize-none"
              placeholder="Notas internas para el equipo…"
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(`/callcenter/chats/${chatId}`)} className="btn-secondary flex-1">
              Cancelar
            </button>
            <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2">
              <CheckCircle size={15} /> Confirmar resolución
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

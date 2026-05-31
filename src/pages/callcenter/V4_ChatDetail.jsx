import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import { ImgPlaceholder } from '../../components/ui/ImagePlaceholder'
import { Send, ArrowLeft, Bot, User, Headphones, BookOpen, CheckCircle, FileWarning, ChevronDown, ChevronUp } from 'lucide-react'
import { CC_USERS } from '../../data/mockData'

export default function V4_ChatDetail() {
  const { chatId } = useParams()
  const navigate = useNavigate()
  const { chats, currentUser, resolveChat, generateReportFromChat } = useApp()
  const chat = chats.find(c => c.id === chatId)

  const [input, setInput]       = useState('')
  const [messages, setMessages] = useState(chat?.messages || [])
  const [showResources, setShowResources] = useState(true)
  const [showActions, setShowActions]     = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  if (!chat) return <div className="p-6 text-gray-500">Chat no encontrado.</div>

  const isCompleted = chat.status === 'completado'
  const op = CC_USERS.find(u => u.id === chat.assignedTo)

  function sendMessage() {
    if (!input.trim()) return
    const now = new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })
    setMessages(prev => [...prev, { from: 'operator', text: input.trim(), time: now }])
    setInput('')
    setTimeout(() => {
      setMessages(prev => [...prev, { from: 'client', text: '¿Y eso resolvería el problema completamente?', time: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }) }])
    }, 1500)
  }

  return (
    <div className="flex h-full">
      {/* Left: Chat panel */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/callcenter/chats')} className="text-gray-400 hover:text-gray-700 transition-colors">
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-900">{chat.client}</span>
                <Badge type={chat.status} size="xs" />
              </div>
              <p className="text-xs text-gray-500">{chat.phone} · {chat.serviceName} · {chat.id}</p>
            </div>
          </div>
          {op && <div className="flex items-center gap-2">
            <Avatar initials={op.initials} color={op.color} size="sm" />
            <p className="text-sm text-gray-600">{op.name}</p>
          </div>}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-3" style={{minHeight: 0}}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.from === 'client' ? 'items-end' : 'items-start'}`}>
              <div className="flex items-end gap-1.5">
                {msg.from !== 'client' && (
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${msg.from === 'operator' ? 'bg-accent' : 'bg-brand-700'}`}>
                    {msg.from === 'operator' ? <Headphones size={13} className="text-white" /> : <Bot size={13} className="text-white" />}
                  </div>
                )}
                <div className={
                  msg.from === 'client' ? 'chat-bubble-user' :
                  msg.from === 'operator' ? 'chat-bubble-op' :
                  'chat-bubble-ai'
                }>
                  <span className="block text-[10px] font-semibold mb-0.5 opacity-60">
                    {msg.from === 'ai' ? 'SOLicitud' : msg.from === 'operator' ? (op?.name || 'Operador') : 'Cliente'}
                  </span>
                  {msg.text}
                </div>
                {msg.from === 'client' && (
                  <div className="w-7 h-7 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
                    <User size={13} className="text-gray-600" />
                  </div>
                )}
              </div>
              <span className="text-xs text-gray-400 mt-0.5 mx-9">{msg.time}</span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        {!isCompleted && (
          <div className="px-4 py-3 border-t border-gray-200 bg-white">
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 input text-sm py-2"
                placeholder="Escribe tu mensaje al cliente…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
              />
              <button onClick={sendMessage} className="bg-brand-700 text-white px-3 py-2 rounded-lg hover:bg-brand-800 transition-colors">
                <Send size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Action bar */}
        {!isCompleted && (
          <div className="px-4 py-3 border-t border-gray-200 bg-white flex gap-3">
            <button
              onClick={() => navigate(`/callcenter/chats/${chatId}/resolver`)}
              className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm"
            >
              <CheckCircle size={15} /> Marcar como resuelto
            </button>
            <button
              onClick={() => navigate(`/callcenter/chats/${chatId}/reporte`)}
              className="flex-1 btn-secondary flex items-center justify-center gap-2 text-sm"
            >
              <FileWarning size={15} /> Generar reporte
            </button>
          </div>
        )}

        {isCompleted && (
          <div className={`px-4 py-3 border-t flex items-center gap-2 ${chat.result === 'resuelto_callcenter' ? 'bg-emerald-50 border-emerald-100' : 'bg-blue-50 border-blue-100'}`}>
            <CheckCircle size={16} className={chat.result === 'resuelto_callcenter' ? 'text-emerald-500' : 'text-blue-500'} />
            <p className="text-sm font-medium">
              {chat.result === 'resuelto_callcenter' ? 'Chat resuelto por Call Center' : 'Reporte generado — caso escalado a Desarrollo'}
            </p>
            {chat.result === 'reporte_generado' && <button onClick={() => navigate('/callcenter/reportes')} className="ml-auto text-sm text-blue-600 hover:underline">Ver reportes</button>}
          </div>
        )}
      </div>

      {/* Right: Resources + AI summary */}
      <div className="w-80 border-l border-gray-200 bg-white flex flex-col overflow-y-auto flex-shrink-0">
        {/* AI Summary */}
        <div className="p-4 border-b border-gray-100">
          <button
            className="flex items-center justify-between w-full"
            onClick={() => setShowResources(v => !v)}
          >
            <div className="flex items-center gap-2">
              <Bot size={16} className="text-brand-600" />
              <span className="font-semibold text-sm text-gray-900">Recursos de SOLicitud</span>
            </div>
            {showResources ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
          </button>
        </div>

        {showResources && (
          <div className="p-4 space-y-4 border-b border-gray-100">
            <div className="bg-brand-50 border border-brand-100 rounded-xl p-3">
              <p className="text-xs font-semibold text-brand-700 mb-1.5">Resumen IA</p>
              <p className="text-xs text-gray-700 leading-relaxed">{chat.aiSummary}</p>
            </div>

            {chat.playbooksUsed?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                  <BookOpen size={13} /> Playbooks consultados
                </p>
                {chat.playbooksUsed.map((pb, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-2.5 mb-2">
                    <p className="text-xs font-semibold text-gray-800">{pb.id} · {pb.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Resultado: {pb.result}</p>
                  </div>
                ))}
              </div>
            )}

            {chat.playbooksUsed?.length === 0 && (
              <p className="text-xs text-gray-400 italic">La IA no consultó playbooks en este caso.</p>
            )}

            {/* Placeholder screenshot */}
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-2">Evidencias del cliente</p>
              <ImgPlaceholder label="captura_pantalla.png" className="h-24" />
            </div>
          </div>
        )}

        {/* Chat metadata */}
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-sm text-gray-900">Datos del caso</h3>
          {[
            ['Código', chat.id],
            ['Cliente', chat.client],
            ['Teléfono', chat.phone],
            ['Servicio', chat.serviceName],
            ['Creado', chat.createdAt],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between text-xs">
              <span className="text-gray-500">{k}</span>
              <span className="font-medium text-gray-800 text-right max-w-[140px]">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

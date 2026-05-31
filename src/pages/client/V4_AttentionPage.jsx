import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import { Send, Paperclip, MessageSquare, ClipboardList, Star, CheckCircle, ArrowLeft, Bot, User, Headphones, Clock } from 'lucide-react'

const INITIAL_MESSAGES = (serviceName) => [
  { from: 'ai', text: `Hola, soy SOLicitud. Estoy aquí para ayudarte a resolver el problema que tienes con ${serviceName}. Cuéntame qué está ocurriendo y te guiaré paso a paso.`, time: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }) },
]

export default function V4_AttentionPage() {
  const { clientSession, reports, setReports } = useApp()
  const navigate = useNavigate()

  if (!clientSession) {
    navigate('/')
    return null
  }

  const [activeTab, setActiveTab] = useState('chat') // 'chat' | 'reports'
  const [chatStatus, setChatStatus]   = useState('activo')  // 'activo' | 'esperando_op' | 'con_operador' | 'cerrado'
  const [chatOutcome, setChatOutcome] = useState(null) // 'resuelto_ia' | 'resuelto_cc' | 'reporte'
  const [messages, setMessages]       = useState(INITIAL_MESSAGES(clientSession.serviceName))
  const [input, setInput]             = useState('')
  const [rating, setRating]           = useState(0)
  const [comment, setComment]         = useState('')
  const [surveyDone, setSurveyDone]   = useState(false)
  const bottomRef = useRef(null)

  const myReports = reports.filter(r => r.phone === clientSession.phone || r.client === clientSession.name)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function sendMessage() {
    if (!input.trim()) return
    const now = new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })
    setMessages(prev => [...prev, { from: 'client', text: input.trim(), time: now }])
    setInput('')

    // Simulate AI typing response
    setTimeout(() => {
      setMessages(prev => [...prev, {
        from: 'ai',
        text: 'Entendido. Déjame revisar eso por ti. ¿Podrías indicarme desde cuándo estás experimentando este problema?',
        time: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
      }])
    }, 1200)
  }

  function simulateResolvedByAI() {
    const now = new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })
    setMessages(INITIAL_MESSAGES(clientSession.serviceName))
    setTimeout(() => {
      setMessages(prev => [...prev,
        { from: 'ai', text: 'He revisado tu caso detalladamente y he aplicado una corrección a tu cuenta.', time: now },
        { from: 'ai', text: 'El problema ha sido **resuelto satisfactoriamente**. Gracias por comunicarte, me alegra haber podido ayudarte con tu inconveniente.', time: now },
        { from: 'ai', text: 'Si la atención fue de tu agrado, te invito a calificar mi servicio con 5 estrellas en la parte inferior. ¡Que tengas un excelente día!', time: now },
      ])
      setChatStatus('cerrado')
      setChatOutcome('resuelto_ia')
      setSurveyDone(false)
      setRating(0)
      setComment('')
    }, 300)
  }

  function simulateEscalateToCC() {
    const now = new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })
    setMessages(INITIAL_MESSAGES(clientSession.serviceName))
    setTimeout(() => {
      setMessages(prev => [...prev,
        { from: 'ai', text: 'He recopilado la información, pero para resolver tu requerimiento transferiré nuestra conversación a un operador de Atención al Cliente.', time: now },
        { from: 'ai', text: 'Un especialista leerá el contexto de esta charla en instantes y continuará asistiéndote.', time: now },
      ])
      setChatStatus('esperando_op')

      setTimeout(() => {
        setMessages(prev => [...prev, {
          from: 'operator',
          text: `Hola ${clientSession.name}, soy María, operadora del Call Center. He leído tu requerimiento con SOLicitud y te ayudaré personalmente a solucionarlo.`,
          time: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
        }])
        setChatStatus('con_operador')
      }, 2000)
    }, 300)
  }

  function simulateReportGenerated() {
    const now = new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })
    setMessages(INITIAL_MESSAGES(clientSession.serviceName))
    
    setTimeout(() => {
      // Inyectar el reporte real al contexto
      const reportId = `RPT-${String(reports.length + 1).padStart(3, '0')}`;
      
      setReports(prev => [{
        id: reportId,
        client: clientSession.name,
        phone: clientSession.phone,
        service: clientSession.service,
        serviceName: clientSession.serviceName,
        status: 'en_revision',
        devStatus: 'pendiente',
        origin: 'chat',
        priority: 'alta',
        createdAt: new Date().toLocaleString('es-BO'),
        summary: 'Reporte generado desde simulación de IA por escalamiento técnico avanzado.',
      }, ...prev])

      setMessages(prev => [...prev,
        { from: 'ai', text: 'He escalado tu caso al Equipo del banco. Tu problema ha sido reportado de manera exitosa y será atendido con la máxima prioridad posible.', time: now },
        { from: 'ai', text: `Hemos generado tu código de seguimiento: **${reportId}**.`, time: now },
        { from: 'ai', text: 'Puedes consultar los avances de este reporte en la sección "Reportes".', time: now }
      ])
      setChatStatus('cerrado')
      setChatOutcome('reporte')
      // setActiveTab('reports') // Se omite para que el cliente pueda leer los mensajes primero
    }, 300)
  }

  const isInputDisabled = chatStatus === 'cerrado'

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
      <header className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="text-brand-200 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </button>
          <img src="/assets/logo.png" alt="BancoSol" className="w-7 h-7 object-contain" />
          <div>
            <span className="text-white font-bold text-base">BancoSol</span>
            <span className="text-brand-300 text-xs ml-2">· {clientSession.serviceName}</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-white text-sm font-medium">{clientSession.name}</p>
          <p className="text-brand-300 text-xs">{clientSession.phone}</p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 pb-10">
        {/* Tabs */}
        <div className="flex gap-1 mb-4 bg-brand-800/60 rounded-xl p-1">
          {[
            { key: 'chat',    label: 'Chat de atención', icon: MessageSquare },
            { key: 'reports', label: 'Reportes', icon: ClipboardList, badge: myReports.length },
          ].map(({ key, label, icon: Icon, badge }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-colors ${
                activeTab === key ? 'bg-white text-brand-800 shadow' : 'text-brand-200 hover:text-white'
              }`}
            >
              <Icon size={16} />
              {label}
              {badge > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab === key ? 'bg-brand-700 text-white' : 'bg-brand-600 text-white'}`}>
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Chat tab */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
            {/* Chat header */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-brand-700 rounded-full flex items-center justify-center">
                  <Bot size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Atención con SOLicitud</p>
                  <p className="text-xs text-gray-500">{clientSession.serviceName}</p>
                </div>
              </div>
              <Badge
                type={chatStatus === 'cerrado' ? 'cerrado' : chatStatus === 'con_operador' || chatStatus === 'esperando_op' ? 'en_atencion' : 'en_atencion'}
                label={chatStatus === 'cerrado' ? 'Cerrado' : chatStatus === 'esperando_op' ? 'Conectando operador…' : chatStatus === 'con_operador' ? 'En atención' : 'En atención'}
              />
            </div>

            {/* Messages */}
            <div className="h-80 overflow-y-auto p-4 flex flex-col gap-3 bg-gray-50">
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
                      {msg.text}
                    </div>
                    {msg.from === 'client' && (
                      <div className="w-7 h-7 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
                        <User size={13} className="text-gray-600" />
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 mt-1 mx-9">{msg.time}</span>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Survey (after resolution) */}
            {chatStatus === 'cerrado' && chatOutcome !== 'reporte' && !surveyDone && (
              <div className="px-5 py-4 bg-brand-50 border-t border-brand-100">
                <p className="text-sm font-semibold text-brand-800 mb-3">¿Cómo calificarías tu experiencia?</p>
                <div className="flex gap-2 mb-3">
                  {[1,2,3,4,5].map(n => (
                    <button
                      key={n}
                      onClick={() => setRating(n)}
                      className={`p-1 transition-transform hover:scale-110 ${rating >= n ? 'text-accent' : 'text-gray-300'}`}
                    >
                      <Star size={24} fill={rating >= n ? '#FF9F32' : 'none'} />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  className="input text-sm mb-3"
                  placeholder="Comentario adicional (opcional)"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                />
                <button
                  onClick={() => setSurveyDone(true)}
                  className="btn-primary w-full text-sm"
                  disabled={!rating}
                >
                  Enviar calificación
                </button>
              </div>
            )}

            {surveyDone && (
              <div className="px-5 py-4 bg-emerald-50 border-t border-emerald-100 flex items-center gap-2">
                <CheckCircle size={18} className="text-emerald-500" />
                <p className="text-sm text-emerald-700 font-medium">¡Gracias por tu calificación!</p>
              </div>
            )}

            {/* Input */}
            {!isInputDisabled && (
              <div className="px-4 py-3 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <button className="text-gray-400 hover:text-brand-600 transition-colors p-1.5">
                    <Paperclip size={18} />
                  </button>
                  <input
                    type="text"
                    className="flex-1 input text-sm py-2"
                    placeholder="Escribe tu mensaje…"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  />
                  <button onClick={sendMessage} className="bg-brand-700 text-white p-2 rounded-lg hover:bg-brand-800 transition-colors">
                    <Send size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Demo controls */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-2 font-medium">🎮 Controles de demo — simular desenlace:</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={simulateResolvedByAI} className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-200 transition-colors font-medium">
                  ✓ IA resuelve
                </button>
                <button onClick={simulateEscalateToCC} className="text-xs bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-200 transition-colors font-medium">
                  → Escala a Call Center
                </button>
                <button onClick={simulateReportGenerated} className="text-xs bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg hover:bg-purple-200 transition-colors font-medium">
                  🏦 Escala a Equipo del banco
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reports tab */}
        {activeTab === 'reports' && (
          <div className="animate-fadeIn space-y-4">
            <div className="bg-white rounded-2xl shadow-xl p-5">
              <h2 className="font-bold text-gray-900 mb-1 text-base">Reportes</h2>
              <p className="text-gray-500 text-sm mb-5">Seguimiento de tus casos registrados.</p>

              {myReports.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <ClipboardList size={40} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm">No tienes reportes activos por el momento.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myReports.map(r => (
                    <button
                      key={r.id}
                      onClick={() => navigate(`/atencion/reporte/${r.id}`)}
                      className="w-full text-left bg-gray-50 hover:bg-brand-50 border border-gray-200 hover:border-brand-200 rounded-xl p-4 transition-all"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-mono text-xs font-bold text-brand-700">{r.id}</span>
                        <Badge type={r.status} />
                      </div>
                      <p className="text-sm font-medium text-gray-900 mb-1">{r.serviceName}</p>
                      <p className="text-xs text-gray-500 line-clamp-2">{r.summary}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock size={12} /> {r.createdAt}
                        </div>
                        <Badge type="media" label={`Prioridad ${r.priority}`} size="xs" />
                      </div>
                      {r.status === 'en_revision' && (
                        <p className="text-xs text-blue-600 mt-2">Tu reporte está en revisión. Te mostraremos la solución cuando esté disponible.</p>
                      )}
                      {r.status === 'resuelto' && (
                        <p className="text-xs text-emerald-600 mt-2 font-medium">Tu reporte fue resuelto. Ingresa para ver la solución.</p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

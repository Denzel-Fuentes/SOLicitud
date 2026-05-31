import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import { Clock, MessageSquare, User, Phone, ChevronRight } from 'lucide-react'
import { CC_USERS } from '../../data/mockData'

const COL_CONFIG = {
  pendiente:   { label: 'Pendientes',   color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200', dot: 'bg-yellow-400' },
  en_revision: { label: 'En revisión',  color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200',     dot: 'bg-blue-400' },
  completado:  { label: 'Completados',  color: 'text-emerald-700',bg: 'bg-emerald-50 border-emerald-200',dot: 'bg-emerald-400' },
}

function ChatCard({ chat, onTake, onOpen, currentUserId }) {
  const cfg = COL_CONFIG[chat.status]
  const isOwn = chat.assignedTo === currentUserId
  const op = CC_USERS.find(u => u.id === chat.assignedTo)

  return (
    <div className="kanban-card animate-fadeIn" onClick={() => onOpen(chat)}>
      <div className="flex items-start justify-between mb-2.5">
        <span className="font-mono text-xs font-bold text-brand-700">{chat.id}</span>
        <Badge type={chat.status} size="xs" />
      </div>

      <p className="text-sm font-semibold text-gray-900 mb-0.5 flex items-center gap-1.5">
        <User size={13} className="text-gray-400" /> {chat.client}
      </p>
      <p className="text-xs text-gray-500 flex items-center gap-1 mb-3">
        <Phone size={11} /> {chat.phone} · {chat.serviceName}
      </p>

      <p className="text-xs text-gray-600 line-clamp-2 mb-3 bg-gray-50 rounded-lg p-2">{chat.summary}</p>

      <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
        <span className="flex items-center gap-1"><Clock size={11} /> {chat.createdAt}</span>
        {chat.status === 'pendiente' && <span className="text-yellow-600 font-medium">⏱ {chat.waitTime}</span>}
        {chat.status === 'en_revision' && op && (
          <span className="flex items-center gap-1 text-blue-600">
            <Avatar initials={op.initials} color={op.color} size="xs" />
            {op.name.split(' ')[0]}
          </span>
        )}
        {chat.result && <Badge type={chat.result} size="xs" />}
      </div>

      {chat.status === 'pendiente' && (
        <button
          onClick={e => { e.stopPropagation(); onTake(chat.id) }}
          className="btn-primary w-full text-xs py-2"
        >
          Tomar chat
        </button>
      )}
      {chat.status === 'en_revision' && (
        <button className="btn-secondary w-full text-xs py-2 flex items-center justify-center gap-1">
          {isOwn ? 'Continuar atención' : 'Ver chat'} <ChevronRight size={13} />
        </button>
      )}
      {chat.status === 'completado' && (
        <button className="btn-ghost w-full text-xs py-1.5 flex items-center justify-center gap-1">
          Ver detalle <ChevronRight size={13} />
        </button>
      )}
    </div>
  )
}

export default function V3_LiveChats() {
  const { chats, takeChat, currentUser } = useApp()
  const navigate = useNavigate()

  function handleTake(chatId) {
    takeChat(chatId, currentUser.id)
    navigate(`/callcenter/chats/${chatId}`)
  }

  function handleOpen(chat) {
    navigate(`/callcenter/chats/${chat.id}`)
  }

  const cols = ['pendiente', 'en_revision', 'completado']

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">Chats en vivo</h1>
          <p className="text-gray-500 text-sm">Gestiona los chats escalados por SOLicitud.</p>
        </div>
        <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-2">
          <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
          <span className="text-sm text-yellow-700 font-medium">
            {chats.filter(c => c.status === 'pendiente').length} pendientes
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {cols.map(status => {
          const cfg = COL_CONFIG[status]
          const col = chats.filter(c => c.status === status)
          return (
            <div key={status}>
              <div className={`flex items-center gap-2 mb-3 px-3 py-2 rounded-lg border ${cfg.bg}`}>
                <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                <span className={`font-semibold text-sm ${cfg.color}`}>{cfg.label}</span>
                <span className={`ml-auto text-xs font-bold ${cfg.color} bg-white rounded-full px-2 py-0.5 border ${cfg.bg}`}>
                  {col.length}
                </span>
              </div>
              <div className="kanban-col">
                {col.length === 0 && (
                  <div className="text-center py-10 text-gray-400 text-sm">
                    <MessageSquare size={28} className="mx-auto mb-2 opacity-40" />
                    Sin chats
                  </div>
                )}
                {col.map(chat => (
                  <ChatCard
                    key={chat.id}
                    chat={chat}
                    onTake={handleTake}
                    onOpen={handleOpen}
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

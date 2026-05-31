import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Avatar from '../ui/Avatar'
import { MessageSquare, ClipboardList, BookOpen, BarChart2, LogOut, ChevronRight } from 'lucide-react'

const CC_NAV = [
  { to: '/callcenter/chats',    label: 'Chats en vivo', icon: MessageSquare },
  { to: '/callcenter/reportes', label: 'Reportes',      icon: ClipboardList },
  { to: '/callcenter/playbooks',label: 'Playbooks',     icon: BookOpen },
]
const DEV_NAV = [
  { to: '/desarrollo/reportes', label: 'Reportes',          icon: ClipboardList },
  { to: '/desarrollo/historial',label: 'Historial',         icon: BarChart2 },
  { to: '/desarrollo/playbooks',label: 'Playbooks',         icon: BookOpen },
]

export default function InternalLayout({ children, role }) {
  const { currentUser, logout } = useApp()
  const navigate = useNavigate()
  const nav = role === 'callcenter' ? CC_NAV : DEV_NAV

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className="w-60 bg-brand-900 flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-brand-800">
          <div className="flex items-center gap-3">
            <img src="/assets/logo.png" alt="BancoSol" className="w-8 h-8 object-contain" />
            <div>
              <p className="text-white font-bold text-sm leading-none">SOLicitud</p>
              <p className="text-brand-300 text-xs mt-0.5">
                {role === 'callcenter' ? 'Call Center' : 'Desarrollo'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-700 text-white'
                    : 'text-brand-200 hover:bg-brand-800 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        {currentUser && (
          <div className="px-4 py-4 border-t border-brand-800">
            <div className="flex items-center gap-3 mb-3">
              <Avatar initials={currentUser.initials} color={currentUser.color} size="sm" />
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate">{currentUser.name}</p>
                <p className="text-brand-400 text-xs truncate">{currentUser.email}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="flex items-center gap-2 text-brand-300 hover:text-white text-sm transition-colors w-full">
              <LogOut size={15} />
              Cerrar sesión
            </button>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

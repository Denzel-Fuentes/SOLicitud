import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react'

export default function Login() {
  const { login } = useApp()
  const navigate = useNavigate()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [error, setError]       = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const user = login(email, password)
    if (!user) { setError('Credenciales incorrectas. Verifica tu usuario y contraseña.'); return }
    if (user.role === 'callcenter') navigate('/callcenter/chats')
    else navigate('/desarrollo/reportes')
  }

  // Quick access helpers for demo
  const DEMO_ACCOUNTS = [
    { label: 'Call Center · María González', email: 'mg@bancosol.bo' },
    { label: 'Call Center · Juan Quispe',    email: 'jq@bancosol.bo' },
    { label: 'Desarrollo · Carlos Mamani',   email: 'cm@bancosol.bo' },
    { label: 'Desarrollo · Ana Pinto',       email: 'ap@bancosol.bo' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-brand-700 px-8 py-7 text-center">
            <img src="/assets/logo.png" alt="BancoSol" className="w-14 h-14 object-contain mx-auto mb-3" />
            <h1 className="text-2xl font-extrabold text-white">SOLicitud</h1>
            <p className="text-brand-200 text-sm mt-1">Panel interno · BancoSol</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                <AlertCircle size={16} className="flex-shrink-0" /> {error}
              </div>
            )}

            <div>
              <label className="label">Correo institucional</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  className="input pl-10"
                  placeholder="usuario@bancosol.bo"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Contraseña</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="input pl-10 pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3 text-base mt-2">
              Iniciar sesión
            </button>

            <a href="#" className="block text-center text-sm text-brand-600 hover:text-brand-800 hover:underline">
              ¿Olvidaste tu contraseña?
            </a>
          </form>
        </div>

        {/* Demo quick access */}
        <div className="mt-5 bg-white/10 backdrop-blur-sm rounded-2xl p-5">
          <p className="text-brand-200 text-xs font-semibold mb-3 uppercase tracking-wide">Acceso rápido (demo)</p>
          <div className="grid grid-cols-1 gap-2">
            {DEMO_ACCOUNTS.map(acc => (
              <button
                key={acc.email}
                onClick={() => { setEmail(acc.email); setPassword('demo123') }}
                className="text-left bg-white/10 hover:bg-white/20 text-white text-sm px-4 py-2.5 rounded-xl transition-colors"
              >
                {acc.label}
                <span className="text-brand-300 text-xs block">{acc.email}</span>
              </button>
            ))}
          </div>
          <p className="text-brand-400 text-xs mt-3">Contraseña: cualquier valor (demo)</p>
        </div>

        <div className="mt-4 text-center">
          <a href="/" className="text-brand-200 hover:text-white text-sm transition-colors">
            ← Ir a la página de incidentes
          </a>
        </div>
      </div>
    </div>
  )
}

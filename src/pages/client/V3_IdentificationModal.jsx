import { useState } from 'react'
import { X, User, Phone } from 'lucide-react'

function validateBolivianPhone(phone) {
  return /^[67]\d{7}$/.test(phone.replace(/\s/g, ''))
}

export default function V3_IdentificationModal({ serviceName, onConfirm, onCancel }) {
  const [name, setName]   = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState({})

  function validate() {
    const e = {}
    if (!name.trim())              e.name  = 'El nombre es obligatorio.'
    if (!phone.trim())             e.phone = 'El número de teléfono es obligatorio.'
    else if (!validateBolivianPhone(phone)) e.phone = 'Ingresa un número boliviano válido (8 dígitos, comienza con 6 o 7).'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (validate()) onConfirm({ name: name.trim(), phone: phone.trim() })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-brand-700 px-6 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-white font-bold text-lg">Identifícate para continuar</h2>
            <p className="text-brand-200 text-sm mt-0.5">Reporte de incidente · {serviceName}</p>
          </div>
          <button onClick={onCancel} className="text-brand-200 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <p className="text-gray-600 text-sm leading-relaxed">
            Para atenderte correctamente, necesitamos verificar tu identidad. Ingresa tus datos para iniciar la atención.
          </p>

          <div>
            <label className="label">
              <span className="flex items-center gap-1.5"><User size={14} /> Nombre completo</span>
            </label>
            <input
              type="text"
              className={`input ${errors.name ? 'border-red-400 focus:ring-red-400' : ''}`}
              placeholder="Ej. Roberto Vásquez"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="label">
              <span className="flex items-center gap-1.5"><Phone size={14} /> Número de teléfono</span>
            </label>
            <input
              type="tel"
              className={`input ${errors.phone ? 'border-red-400 focus:ring-red-400' : ''}`}
              placeholder="Ej. 72341589"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              maxLength={8}
            />
            {errors.phone
              ? <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
              : <p className="text-gray-400 text-xs mt-1">8 dígitos, comenzando con 6 o 7.</p>
            }
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" className="btn-primary flex-1">Continuar</button>
          </div>
        </form>
      </div>
    </div>
  )
}

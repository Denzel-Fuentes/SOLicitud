import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Phone, ArrowLeft, CheckCircle, FileWarning } from 'lucide-react'
import { PLAYBOOKS_INITIAL } from '../../data/mockData'

export default function V8_ManualReport() {
  const navigate = useNavigate()
  const { addManualReport } = useApp()

  const [form, setForm] = useState({
    client: '', phone: '', service: 'appsol', serviceName: 'Appsol',
    summary: '', playbook: '', priority: 'media',
    result: '', solution: '', observations: '', reason: '',
  })
  const [errors, setErrors] = useState({})

  const SERVICE_NAMES = { appsol: 'Appsol', altoque: 'Al toque', solnet: 'Solnet Empresas', institucional: 'Página Institucional' }

  function set(k, v) {
    setForm(f => {
      const next = { ...f, [k]: v }
      if (k === 'service') next.serviceName = SERVICE_NAMES[v]
      return next
    })
  }

  function validate() {
    const e = {}
    if (!form.client.trim())  e.client  = 'Nombre del cliente requerido.'
    if (!form.phone.trim())   e.phone   = 'Teléfono requerido.'
    if (!form.summary.trim()) e.summary = 'Descripción del problema requerida.'
    if (!form.result)         e.result  = 'Elige el resultado de la atención.'
    if (form.result === 'resuelto' && !form.solution.trim()) e.solution = 'Ingresa la solución aplicada.'
    if (form.result === 'reporte' && !form.reason.trim())    e.reason   = 'Ingresa el motivo de no resolución.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    const report = addManualReport({
      client: form.client, phone: form.phone,
      service: form.service, serviceName: form.serviceName,
      summary: form.summary, priority: form.priority,
      observations: form.observations, reason: form.reason,
      solution: form.result === 'resuelto' ? form.solution : null,
      playbookUsed: form.playbook,
      result: form.result,
    })
    navigate('/callcenter/reportes')
  }

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate('/callcenter/reportes')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5 transition-colors">
        <ArrowLeft size={16} /> Volver a Reportes
      </button>

      <div className="card overflow-hidden">
        <div className="bg-brand-700 px-6 py-5 flex items-center gap-3">
          <Phone size={22} className="text-white" />
          <div>
            <h1 className="text-lg font-bold text-white">Registrar reporte manual</h1>
            <p className="text-brand-200 text-sm">Caso recibido por llamada telefónica</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Nombre del cliente *</label>
              <input className={`input ${errors.client ? 'border-red-400' : ''}`} value={form.client} onChange={e => set('client', e.target.value)} placeholder="Nombre completo" />
              {errors.client && <p className="text-red-500 text-xs mt-1">{errors.client}</p>}
            </div>
            <div>
              <label className="label">Teléfono *</label>
              <input className={`input ${errors.phone ? 'border-red-400' : ''}`} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="Ej. 72341589" />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Servicio afectado</label>
              <select className="input" value={form.service} onChange={e => set('service', e.target.value)}>
                {Object.entries(SERVICE_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Prioridad</label>
              <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Descripción del problema *</label>
            <textarea rows={4} className={`input resize-none ${errors.summary ? 'border-red-400' : ''}`} value={form.summary} onChange={e => set('summary', e.target.value)} placeholder="¿Qué problema reportó el cliente durante la llamada?" />
            {errors.summary && <p className="text-red-500 text-xs mt-1">{errors.summary}</p>}
          </div>

          <div>
            <label className="label">Playbook consultado (opcional)</label>
            <select className="input" value={form.playbook} onChange={e => set('playbook', e.target.value)}>
              <option value="">— Sin playbook —</option>
              {PLAYBOOKS_INITIAL.map(p => <option key={p.id} value={p.id}>{p.id} · {p.name}</option>)}
            </select>
          </div>

          {/* Result selection */}
          <div>
            <label className="label">Resultado de la atención *</label>
            {errors.result && <p className="text-red-500 text-xs mb-2">{errors.result}</p>}
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: 'resuelto', label: 'Resuelto por Call Center', icon: CheckCircle, cls: 'border-emerald-300 bg-emerald-50 text-emerald-800', active: 'border-emerald-500 bg-emerald-100' },
                { val: 'reporte',  label: 'No resuelto → Generar reporte', icon: FileWarning, cls: 'border-brand-200 bg-brand-50 text-brand-800', active: 'border-brand-500 bg-brand-100' },
              ].map(({ val, label, icon: Icon, cls, active }) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => set('result', val)}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left ${form.result === val ? active : 'border-gray-200 bg-white hover:border-gray-300'}`}
                >
                  <Icon size={18} className="flex-shrink-0 mt-0.5" />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {form.result === 'resuelto' && (
            <div className="animate-fadeIn">
              <label className="label">Solución aplicada *</label>
              <textarea rows={3} className={`input resize-none ${errors.solution ? 'border-red-400' : ''}`} value={form.solution} onChange={e => set('solution', e.target.value)} placeholder="Describe cómo se resolvió el problema…" />
              {errors.solution && <p className="text-red-500 text-xs mt-1">{errors.solution}</p>}
            </div>
          )}

          {form.result === 'reporte' && (
            <div className="animate-fadeIn">
              <label className="label">Motivo de no resolución *</label>
              <textarea rows={3} className={`input resize-none ${errors.reason ? 'border-red-400' : ''}`} value={form.reason} onChange={e => set('reason', e.target.value)} placeholder="¿Por qué no pudo resolverse en la llamada?" />
              {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason}</p>}
            </div>
          )}

          <div>
            <label className="label">Observaciones adicionales (opcional)</label>
            <textarea rows={2} className="input resize-none" value={form.observations} onChange={e => set('observations', e.target.value)} placeholder="Notas adicionales…" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate('/callcenter/reportes')} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" className="btn-primary flex-1">Registrar caso</button>
          </div>
        </form>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { ArrowLeft, Plus, X, Save, BookOpen } from 'lucide-react'

const SERVICE_NAMES = { appsol: 'Appsol', altoque: 'Al toque', solnet: 'Solnet Empresas', institucional: 'Página Institucional' }

export default function V10_CreatePlaybook() {
  const navigate = useNavigate()
  const { createPlaybook } = useApp()
  const [steps, setSteps]     = useState([''])
  const [action, setAction]   = useState('draft') // 'draft' | 'publish'
  const [errors, setErrors]   = useState({})
  const [form, setForm] = useState({
    service: 'appsol', name: '', description: '', cause: '',
    suggestedMessage: '', appliesTo: '', doesNotApply: '',
    priority: 'media', status: 'borrador',
  })

  function set(k, v) {
    setForm(f => {
      const next = { ...f, [k]: v }
      if (k === 'service') next.serviceName = SERVICE_NAMES[v]
      return next
    })
  }

  function addStep()             { setSteps(s => [...s, '']) }
  function removeStep(i)         { setSteps(s => s.filter((_, idx) => idx !== i)) }
  function updateStep(i, v)      { setSteps(s => s.map((x, idx) => idx === i ? v : x)) }

  function validate() {
    const e = {}
    if (!form.name.trim())        e.name = 'El nombre es obligatorio.'
    if (!form.description.trim()) e.description = 'La descripción es obligatoria.'
    if (!form.cause.trim())       e.cause = 'La causa probable es obligatoria.'
    if (steps.every(s => !s.trim())) e.steps = 'Agrega al menos un paso de solución.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    const pb = createPlaybook({
      ...form,
      serviceName: SERVICE_NAMES[form.service],
      steps: steps.filter(s => s.trim()),
      status: action === 'publish' ? 'publicado' : 'borrador',
    })
    navigate(`/desarrollo/playbooks/${pb.id}`)
  }

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate('/desarrollo/playbooks')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5">
        <ArrowLeft size={16} /> Volver a Playbooks
      </button>

      <div className="card overflow-hidden">
        <div className="bg-brand-700 px-6 py-5 flex items-center gap-3">
          <BookOpen size={22} className="text-white" />
          <div>
            <h1 className="text-lg font-bold text-white">Crear nuevo Playbook</h1>
            <p className="text-brand-200 text-sm">Documenta un nuevo caso de solución</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Servicio</label>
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
            <label className="label">Nombre del problema *</label>
            <input className={`input ${errors.name ? 'border-red-400' : ''}`} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ej. Error al exportar estado de cuenta" />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="label">Descripción *</label>
            <textarea rows={3} className={`input resize-none ${errors.description ? 'border-red-400' : ''}`} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe brevemente el problema y cuándo aparece…" />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
          </div>

          <div>
            <label className="label">Causa probable *</label>
            <textarea rows={2} className={`input resize-none ${errors.cause ? 'border-red-400' : ''}`} value={form.cause} onChange={e => set('cause', e.target.value)} placeholder="¿Qué origina generalmente este problema?" />
            {errors.cause && <p className="text-red-500 text-xs mt-1">{errors.cause}</p>}
          </div>

          <div>
            <label className="label flex items-center justify-between">
              Pasos de solución *
              <button type="button" onClick={addStep} className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-800">
                <Plus size={13} /> Agregar paso
              </button>
            </label>
            {errors.steps && <p className="text-red-500 text-xs mb-2">{errors.steps}</p>}
            <div className="space-y-2">
              {steps.map((step, i) => (
                <div key={i} className="flex gap-2">
                  <span className="w-6 h-9 flex items-center justify-center text-xs font-bold text-gray-400 flex-shrink-0">{i+1}.</span>
                  <input
                    className="input flex-1"
                    value={step}
                    onChange={e => updateStep(i, e.target.value)}
                    placeholder={`Paso ${i+1}…`}
                  />
                  {steps.length > 1 && (
                    <button type="button" onClick={() => removeStep(i)} className="text-red-400 hover:text-red-600 transition-colors p-2">
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Mensaje sugerido al cliente</label>
            <textarea rows={3} className="input resize-none" value={form.suggestedMessage} onChange={e => set('suggestedMessage', e.target.value)} placeholder="Texto que el agente puede usar al atender al cliente…" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">¿Cuándo aplica?</label>
              <textarea rows={2} className="input resize-none text-sm" value={form.appliesTo} onChange={e => set('appliesTo', e.target.value)} placeholder="Casos donde este playbook es aplicable…" />
            </div>
            <div>
              <label className="label">¿Cuándo NO aplica?</label>
              <textarea rows={2} className="input resize-none text-sm" value={form.doesNotApply} onChange={e => set('doesNotApply', e.target.value)} placeholder="Casos donde NO debe usarse…" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate('/desarrollo/playbooks')} className="btn-ghost px-5 border border-gray-200">Cancelar</button>
            <button type="submit" onClick={() => setAction('draft')} className="btn-secondary flex items-center gap-2 flex-1 justify-center">
              <Save size={15} /> Guardar como borrador
            </button>
            <button type="submit" onClick={() => setAction('publish')} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              <BookOpen size={15} /> Publicar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

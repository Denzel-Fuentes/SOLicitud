import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { ArrowLeft, Plus, X, Save, Upload } from 'lucide-react'

export default function V11_EditPlaybook() {
  const { playbookId } = useParams()
  const navigate = useNavigate()
  const { playbooks, updatePlaybook } = useApp()
  const original = playbooks.find(p => p.id === playbookId)

  const [form, setForm] = useState(original ? {
    name: original.name, description: original.description,
    cause: original.cause, suggestedMessage: original.suggestedMessage,
    appliesTo: original.appliesTo, doesNotApply: original.doesNotApply,
    priority: original.priority, status: original.status,
  } : {})
  const [steps, setSteps] = useState(original?.steps || [''])
  const [errors, setErrors] = useState({})

  if (!original) return <div className="p-6 text-gray-500">Playbook no encontrado.</div>

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }
  function addStep()        { setSteps(s => [...s, '']) }
  function removeStep(i)    { setSteps(s => s.filter((_, idx) => idx !== i)) }
  function updateStep(i, v) { setSteps(s => s.map((x, idx) => idx === i ? v : x)) }

  function validate() {
    const e = {}
    if (!form.name?.trim())        e.name = 'Requerido.'
    if (!form.description?.trim()) e.description = 'Requerido.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e, publish) {
    e.preventDefault()
    if (!validate()) return
    updatePlaybook(playbookId, {
      ...form,
      steps: steps.filter(s => s.trim()),
      status: publish ? 'publicado' : form.status,
    })
    navigate(`/desarrollo/playbooks/${playbookId}`)
  }

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate(`/desarrollo/playbooks/${playbookId}`)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5">
        <ArrowLeft size={16} /> Volver al playbook
      </button>

      <div className="card overflow-hidden">
        <div className="bg-brand-700 px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-lg font-bold text-white">Editar Playbook</h1>
              <p className="text-brand-200 text-sm">{original.code} · v{original.version} → guardará nueva versión</p>
            </div>
          </div>
        </div>

        {/* Non-editable info */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex items-center gap-4 text-xs text-gray-500">
          <span>Código: <strong className="text-gray-700">{original.code}</strong></span>
          <span>Creado: <strong className="text-gray-700">{original.createdAt}</strong></span>
          <span>Creado por: <strong className="text-gray-700">{original.createdBy}</strong></span>
          <span>Versión actual: <strong className="text-gray-700">v{original.version}</strong></span>
        </div>

        <form className="p-6 space-y-5">
          <div>
            <label className="label">Nombre del problema *</label>
            <input className={`input ${errors.name ? 'border-red-400' : ''}`} value={form.name} onChange={e => set('name', e.target.value)} />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="label">Descripción *</label>
            <textarea rows={3} className={`input resize-none ${errors.description ? 'border-red-400' : ''}`} value={form.description} onChange={e => set('description', e.target.value)} />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
          </div>

          <div>
            <label className="label">Causa probable</label>
            <textarea rows={2} className="input resize-none" value={form.cause} onChange={e => set('cause', e.target.value)} />
          </div>

          <div>
            <label className="label flex items-center justify-between">
              Pasos de solución
              <button type="button" onClick={addStep} className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-800">
                <Plus size={13} /> Agregar paso
              </button>
            </label>
            <div className="space-y-2">
              {steps.map((step, i) => (
                <div key={i} className="flex gap-2">
                  <span className="w-6 h-9 flex items-center justify-center text-xs font-bold text-gray-400">{i+1}.</span>
                  <input className="input flex-1" value={step} onChange={e => updateStep(i, e.target.value)} />
                  {steps.length > 1 && (
                    <button type="button" onClick={() => removeStep(i)} className="text-red-400 hover:text-red-600 p-2">
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Mensaje sugerido al cliente</label>
            <textarea rows={3} className="input resize-none" value={form.suggestedMessage} onChange={e => set('suggestedMessage', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">¿Cuándo aplica?</label>
              <textarea rows={2} className="input resize-none text-sm" value={form.appliesTo} onChange={e => set('appliesTo', e.target.value)} />
            </div>
            <div>
              <label className="label">¿Cuándo NO aplica?</label>
              <textarea rows={2} className="input resize-none text-sm" value={form.doesNotApply} onChange={e => set('doesNotApply', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Prioridad</label>
              <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
            <div>
              <label className="label">Estado</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="publicado">Publicado</option>
                <option value="borrador">Borrador</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(`/desarrollo/playbooks/${playbookId}`)} className="btn-ghost px-5 border border-gray-200">Cancelar</button>
            <button type="button" onClick={e => handleSubmit(e, false)} className="btn-secondary flex items-center gap-2 flex-1 justify-center">
              <Save size={15} /> Guardar cambios
            </button>
            <button type="button" onClick={e => handleSubmit(e, true)} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              <Upload size={15} /> Publicar nueva versión
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

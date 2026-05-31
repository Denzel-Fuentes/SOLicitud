import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { CheckCircle, ArrowLeft, BookOpen, AlertCircle } from 'lucide-react'
import { PLAYBOOKS_INITIAL } from '../../data/mockData'

export default function V5_ResolveReport() {
  const { reportId } = useParams()
  const navigate = useNavigate()
  const { reports, resolveReport } = useApp()
  const report = reports.find(r => r.id === reportId)

  const [form, setForm] = useState({
    diagnosis: '', solution: '', clientResponse: '', recommendation: '',
    playbookRelated: '', playbookAction: 'none', technicalObs: '',
  })
  const [errors, setErrors] = useState({})

  if (!report) return <div className="p-6">Reporte no encontrado.</div>

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function validate() {
    const e = {}
    if (!form.diagnosis.trim())       e.diagnosis = 'El diagnóstico es obligatorio.'
    if (!form.solution.trim())        e.solution = 'La solución aplicada es obligatoria.'
    if (!form.clientResponse.trim())  e.clientResponse = 'La respuesta visible al cliente es obligatoria.'
    if (!form.playbookRelated && form.playbookAction === 'none') {
      // Must either provide a playbook or say what to do
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    resolveReport(reportId, {
      diagnosis: form.diagnosis,
      solution: form.solution,
      clientResponse: form.clientResponse,
      recommendation: form.recommendation,
      playbookRelated: form.playbookRelated,
      playbookAction: form.playbookAction,
    })
    navigate(`/desarrollo/reportes/${reportId}/completado`)
  }

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate(`/desarrollo/reportes/${reportId}`)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5 transition-colors">
        <ArrowLeft size={16} /> Volver al reporte
      </button>

      <div className="card overflow-hidden">
        <div className="bg-brand-700 px-6 py-5">
          <div className="flex items-center gap-3">
            <CheckCircle size={22} className="text-white" />
            <div>
              <h1 className="text-lg font-bold text-white">Resolver reporte</h1>
              <p className="text-brand-200 text-sm">{report.id} · {report.serviceName} · {report.client}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
            La respuesta al cliente será visible en su panel de reportes una vez que confirmes la resolución.
          </div>

          <div>
            <label className="label">Diagnóstico *</label>
            <textarea
              rows={3}
              className={`input resize-none ${errors.diagnosis ? 'border-red-400' : ''}`}
              value={form.diagnosis}
              onChange={e => set('diagnosis', e.target.value)}
              placeholder="¿Cuál fue la causa raíz del problema?"
            />
            {errors.diagnosis && <p className="text-red-500 text-xs mt-1">{errors.diagnosis}</p>}
          </div>

          <div>
            <label className="label">Solución aplicada *</label>
            <textarea
              rows={3}
              className={`input resize-none ${errors.solution ? 'border-red-400' : ''}`}
              value={form.solution}
              onChange={e => set('solution', e.target.value)}
              placeholder="¿Cómo se resolvió el problema técnicamente?"
            />
            {errors.solution && <p className="text-red-500 text-xs mt-1">{errors.solution}</p>}
          </div>

          <div>
            <label className="label flex items-center gap-2">
              Respuesta visible para el cliente *
              <span className="text-xs font-normal text-gray-400">(El cliente verá exactamente este texto)</span>
            </label>
            <textarea
              rows={4}
              className={`input resize-none ${errors.clientResponse ? 'border-red-400' : ''}`}
              value={form.clientResponse}
              onChange={e => set('clientResponse', e.target.value)}
              placeholder="Redacta en lenguaje claro y sin tecnicismos para el cliente final…"
            />
            {errors.clientResponse && <p className="text-red-500 text-xs mt-1">{errors.clientResponse}</p>}
          </div>

          <div>
            <label className="label">Recomendación final para el cliente (opcional)</label>
            <textarea
              rows={2}
              className="input resize-none"
              value={form.recommendation}
              onChange={e => set('recommendation', e.target.value)}
              placeholder="Pasos preventivos o acciones recomendadas…"
            />
          </div>

          <div>
            <label className="label flex items-center gap-1.5"><BookOpen size={14} /> Playbook relacionado</label>
            <select className="input mb-3" value={form.playbookRelated} onChange={e => set('playbookRelated', e.target.value)}>
              <option value="">— Sin playbook —</option>
              {PLAYBOOKS_INITIAL.map(p => <option key={p.id} value={p.id}>{p.id} · {p.name}</option>)}
            </select>
          </div>

          {/* Playbook action */}
          <div>
            <label className="label flex items-center gap-2">
              ¿Requiere actualización de base de conocimiento?
              <span className="text-xs font-normal text-gray-400">(obligatorio si no hay playbook)</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'none', label: 'No aplica' },
                { val: 'update', label: 'Actualizar playbook existente' },
                { val: 'create', label: 'Crear nuevo playbook' },
              ].map(({ val, label }) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => set('playbookAction', val)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-medium transition-all ${
                    form.playbookAction === val
                      ? 'border-brand-500 bg-brand-50 text-brand-800'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {form.playbookAction === 'create' && (
              <div className="mt-3 bg-accent/10 border border-accent/20 rounded-xl p-3 flex items-start gap-2">
                <AlertCircle size={15} className="text-accent flex-shrink-0 mt-0.5" />
                <p className="text-xs text-gray-700">Se creará una tarea para documentar este caso en un nuevo playbook. Podrás hacerlo desde la sección Playbooks.</p>
              </div>
            )}
          </div>

          <div>
            <label className="label">Observación técnica interna (opcional)</label>
            <textarea
              rows={2}
              className="input resize-none"
              value={form.technicalObs}
              onChange={e => set('technicalObs', e.target.value)}
              placeholder="Notas para el equipo (no visibles al cliente)…"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(`/desarrollo/reportes/${reportId}`)} className="btn-secondary flex-1">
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

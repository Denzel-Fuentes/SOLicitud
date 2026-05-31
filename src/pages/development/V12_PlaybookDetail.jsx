import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import Badge from '../../components/ui/Badge'
import { ArrowLeft, Edit3, Copy, Check, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { useState } from 'react'

export default function V12_PlaybookDetail() {
  const { playbookId } = useParams()
  const navigate = useNavigate()
  const { playbooks } = useApp()
  const pb = playbooks.find(p => p.id === playbookId)
  const [copied, setCopied] = useState(false)

  if (!pb) return <div className="p-6 text-gray-500">Playbook no encontrado.</div>

  function handleCopy() {
    navigator.clipboard?.writeText(pb.suggestedMessage)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-6 max-w-2xl">
      <button onClick={() => navigate('/desarrollo/playbooks')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-5">
        <ArrowLeft size={16} /> Volver a Playbooks
      </button>

      <div className="space-y-4">
        {/* Header */}
        <div className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="font-mono font-bold text-brand-700">{pb.code}</span>
                <Badge type={pb.status === 'publicado' ? 'publicado' : 'borrador'} />
                <Badge type={pb.priority} size="xs" />
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">v{pb.version}</span>
              </div>
              <h1 className="text-xl font-extrabold text-gray-900">{pb.name}</h1>
              <p className="text-sm text-gray-500 mt-1">{pb.serviceName}</p>
            </div>
            <button
              onClick={() => navigate(`/desarrollo/playbooks/${pb.id}/editar`)}
              className="btn-secondary flex items-center gap-2 flex-shrink-0"
            >
              <Edit3 size={15} /> Editar
            </button>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-400 mt-2">
            <span className="flex items-center gap-1"><Clock size={11} />Creado {pb.createdAt} por {pb.createdBy}</span>
            <span>·</span>
            <span>Actualizado {pb.updatedAt} por {pb.updatedBy}</span>
          </div>
        </div>

        {/* Description */}
        <div className="card p-5">
          <h2 className="section-title mb-2">Descripción</h2>
          <p className="text-sm text-gray-700 leading-relaxed">{pb.description}</p>
        </div>

        {/* Cause */}
        <div className="card p-5">
          <h2 className="section-title mb-2">Causa probable</h2>
          <p className="text-sm text-gray-700 leading-relaxed">{pb.cause}</p>
        </div>

        {/* Steps */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Pasos de solución</h2>
          <ol className="space-y-3">
            {pb.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-7 h-7 bg-brand-700 text-white text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
                  {i+1}
                </span>
                <p className="text-sm text-gray-700 leading-relaxed pt-0.5">{step}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Suggested message */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="section-title">Mensaje sugerido al cliente</h2>
            <button
              onClick={handleCopy}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                copied ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-100 text-brand-700 hover:bg-brand-200'
              }`}
            >
              {copied ? <><Check size={13} /> Copiado</> : <><Copy size={13} /> Copiar</>}
            </button>
          </div>
          <div className="bg-brand-50 border border-brand-100 rounded-xl p-4">
            <p className="text-sm text-gray-700 leading-relaxed italic">"{pb.suggestedMessage}"</p>
          </div>
        </div>

        {/* Applies / Does not apply */}
        <div className="grid grid-cols-2 gap-4">
          <div className="card p-4">
            <h2 className="text-sm font-bold text-emerald-700 mb-2 flex items-center gap-1.5">
              <CheckCircle2 size={16} /> Aplica para
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">{pb.appliesTo}</p>
          </div>
          <div className="card p-4">
            <h2 className="text-sm font-bold text-red-600 mb-2 flex items-center gap-1.5">
              <XCircle size={16} /> No aplica para
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">{pb.doesNotApply}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={() => navigate('/desarrollo/playbooks')} className="btn-secondary flex-1">← Lista</button>
          <button onClick={() => navigate(`/desarrollo/playbooks/${pb.id}/editar`)} className="btn-primary flex items-center justify-center gap-2 flex-1">
            <Edit3 size={15} /> Editar playbook
          </button>
        </div>
      </div>
    </div>
  )
}

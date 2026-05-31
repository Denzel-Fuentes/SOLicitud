import { useParams, useNavigate } from 'react-router-dom'
import { SERVICES } from '../../data/mockData'
import Badge from '../../components/ui/Badge'
import { AlertTriangle, Clock, ArrowLeft, Phone, RefreshCw } from 'lucide-react'

export default function V2_ServiceStatus() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const service = SERVICES.find(s => s.id === serviceId)

  if (!service) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Servicio no encontrado.</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
      <header className="px-6 py-5 flex items-center gap-3">
        <img src="/assets/logo.png" alt="BancoSol" className="w-8 h-8 object-contain" />
        <span className="text-white font-bold text-lg">BancoSol</span>
      </header>

      <div className="max-w-xl mx-auto px-6 pb-16 pt-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-brand-200 hover:text-white text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={16} /> Volver a incidentes
        </button>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          {/* Header banner */}
          <div className={`px-6 py-5 ${service.status === 'caido' ? 'bg-red-50 border-b border-red-100' : 'bg-yellow-50 border-b border-yellow-100'}`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="text-4xl">{service.icon}</div>
              <div>
                <h1 className="text-xl font-extrabold text-gray-900">{service.name}</h1>
                <div className="mt-1">
                  <Badge type={service.status} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <AlertTriangle size={16} className={service.status === 'caido' ? 'text-red-500' : 'text-yellow-500'} />
              <p className={`text-sm font-medium ${service.status === 'caido' ? 'text-red-700' : 'text-yellow-800'}`}>
                {service.status === 'caido' ? 'Servicio fuera de línea' : 'Servicio con desempeño reducido'}
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* BancoSol message */}
            <div className="bg-brand-50 border border-brand-100 rounded-xl p-4">
              <p className="text-sm text-brand-800 leading-relaxed">
                El servicio seleccionado presenta una incidencia. BancoSol ya se encuentra revisando la situación.
                Puedes consultar aquí el estado actualizado del servicio.
              </p>
            </div>

            {/* Incident details */}
            {service.incident && (
              <div>
                <h2 className="font-semibold text-gray-900 mb-2 text-sm uppercase tracking-wide text-gray-500">Resumen del incidente</h2>
                <p className="text-gray-700 text-sm leading-relaxed">{service.incident}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {service.incidentStart && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Inicio del incidente</p>
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} className="text-gray-400" />
                    <p className="text-sm font-semibold text-gray-900">{service.incidentStart}</p>
                  </div>
                </div>
              )}
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-500 mb-1">Última actualización</p>
                <div className="flex items-center gap-1.5">
                  <RefreshCw size={14} className="text-gray-400" />
                  <p className="text-sm font-semibold text-gray-900">{service.lastUpdate}</p>
                </div>
              </div>
            </div>

            {/* Recommendation */}
            {service.recommendation && (
              <div className="bg-accent/10 border border-accent/20 rounded-xl p-4">
                <p className="text-xs font-semibold text-accent mb-1.5">Recomendación temporal</p>
                <p className="text-sm text-gray-700">{service.recommendation}</p>
              </div>
            )}

            {/* Actions */}
            <div className="pt-2 flex flex-col gap-3">
              <button onClick={() => navigate('/')} className="btn-primary w-full text-center">
                Volver a la página de incidentes
              </button>
              <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
                <Phone size={14} />
                Atención directa: <strong>800-10-0101</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

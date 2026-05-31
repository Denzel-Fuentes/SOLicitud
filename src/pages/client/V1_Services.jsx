import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { SERVICES } from '../../data/mockData'
import Badge from '../../components/ui/Badge'
import V3_IdentificationModal from './V3_IdentificationModal'
import { AlertCircle, CheckCircle2, Clock, ChevronRight, Phone } from 'lucide-react'

const SERVICE_STATUS_ICON = {
  activo:    <CheckCircle2 size={18} className="text-emerald-500" />,
  degradado: <AlertCircle  size={18} className="text-yellow-500" />,
  inactivo:  <Clock        size={18} className="text-gray-400" />,
  caido:     <AlertCircle  size={18} className="text-red-500" />,
}

export default function V1_Services() {
  const { startClientSession } = useApp()
  const navigate = useNavigate()
  const [selectedService, setSelectedService] = useState(null)
  const [showModal, setShowModal] = useState(false)

  function handleReportProblem(service) {
    setSelectedService(service)
    setShowModal(true)
  }

  function handleViewStatus(service) {
    navigate(`/servicio/${service.id}/estado`)
  }

  function handleModalConfirm({ name, phone }) {
    startClientSession({ name, phone, service: selectedService.id, serviceName: selectedService.name })
    setShowModal(false)
    navigate('/atencion')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/assets/logo.png" alt="BancoSol" className="w-9 h-9 object-contain" />
          <span className="text-white font-bold text-lg">BancoSol</span>
        </div>
        <a href="/login" className="text-brand-200 hover:text-white text-sm flex items-center gap-1.5 transition-colors">
          Acceso interno <ChevronRight size={15} />
        </a>
      </header>

      {/* Hero */}
      <div className="px-6 pt-8 pb-10 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-extrabold text-white mb-3">Centro de incidentes</h1>
        <p className="text-brand-200 text-base leading-relaxed">
          Estás en la página de incidentes de BancoSol. Selecciona el servicio donde tienes un problema
          para reportar tu incidente o revisar el estado actual del servicio.
        </p>
      </div>

      {/* Service grid */}
      <div className="max-w-3xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SERVICES.map(service => {
            const isActive = service.status === 'activo'
            return (
              <div key={service.id} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-fadeIn">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{service.icon}</div>
                      <div>
                        <h2 className="font-bold text-gray-900 text-base">{service.name}</h2>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {SERVICE_STATUS_ICON[service.status]}
                          <Badge type={service.status} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-500 text-sm leading-relaxed mb-4">{service.description}</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
                    <Clock size={12} />
                    Última actualización: {service.lastUpdate}
                  </div>
                  <div className="flex gap-2">
                    {isActive ? (
                      <button
                        onClick={() => handleReportProblem(service)}
                        className="flex-1 btn-primary text-center"
                      >
                        Reportar problema
                      </button>
                    ) : (
                      <>
                        <button
                          disabled
                          className="flex-1 bg-gray-100 text-gray-400 font-semibold px-4 py-2.5 rounded-lg text-sm cursor-not-allowed"
                        >
                          Reportar problema
                        </button>
                        <button
                          onClick={() => handleViewStatus(service)}
                          className="flex-1 btn-secondary text-center"
                        >
                          Ver estado
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Support line */}
        <div className="mt-8 flex items-center justify-center gap-2 text-brand-200 text-sm">
          <Phone size={16} />
          <span>¿Necesitas ayuda inmediata? Llama al <strong className="text-white">800-10-0101</strong></span>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedService && (
        <V3_IdentificationModal
          serviceName={selectedService.name}
          onConfirm={handleModalConfirm}
          onCancel={() => setShowModal(false)}
        />
      )}
    </div>
  )
}

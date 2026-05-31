import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import InternalLayout from './components/layout/InternalLayout'

// Client
import V1_Services      from './pages/client/V1_Services'
import V2_ServiceStatus from './pages/client/V2_ServiceStatus'
import V4_AttentionPage from './pages/client/V4_AttentionPage'
import V5_ReportDetail  from './pages/client/V5_ReportDetail'

// Shared
import Login from './pages/shared/Login'

// Call Center
import V3_LiveChats    from './pages/callcenter/V3_LiveChats'
import V4_ChatDetail   from './pages/callcenter/V4_ChatDetail'
import V5_CloseChat    from './pages/callcenter/V5_CloseChat'
import V6_GenerateReport from './pages/callcenter/V6_GenerateReport'
import V7_Reports      from './pages/callcenter/V7_Reports'
import V8_ManualReport from './pages/callcenter/V8_ManualReport'
import V9_CCReportDetail from './pages/callcenter/V9_ReportDetail'
import V10_Playbooks   from './pages/callcenter/V10_Playbooks'

// Development
import V3_DevReports        from './pages/development/V3_Reports'
import V4_DevReportDetail   from './pages/development/V4_ReportDetail'
import V5_ResolveReport     from './pages/development/V5_ResolveReport'
import V6_CompletedReport   from './pages/development/V6_CompletedReport'
import V7_History           from './pages/development/V7_History'
import V8_HistoryDetail     from './pages/development/V8_HistoryDetail'
import V9_DevPlaybooks      from './pages/development/V9_Playbooks'
import V10_CreatePlaybook   from './pages/development/V10_CreatePlaybook'
import V11_EditPlaybook     from './pages/development/V11_EditPlaybook'
import V12_PlaybookDetail   from './pages/development/V12_PlaybookDetail'

function CCRoutes() {
  const { currentUser } = useApp()
  if (!currentUser || currentUser.role !== 'callcenter') return <Navigate to="/login" replace />
  return (
    <InternalLayout role="callcenter">
      <Routes>
        <Route index element={<Navigate to="chats" replace />} />
        <Route path="chats"               element={<V3_LiveChats />} />
        <Route path="chats/:chatId"        element={<V4_ChatDetail />} />
        <Route path="chats/:chatId/resolver" element={<V5_CloseChat />} />
        <Route path="chats/:chatId/reporte"  element={<V6_GenerateReport />} />
        <Route path="reportes"            element={<V7_Reports />} />
        <Route path="reportes/nuevo"      element={<V8_ManualReport />} />
        <Route path="reportes/:reportId"  element={<V9_CCReportDetail />} />
        <Route path="playbooks"           element={<V10_Playbooks />} />
      </Routes>
    </InternalLayout>
  )
}

function DevRoutes() {
  const { currentUser } = useApp()
  if (!currentUser || currentUser.role !== 'desarrollo') return <Navigate to="/login" replace />
  return (
    <InternalLayout role="desarrollo">
      <Routes>
        <Route index element={<Navigate to="reportes" replace />} />
        <Route path="reportes"                      element={<V3_DevReports />} />
        <Route path="reportes/:reportId"            element={<V4_DevReportDetail />} />
        <Route path="reportes/:reportId/resolver"   element={<V5_ResolveReport />} />
        <Route path="reportes/:reportId/completado" element={<V6_CompletedReport />} />
        <Route path="historial"                     element={<V7_History />} />
        <Route path="historial/:reportId"           element={<V8_HistoryDetail />} />
        <Route path="playbooks"                     element={<V9_DevPlaybooks />} />
        <Route path="playbooks/nuevo"               element={<V10_CreatePlaybook />} />
        <Route path="playbooks/:playbookId"         element={<V12_PlaybookDetail />} />
        <Route path="playbooks/:playbookId/editar"  element={<V11_EditPlaybook />} />
      </Routes>
    </InternalLayout>
  )
}

function AppRoutes() {
  return (
    <Routes>
      {/* Client */}
      <Route path="/"                           element={<V1_Services />} />
      <Route path="/servicio/:serviceId/estado" element={<V2_ServiceStatus />} />
      <Route path="/atencion"                   element={<V4_AttentionPage />} />
      <Route path="/atencion/reporte/:reportId" element={<V5_ReportDetail />} />

      {/* Shared */}
      <Route path="/login" element={<Login />} />

      {/* Call Center */}
      <Route path="/callcenter/*" element={<CCRoutes />} />

      {/* Development */}
      <Route path="/desarrollo/*" element={<DevRoutes />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  )
}

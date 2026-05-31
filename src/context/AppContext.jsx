import React, { createContext, useContext, useState } from 'react'
import { CHATS_INITIAL, REPORTS_INITIAL, PLAYBOOKS_INITIAL, CC_USERS, DEV_USERS } from '../data/mockData'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser]     = useState(null)
  const [clientSession, setClientSession] = useState(null) // { name, phone, service, serviceName }
  const [chats, setChats]                 = useState(CHATS_INITIAL)
  const [reports, setReports]             = useState(REPORTS_INITIAL)
  const [playbooks, setPlaybooks]         = useState(PLAYBOOKS_INITIAL)

  function login(email, password) {
    const user = [...CC_USERS, ...DEV_USERS].find(u => u.email === email)
    if (user) { setCurrentUser(user); return user }
    return null
  }
  function logout() { setCurrentUser(null) }

  function startClientSession(data) { setClientSession(data) }
  function clearClientSession()     { setClientSession(null) }

  function takeChat(chatId, userId) {
    const user = CC_USERS.find(u => u.id === userId)
    setChats(prev => prev.map(c =>
      c.id === chatId ? { ...c, status: 'en_revision', assignedTo: userId, assignedName: user?.name } : c
    ))
  }

  function resolveChat(chatId, solutionData) {
    setChats(prev => prev.map(c =>
      c.id === chatId
        ? { ...c, status: 'completado', result: 'resuelto_callcenter', closedAt: new Date().toLocaleString('es-BO'), ...solutionData }
        : c
    ))
  }

  function generateReportFromChat(chatId, reportData) {
    const chat = chats.find(c => c.id === chatId)
    const newReport = {
      id: `RPT-${String(reports.length + 1).padStart(3, '0')}`,
      chatId,
      client: chat.client,
      phone: chat.phone,
      service: chat.service,
      serviceName: chat.serviceName,
      origin: 'chat',
      status: 'en_revision',
      devStatus: 'pendiente',
      createdAt: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
      updatedAt: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
      evidences: [],
      playbooksReferenced: chat.playbooksUsed || [],
      aiSummary: chat.aiSummary,
      diagnosis: null, solution: null, clientResponse: null, recommendation: null,
      resolvedAt: null, resolvedBy: null,
      ...reportData,
    }
    setReports(prev => [newReport, ...prev])
    setChats(prev => prev.map(c =>
      c.id === chatId ? { ...c, status: 'completado', result: 'reporte_generado', closedAt: new Date().toLocaleString('es-BO') } : c
    ))
    return newReport
  }

  function addManualReport(data) {
    const newReport = {
      id: `RPT-${String(reports.length + 1).padStart(3, '0')}`,
      chatId: null,
      origin: 'llamada',
      status: data.result === 'resuelto' ? 'resuelto' : 'en_revision',
      devStatus: data.result === 'resuelto' ? 'completado' : 'pendiente',
      createdAt: new Date().toLocaleString('es-BO'),
      updatedAt: new Date().toLocaleString('es-BO'),
      evidences: [],
      playbooksReferenced: [],
      diagnosis: null, solution: null, clientResponse: null, recommendation: null,
      resolvedAt: data.result === 'resuelto' ? new Date().toLocaleString('es-BO') : null,
      resolvedBy: data.result === 'resuelto' ? currentUser?.id : null,
      resolvedByName: data.result === 'resuelto' ? currentUser?.name : null,
      ...data,
    }
    setReports(prev => [newReport, ...prev])
    return newReport
  }

  function takeReport(reportId, userId) {
    const user = DEV_USERS.find(u => u.id === userId)
    setReports(prev => prev.map(r =>
      r.id === reportId ? { ...r, devStatus: 'en_revision', assignedDevId: userId, assignedDevName: user?.name, updatedAt: new Date().toLocaleString('es-BO') } : r
    ))
  }

  function resolveReport(reportId, data) {
    setReports(prev => prev.map(r =>
      r.id === reportId
        ? {
            ...r, devStatus: 'completado', status: 'resuelto',
            resolvedAt: new Date().toLocaleString('es-BO'),
            resolvedBy: currentUser?.id, resolvedByName: currentUser?.name,
            updatedAt: new Date().toLocaleString('es-BO'),
            ...data,
          }
        : r
    ))
  }

  function createPlaybook(data) {
    const newPb = {
      id: `PB-${String(playbooks.length + 1).padStart(3, '0')}`,
      code: `PB-${String(playbooks.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toLocaleDateString('es-BO'),
      updatedAt: new Date().toLocaleDateString('es-BO'),
      updatedBy: currentUser?.name,
      createdBy: currentUser?.name,
      version: '1.0',
      ...data,
    }
    setPlaybooks(prev => [...prev, newPb])
    return newPb
  }

  function updatePlaybook(id, data) {
    setPlaybooks(prev => prev.map(p => {
      if (p.id !== id) return p
      const vParts = p.version.split('.')
      const newVersion = `${vParts[0]}.${parseInt(vParts[1]) + 1}`
      return { ...p, ...data, version: newVersion, updatedAt: new Date().toLocaleDateString('es-BO'), updatedBy: currentUser?.name }
    }))
  }

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      clientSession, startClientSession, clearClientSession,
      chats, setChats, takeChat, resolveChat, generateReportFromChat,
      reports, setReports, takeReport, resolveReport, addManualReport,
      playbooks, setPlaybooks, createPlaybook, updatePlaybook,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}

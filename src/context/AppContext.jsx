import React, { createContext, useContext, useState, useMemo } from 'react'
import { groupByUser } from '../utils/business.js'

const Ctx = createContext(null)
const API = 'http://localhost:3001/api'

// ── DATOS DEMO ─────────────────────────────────────────────────────────────
function daysAgo(n) {
  const d = new Date(); d.setDate(d.getDate() - n)
  const dd = String(d.getDate()).padStart(2,'0')
  const mm = String(d.getMonth()+1).padStart(2,'0')
  return `${dd}/${mm}/${d.getFullYear()}`
}
const DEMO_TXS = [
  { cotizacion:'8547', fecha:daysAgo(0), hora:'09:42', estado:'Completed', sideCliente:'Comprador', usuario:'carlos.mamani', cuenta:'BNX-10045', moneda:'BOB', montoBOB:68,   montoUSDT:5.1476,  precio:13.21, comision:0.30 },
  { cotizacion:'8521', fecha:daysAgo(1), hora:'11:15', estado:'Completed', sideCliente:'Comprador', usuario:'carlos.mamani', cuenta:'BNX-10045', moneda:'BOB', montoBOB:55,   montoUSDT:4.1635,  precio:13.21, comision:0.25 },
  { cotizacion:'8498', fecha:daysAgo(2), hora:'14:30', estado:'Completed', sideCliente:'Comprador', usuario:'carlos.mamani', cuenta:'BNX-10045', moneda:'BOB', montoBOB:123,  montoUSDT:9.3111,  precio:13.21, comision:0.55 },
  { cotizacion:'8476', fecha:daysAgo(9),  hora:'08:05', estado:'Completed', sideCliente:'Comprador', usuario:'carlos.mamani', cuenta:'BNX-10045', moneda:'BOB', montoBOB:320,  montoUSDT:24.2240, precio:13.21, comision:1.40 },
  { cotizacion:'8451', fecha:daysAgo(11), hora:'17:22', estado:'Completed', sideCliente:'Comprador', usuario:'carlos.mamani', cuenta:'BNX-10045', moneda:'BOB', montoBOB:410,  montoUSDT:31.0371, precio:13.21, comision:1.80 },
  { cotizacion:'8390', fecha:daysAgo(14), hora:'10:00', estado:'Completed', sideCliente:'Comprador', usuario:'carlos.mamani', cuenta:'BNX-10045', moneda:'BOB', montoBOB:490,  montoUSDT:37.0932, precio:13.21, comision:2.10 },
  { cotizacion:'8312', fecha:daysAgo(18), hora:'16:45', estado:'Completed', sideCliente:'Comprador', usuario:'carlos.mamani', cuenta:'BNX-10045', moneda:'BOB', montoBOB:256,  montoUSDT:19.3793, precio:13.21, comision:1.10 },
  { cotizacion:'8201', fecha:daysAgo(1), hora:'09:10', estado:'Completed', sideCliente:'Comprador', usuario:'ana.quispe',    cuenta:'BNX-10078', moneda:'BOB', montoBOB:2200, montoUSDT:166.541, precio:13.21, comision:8.00 },
  { cotizacion:'8188', fecha:daysAgo(2), hora:'13:55', estado:'Completed', sideCliente:'Comprador', usuario:'ana.quispe',    cuenta:'BNX-10078', moneda:'BOB', montoBOB:800,  montoUSDT:60.5602, precio:13.21, comision:3.20 },
  { cotizacion:'8102', fecha:daysAgo(3), hora:'11:30', estado:'Completed', sideCliente:'Comprador', usuario:'pedro.flores',  cuenta:'BNX-10091', moneda:'BOB', montoBOB:150,  montoUSDT:11.3550, precio:13.21, comision:0.70 },
  { cotizacion:'8089', fecha:daysAgo(4), hora:'15:20', estado:'Completed', sideCliente:'Comprador', usuario:'pedro.flores',  cuenta:'BNX-10091', moneda:'BOB', montoBOB:320,  montoUSDT:24.2240, precio:13.21, comision:1.40 },
  { cotizacion:'8034', fecha:daysAgo(5), hora:'10:45', estado:'Completed', sideCliente:'Comprador', usuario:'maria.condori', cuenta:'BNX-10112', moneda:'BOB', montoBOB:1800, montoUSDT:136.260, precio:13.21, comision:6.50 },
  { cotizacion:'7998', fecha:daysAgo(6), hora:'14:10', estado:'Completed', sideCliente:'Comprador', usuario:'maria.condori', cuenta:'BNX-10112', moneda:'BOB', montoBOB:650,  montoUSDT:49.2051, precio:13.21, comision:2.60 },
  { cotizacion:'7945', fecha:daysAgo(7), hora:'09:30', estado:'Completed', sideCliente:'Comprador', usuario:'luis.torrez',   cuenta:'BNX-10134', moneda:'BOB', montoBOB:480,  montoUSDT:36.3361, precio:13.21, comision:1.90 },
]

export function AppProvider({ children }) {
  const [activeTab,   setActiveTab]   = useState('home')
  const [rawTxs,      setRawTxs]      = useState(DEMO_TXS)
  const [currentUser, setCurrentUser] = useState('carlos.mamani')
  const [sessionId,   setSessionId]   = useState(null)

  // Datos de otras hojas
  const [cobroQRData,   setCobroQRData]   = useState([])
  const [depositosData, setDepositosData] = useState([])
  const [retirosData,   setRetirosData]   = useState([])
  const [transfersData, setTransfersData] = useState([])
  const [extractoData,  setExtractoData]  = useState([])

  const allUsers = useMemo(() => groupByUser(rawTxs), [rawTxs])
  const userData = useMemo(
    () => allUsers.find(u => u.usuario === currentUser) || allUsers[0] || null,
    [allUsers, currentUser]
  )
  const userTxs     = useMemo(() => userData?.txs || [], [userData])
  const enrichedTxs = useMemo(() => allUsers.flatMap(u => u.txs), [allUsers])

  function loadExcelData({ pagoQR, cobroQR, depositos, retiros, transfers, extracto }) {
    if (pagoQR?.length)    setRawTxs(pagoQR)
    if (cobroQR?.length)   setCobroQRData(cobroQR)
    if (depositos?.length) setDepositosData(depositos)
    if (retiros?.length)   setRetirosData(retiros)
    if (transfers?.length) setTransfersData(transfers)
    if (extracto?.length)  setExtractoData(extracto)
    if (pagoQR?.length) {
      const users = groupByUser(pagoQR)
      if (users[0]) setCurrentUser(users[0].usuario)
    }
  }

  // ── Llamadas a la API ────────────────────────────────────────────────────
  async function uploadExcel(file) {
    const fd = new FormData(); fd.append('file', file)
    const r  = await fetch(`${API}/upload`, { method:'POST', body: fd })
    if (!r.ok) throw new Error((await r.json()).error || 'Error al subir archivo')
    const data = await r.json()
    setSessionId(data.sessionId)
    return data   // { sessionId, total, txs, sheetUsed }
  }

  async function fetchUsers(sid) {
    const r = await fetch(`${API}/users?sessionId=${sid}`)
    if (!r.ok) throw new Error((await r.json()).error)
    return (await r.json()).users   // array de usuarios calculados
  }

  async function fetchFraud(sid) {
    const r = await fetch(`${API}/fraud?sessionId=${sid}`)
    if (!r.ok) throw new Error((await r.json()).error)
    return (await r.json()).fraudes
  }

  async function fetchChain() {
    const [chainRes, verifyRes] = await Promise.all([
      fetch(`${API}/chain`),
      fetch(`${API}/chain/verify`),
    ])
    const { chain }  = await chainRes.json()
    const { valid }  = await verifyRes.json()
    return { chain, valid }
  }

  async function commitChain(sid) {
    const r = await fetch(`${API}/chain/commit?sessionId=${sid}`, { method:'POST' })
    if (!r.ok) throw new Error((await r.json()).error)
    return r.json()
  }

  function exportUrl(type) {
    return `${API}/export/${type}?sessionId=${sessionId}`
  }

  return (
    <Ctx.Provider value={{
      activeTab, setActiveTab,
      rawTxs, enrichedTxs, loadExcelData,
      allUsers, userData, userTxs,
      currentUser, setCurrentUser,
      sessionId,
      cobroQR:   cobroQRData,
      depositos: depositosData,
      retiros:   retirosData,
      transfers: transfersData,
      extracto:  extractoData,
      // API
      uploadExcel, fetchUsers, fetchFraud, fetchChain, commitChain, exportUrl,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useApp = () => useContext(Ctx)

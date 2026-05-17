import { useState, useCallback } from 'react'
import * as XLSX from 'xlsx'
import { useApp } from '../context/AppContext.jsx'
import {
  parseRows, parseDepositos, parseTransfers, parseExtracto, groupByUser,
} from '../utils/business.js'

import AdminHeader   from './admin/AdminHeader.jsx'
import AdminDropzone from './admin/AdminDropzone.jsx'
import AdminStats    from './admin/AdminStats.jsx'
import AdminTabs     from './admin/AdminTabs.jsx'
import AdminExport   from './admin/AdminExport.jsx'
import {
  UsersTable, TxTable, DepTable, TrfTable, ExtTable,
} from './admin/AdminTable.jsx'

// ── Detecta hoja por nombre parcial ───────────────────────────────────────
const ALIASES = {
  pagoQR:    ['pago qr','pagos qr','pago_qr'],
  cobroQR:   ['cobro qr','cobros qr','cobro_qr'],
  depositos: ['depósitos','depositos','deposito','deposits'],
  retiros:   ['retiros','retiro','withdrawals'],
  transfers: ['transfers','transferencias','transfer'],
  extracto:  ['extracto de pagos','extracto','extracto pagos'],
}
function findWS(wb, keys) {
  for (const name of wb.SheetNames) {
    const n = name.toLowerCase().trim()
    if (keys.some(k => n.includes(k))) return wb.Sheets[name]
  }
  return null
}
const toJson = ws => ws ? XLSX.utils.sheet_to_json(ws, { defval:'' }) : []

export default function AdminScreen() {
  const { loadExcelData, cobroQR, depositos, retiros, transfers, extracto } = useApp()
  const [users,   setUsers]   = useState([])
  const [allTxs,  setAllTxs]  = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [tab,     setTab]     = useState('users')
  const [counts,  setCounts]  = useState({})

  const processFile = useCallback(async file => {
    setLoading(true); setError('')
    try {
      const buf  = await file.arrayBuffer()
      const wb   = XLSX.read(buf, { type:'array', cellDates:false })

      const pagoQR    = parseRows(toJson(findWS(wb, ALIASES.pagoQR) || wb.Sheets[wb.SheetNames[0]]))
      const cqr       = parseRows(toJson(findWS(wb, ALIASES.cobroQR)))
      const dep       = parseDepositos(toJson(findWS(wb, ALIASES.depositos)))
      const ret       = parseDepositos(toJson(findWS(wb, ALIASES.retiros)))
      const trf       = parseTransfers(toJson(findWS(wb, ALIASES.transfers)))
      const ext       = parseExtracto(toJson(findWS(wb, ALIASES.extracto)))

      if (!pagoQR.length) {
        setError(`Sin transacciones "Completed" en Pago QR. Hojas: ${wb.SheetNames.join(', ')}`)
        setLoading(false); return
      }

      const grp      = groupByUser(pagoQR)
      const enriched = grp.flatMap(u => u.txs)

      setUsers(grp); setAllTxs(enriched)
      setCounts({ users:grp.length, pagoQR:pagoQR.length, cobroQR:cqr.length,
        depositos:dep.length, retiros:ret.length, transfers:trf.length, extracto:ext.length })
      loadExcelData({ pagoQR, cobroQR:cqr, depositos:dep, retiros:ret, transfers:trf, extracto:ext })
    } catch(e) {
      setError('Error al leer el archivo: ' + e.message)
      console.error(e)
    }
    setLoading(false)
  }, [loadExcelData])

  const hasData = users.length > 0

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-main)', paddingBottom:40 }}>
      <AdminHeader onFile={processFile} loading={loading} />

      <div style={{ padding:'20px' }}>
        <AdminDropzone onFile={processFile} loading={loading} />

        {error && (
          <div style={{
            background:'rgba(231,76,60,.12)', border:'1px solid #E74C3C',
            borderRadius:10, padding:'10px 14px', color:'#E74C3C',
            marginBottom:16, fontSize:13, lineHeight:1.6,
          }}>{error}</div>
        )}

        {!hasData && !loading && (
          <div className="empty-state" style={{ paddingTop:32 }}>
            <p style={{ fontSize:15, fontWeight:600, color:'#fff' }}>
              Carga el archivo Excel para comenzar
            </p>
            <p>El sistema detecta todas las hojas y calcula niveles, cashback y puntos automáticamente.</p>
          </div>
        )}

        {hasData && (
          <>
            <AdminStats  users={users} allTxs={allTxs} />
            <AdminExport users={users} allTxs={allTxs} disabled={false} />
            <AdminTabs   active={tab} onChange={setTab} counts={counts} />

            {tab === 'users'     && <UsersTable users={users} />}
            {tab === 'pagoQR'    && <TxTable  txs={allTxs}   emptyName="Pago QR" />}
            {tab === 'cobroQR'   && <TxTable  txs={cobroQR}  emptyName="Cobro QR" />}
            {tab === 'depositos' && <DepTable rows={depositos} showFee={false} emptyName="Depósitos" />}
            {tab === 'retiros'   && <DepTable rows={retiros}   showFee={true}  emptyName="Retiros" />}
            {tab === 'transfers' && <TrfTable rows={transfers} emptyName="Transfers" />}
            {tab === 'extracto'  && <ExtTable rows={extracto}  emptyName="Extracto de Pagos" />}
          </>
        )}
      </div>
    </div>
  )
}

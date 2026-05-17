import { useState, useCallback } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { groupByUser } from '../utils/business.js'

import AdminHeader   from './admin/AdminHeader.jsx'
import AdminDropzone from './admin/AdminDropzone.jsx'
import AdminStats    from './admin/AdminStats.jsx'
import AdminTabs     from './admin/AdminTabs.jsx'
import AdminExport   from './admin/AdminExport.jsx'
import {
  UsersTable, TxTable, DepTable, TrfTable, ExtTable, FraudTable, BlockchainTable,
} from './admin/AdminTable.jsx'

export default function AdminScreen() {
  const {
    uploadExcel, fetchUsers, fetchFraud, fetchChain, commitChain,
    loadExcelData, cobroQR, depositos, retiros, transfers, extracto,
    sessionId,
  } = useApp()

  const [users,   setUsers]   = useState([])
  const [allTxs,  setAllTxs]  = useState([])
  const [frauds,  setFrauds]  = useState([])
  const [chain,   setChain]   = useState([])
  const [chainOk, setChainOk] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [tab,     setTab]     = useState('users')
  const [counts,  setCounts]  = useState({})

  const processFile = useCallback(async file => {
    setLoading(true); setError('')
    try {
      // 1. Subir al servidor → obtener sessionId + txs limpias
      const { sessionId: sid, txs, total } = await uploadExcel(file)

      // 2. Usuarios calculados por el servidor
      const serverUsers = await fetchUsers(sid)

      // 3. Alertas de fraude
      const serverFrauds = await fetchFraud(sid)

      // 4. Registrar en blockchain y cargar cadena
      await commitChain(sid)
      const { chain: blocks, valid } = await fetchChain()

      // 5. Adaptar usuarios del servidor al formato que espera el frontend
      const adapted = serverUsers.map(u => ({
        ...u,
        nivel:              { name: u.nivel },
        totalCashbackBOB:   u.cashbackBOB,
        totalCashbackUSDT:  u.cashbackUSDT,
        totalPuntos:        u.puntos,
        txCount:            u.pagos,
        tcPromedio:         u.tcPromedio,
        txs: [],
      }))

      // 6. Mantener datos de otras hojas en contexto (para pantallas de usuario)
      loadExcelData({ pagoQR: txs })

      setUsers(adapted)
      setAllTxs(txs)
      setFrauds(serverFrauds)
      setChain(blocks)
      setChainOk(valid)
      setCounts({
        users: serverUsers.length, pagoQR: total,
        fraude: serverFrauds.length, blockchain: blocks.length,
      })
    } catch (e) {
      setError('Error: ' + e.message)
    }
    setLoading(false)
  }, [uploadExcel, fetchUsers, fetchFraud, commitChain, fetchChain, loadExcelData])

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
            marginBottom:16, fontSize:13,
          }}>{error}</div>
        )}

        {!hasData && !loading && (
          <div className="empty-state" style={{ paddingTop:32 }}>
            <p style={{ fontSize:15, fontWeight:600, color:'#fff' }}>
              Carga el archivo Excel para comenzar
            </p>
            <p>El servidor procesa el archivo, calcula niveles, cashback, detecta fraude y registra en blockchain.</p>
          </div>
        )}

        {hasData && (
          <>
            <AdminStats  users={users} allTxs={allTxs} />
            <AdminExport sessionId={sessionId} disabled={!sessionId} />
            <AdminTabs   active={tab} onChange={setTab} counts={counts} />

            {tab === 'users'      && <UsersTable users={users} />}
            {tab === 'pagoQR'     && <TxTable  txs={allTxs}   emptyName="Pago QR" />}
            {tab === 'cobroQR'    && <TxTable  txs={cobroQR}  emptyName="Cobro QR" />}
            {tab === 'depositos'  && <DepTable rows={depositos} showFee={false} emptyName="Depósitos" />}
            {tab === 'retiros'    && <DepTable rows={retiros}   showFee={true}  emptyName="Retiros" />}
            {tab === 'transfers'  && <TrfTable rows={transfers} emptyName="Transfers" />}
            {tab === 'extracto'   && <ExtTable rows={extracto}  emptyName="Extracto de Pagos" />}
            {tab === 'fraude'     && <FraudTable fraudes={frauds} />}
            {tab === 'blockchain' && <BlockchainTable chain={chain} valid={chainOk} />}
          </>
        )}
      </div>
    </div>
  )
}

import { exportReintegros, exportTransferenciasCSV, exportHistorialCompleto } from '../../utils/export.js'

export default function AdminExport({ users, allTxs, disabled }) {
  if (disabled) return null
  return (
    <div style={{
      display:'flex', gap:8, flexWrap:'wrap',
      background:'#0e1520', borderRadius:12,
      padding:'12px 16px', marginBottom:16,
      border:'1px solid rgba(255,255,255,.07)',
      alignItems:'center',
    }}>
      <span style={{ fontSize:12, color:'#7a8fa6', marginRight:4 }}>Exportar:</span>
      <button
        className="btn btn-teal btn-sm"
        onClick={() => exportReintegros(users)}
        title="Exporta tabla de usuarios con niveles y cashback"
      >
        📊 Reintegros .xlsx
      </button>
      <button
        className="btn btn-outline btn-sm"
        onClick={() => exportTransferenciasCSV(users)}
        title="Solo Usuario, Cuenta y Cashback USDT para transferencias"
      >
        📋 Transferencias .csv
      </button>
      <button
        className="btn btn-outline btn-sm"
        onClick={() => exportHistorialCompleto(allTxs)}
        title="Todas las transacciones con cashback y puntos calculados"
      >
        📁 Historial completo .xlsx
      </button>
    </div>
  )
}

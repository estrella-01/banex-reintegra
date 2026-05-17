export default function AdminExport({ sessionId, disabled }) {
  if (disabled) return null

  const base = `http://localhost:3001/api/export`

  const download = type => {
    window.open(`${base}/${type}?sessionId=${sessionId}`, '_blank')
  }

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
        onClick={() => download('reintegros')}
        title="Usuarios con niveles, cashback y hash blockchain"
      >
        📊 Reintegros .xlsx
      </button>
      <button
        className="btn btn-outline btn-sm"
        onClick={() => download('transferencias')}
        title="Solo Usuario, Cuenta y Cashback USDT para BanexTransfer"
      >
        📋 Transferencias .csv
      </button>
      <button
        className="btn btn-outline btn-sm"
        onClick={() => download('fraude')}
        title="Transacciones sospechosas con tipo de alerta"
      >
        🚨 Fraude .xlsx
      </button>
    </div>
  )
}

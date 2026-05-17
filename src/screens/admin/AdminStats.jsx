import { fmtBOB } from '../../utils/business.js'

export default function AdminStats({ users, allTxs }) {
  // Soporta tanto campos del servidor (cashbackUSDT) como del frontend (totalCashbackUSDT)
  const totalCashUSDT = users.reduce((s, u) => s + (u.cashbackUSDT ?? u.totalCashbackUSDT ?? 0), 0)
  const totalBOB      = users.reduce((s, u) => s + (u.totalBOB ?? 0), 0)
  const totalUSDT     = users.reduce((s, u) => s + (u.totalUSDT ?? 0), 0)
  const txCount       = users.reduce((s, u) => s + (u.pagos ?? u.txCount ?? 0), 0)
  const tcProm        = allTxs?.length
    ? allTxs.reduce((s, t) => s + (t.precio ?? 0), 0) / allTxs.length
    : users.reduce((s, u) => s + (u.tcPromedio ?? 13.21), 0) / (users.length || 1)

  const byLevel = { Bronce: 0, Plata: 0, Oro: 0 }
  users.forEach(u => {
    const name = u.nivel?.name ?? u.nivel ?? ''
    if (byLevel[name] !== undefined) byLevel[name]++
  })

  const stats = [
    { lbl:'Usuarios',       val: users.length,              color:'#EF9F27' },
    { lbl:'Cashback USDT',  val: totalCashUSDT.toFixed(4),  color:'#2ECC71' },
    { lbl:'Volumen BOB',    val: fmtBOB(totalBOB),          color:'#EF9F27' },
    { lbl:'Volumen USDT',   val: totalUSDT.toFixed(2),      color:'#fff'    },
    { lbl:'TC Promedio',    val: tcProm.toFixed(4),          color:'#b8cad9' },
    { lbl:'Transacciones',  val: txCount || allTxs?.length || 0, color:'#b8cad9' },
  ]

  return (
    <>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:14 }}>
        {stats.map(s => (
          <div key={s.lbl} className="stat-card">
            <div className="stat-lbl">{s.lbl}</div>
            <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginBottom:14 }}>
        <div className="sec-title" style={{ marginBottom:10 }}>Distribución por Nivel</div>
        <div style={{ display:'flex', gap:10 }}>
          {[['Bronce','🥉'],['Plata','🥈'],['Oro','🥇']].map(([n, e]) => (
            <div key={n} style={{
              flex:1, textAlign:'center', background:'#0e1520',
              borderRadius:10, padding:'10px 6px',
            }}>
              <div style={{ fontSize:22 }}>{e}</div>
              <div style={{ fontSize:20, fontWeight:800, marginTop:4 }}>{byLevel[n]}</div>
              <div style={{ fontSize:11, color:'#7a8fa6' }}>{n}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

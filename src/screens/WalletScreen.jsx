import { useMemo } from 'react'
import { useApp } from '../context/AppContext.jsx'
import AppHeader from '../components/AppHeader.jsx'
import { IC } from '../components/Icons.jsx'
import { fmtBOB } from '../utils/business.js'

function getWeekLabel(dateStr) {
  if (!dateStr) return 'S?'
  const [d,m,y] = dateStr.split('/')
  const date = new Date(+y,+m-1,+d)
  const now  = new Date()
  const diffDays = Math.floor((now - date) / 86400000)
  if (diffDays < 7)  return 'S1'
  if (diffDays < 14) return 'S2'
  if (diffDays < 21) return 'S3'
  return 'S4+'
}

export default function WalletScreen() {
  const { userData, userTxs } = useApp()

  const now = new Date()
  const mesActual  = `${String(now.getMonth()+1).padStart(2,'0')}/${now.getFullYear()}`
  const prevMonth  = new Date(now.getFullYear(), now.getMonth()-1, 1)
  const mesAnterior= `${String(prevMonth.getMonth()+1).padStart(2,'0')}/${prevMonth.getFullYear()}`

  const cashTotal = userData?.totalCashbackUSDT || 0
  const cashMes   = userTxs.filter(t=>t.fecha&&t.fecha.slice(3)===mesActual)
                            .reduce((s,t)=>s+(t.cashbackUSDT||0),0)
  const cashPrev  = userTxs.filter(t=>t.fecha&&t.fecha.slice(3)===mesAnterior)
                            .reduce((s,t)=>s+(t.cashbackUSDT||0),0)

  const sorted = useMemo(()=>[...userTxs].sort((a,b)=>{
    const da=(a.fecha||'').split('/').reverse().join('')+(a.hora||'')
    const db=(b.fecha||'').split('/').reverse().join('')+(b.hora||'')
    return db.localeCompare(da)
  }),[userTxs])

  // weekly chart data
  const weekData = useMemo(()=>{
    const map = {S1:0,S2:0,S3:0,'S4+':0}
    userTxs.filter(t=>t.fecha&&t.fecha.slice(3)===mesActual)
           .forEach(t=>{ map[getWeekLabel(t.fecha)] += (t.cashbackUSDT||0) })
    return map
  },[userTxs,mesActual])

  const maxBar = Math.max(...Object.values(weekData), 0.0001)

  return (
    <div className="screen">
      <AppHeader title="Mi Wallet" />
      <div className="screen-pad" style={{paddingTop:12}}>

        {/* ── BALANCE ── */}
        <div className="card-teal fade-in" style={{textAlign:'center',padding:'24px 16px 20px',marginBottom:12}}>
          <div style={{fontSize:12,opacity:.8,marginBottom:6}}>BALANCE CASHBACK TOTAL</div>
          <div style={{fontSize:44,fontWeight:900,letterSpacing:'-2px'}}>{cashTotal.toFixed(4)}</div>
          <div style={{fontSize:16,opacity:.85,marginTop:2}}>USDT</div>
          <div style={{fontSize:13,opacity:.75,marginTop:4}}>≈ {fmtBOB(cashTotal*13.21)}</div>
          <button className="btn btn-outline" style={{marginTop:16,borderColor:'rgba(255,255,255,.3)',color:'#fff',gap:6}}>
            {IC.withdraw('#fff',16)} Retirar USDT
          </button>
        </div>

        {/* ── DESGLOSE ── */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,marginBottom:12}}>
          {[
            {lbl:'Total acumulado', val:cashTotal.toFixed(4), unit:'USDT', color:'var(--green)'},
            {lbl:'Este mes',        val:cashMes.toFixed(4),   unit:'USDT', color:'var(--accent-gold)'},
            {lbl:'Mes anterior',    val:cashPrev.toFixed(4),  unit:'USDT', color:'var(--text-gray)'},
          ].map(d=>(
            <div key={d.lbl} className="card" style={{textAlign:'center',padding:'12px 8px'}}>
              <div style={{fontSize:10,color:'var(--text-gray)',marginBottom:4}}>{d.lbl}</div>
              <div style={{fontSize:15,fontWeight:800,color:d.color}}>{d.val}</div>
              <div style={{fontSize:10,color:'var(--text-gray)'}}>{d.unit}</div>
            </div>
          ))}
        </div>

        {/* ── GRÁFICA SEMANAL ── */}
        <div className="card fade-in" style={{marginBottom:12,animationDelay:'.08s'}}>
          <div className="sec-title" style={{marginBottom:12}}>Cashback por semana (mes actual)</div>
          <div className="bar-chart">
            {Object.entries(weekData).map(([lbl,val])=>(
              <div key={lbl} className="bar-col">
                <div style={{fontSize:9,color:'var(--text-gray)',marginBottom:2}}>{val.toFixed(3)}</div>
                <div className="bar" style={{height:`${Math.round((val/maxBar)*60)+4}px`}} />
                <div className="bar-lbl">{lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── HISTORIAL CASHBACKS ── */}
        <div className="sec-title">Historial de cashbacks</div>
        {sorted.length === 0 ? (
          <div className="empty-state"><p>Sin cashbacks aún</p></div>
        ) : (
          <div className="card" style={{padding:'4px 12px',marginBottom:8}}>
            {sorted.map((tx,i)=>(
              <div key={tx.cotizacion||i} className="tx-row">
                <div className="tx-icon">{IC.qrIcon('#1D9E75',18)}</div>
                <div className="tx-info">
                  <div className="tx-title">{tx.cotizacion}</div>
                  <div className="tx-sub">{tx.fecha} {tx.hora} · TC: {tx.precio.toFixed(2)}</div>
                </div>
                <div className="tx-right">
                  <div style={{fontSize:13,fontWeight:700,color:'var(--green)'}}>+{(tx.cashbackUSDT||0).toFixed(4)} USDT</div>
                  <div style={{fontSize:11,color:'var(--text-gray)',marginTop:2}}>{fmtBOB(tx.montoBOB)}</div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

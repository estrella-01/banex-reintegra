import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext.jsx'
import AppHeader from '../components/AppHeader.jsx'
import { IC } from '../components/Icons.jsx'
import { dateLabel, fmtBOB, fmtUSDT } from '../utils/business.js'

export default function HistoryScreen() {
  const { userTxs } = useApp()
  const [search, setSearch]     = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo,   setDateTo]   = useState('')
  const [statusF,  setStatusF]  = useState('Todos')

  const sorted = useMemo(() =>
    [...userTxs].sort((a,b) => {
      const da = (a.fecha||'').split('/').reverse().join('')+(a.hora||'')
      const db = (b.fecha||'').split('/').reverse().join('')+(b.hora||'')
      return db.localeCompare(da)
    }), [userTxs])

  const filtered = useMemo(() => {
    return sorted.filter(tx => {
      if (search && !tx.cotizacion.toLowerCase().includes(search.toLowerCase()) &&
          !tx.fecha.includes(search)) return false
      if (statusF !== 'Todos' && tx.estado !== statusF) return falsegit init
      if (dateFrom) {
        const [fd,fm,fy] = (tx.fecha||'').split('/')
        const txD = new Date(+fy,+fm-1,+fd)
        const [fy2,fm2,fd2] = dateFrom.split('-')
        if (txD < new Date(+fy2,+fm2-1,+fd2)) return false
      }
      if (dateTo) {
        const [fd,fm,fy] = (tx.fecha||'').split('/')
        const txD = new Date(+fy,+fm-1,+fd)
        const [fy2,fm2,fd2] = dateTo.split('-')
        if (txD > new Date(+fy2,+fm2-1,+fd2)) return false
      }
      return true
    })
  }, [sorted, search, statusF, dateFrom, dateTo])

  // group by date
  const groups = useMemo(() => {
    const map = {}
    for (const tx of filtered) {
      const k = tx.fecha || 'Sin fecha'
      if (!map[k]) map[k] = []
      map[k].push(tx)
    }
    return Object.entries(map).sort((a,b) => {
      const da = a[0].split('/').reverse().join('')
      const db = b[0].split('/').reverse().join('')
      return db.localeCompare(da)
    })
  }, [filtered])

  const totals = useMemo(() => filtered.reduce((acc,t) => ({
    bob:  acc.bob  + t.montoBOB,
    usdt: acc.usdt + t.montoUSDT,
    cash: acc.cash + (t.cashbackUSDT||0),
    pts:  acc.pts  + (t.puntos||0),
  }), {bob:0,usdt:0,cash:0,pts:0}), [filtered])

  return (
    <div className="screen" style={{paddingBottom:'calc(var(--nav-h) + 80px)'}}>
      <AppHeader title="Historial" />

      {/* ── SEARCH + FILTERS ── */}
      <div className="screen-pad" style={{paddingTop:12,paddingBottom:0}}>
        <div style={{position:'relative',marginBottom:10}}>
          <span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}>
            {IC.search('#7a8fa6',15)}
          </span>
          <input className="input" style={{paddingLeft:36}}
            placeholder="Buscar cotización o fecha..."
            value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:10}}>
          <input type="date" className="input" style={{fontSize:12}}
            value={dateFrom} onChange={e=>setDateFrom(e.target.value)} />
          <input type="date" className="input" style={{fontSize:12}}
            value={dateTo} onChange={e=>setDateTo(e.target.value)} />
        </div>
        <div className="filter-bar" style={{marginBottom:12}}>
          {['Todos','Finalizado','Aprobado'].map(s => (
            <div key={s} className={`filter-chip${statusF===s?' active':''}`}
              onClick={()=>setStatusF(s)}>{s}</div>
          ))}
        </div>
      </div>

      {/* ── TRANSACTIONS ── */}
      <div className="screen-pad">
        {filtered.length === 0 ? (
          <div className="empty-state">{IC.search('#7a8fa6',40)}<p>No se encontraron transacciones</p></div>
        ) : groups.map(([fecha, txs]) => (
          <div key={fecha}>
            <div className="date-group-label">{dateLabel(fecha)} — {fecha}</div>
            <div className="card" style={{padding:'4px 12px',marginBottom:12}}>
              {txs.map((tx,i) => (
                <div key={tx.cotizacion||i} className="tx-row">
                  <div className="tx-icon">{IC.qrIcon('#1D9E75',18)}</div>
                  <div className="tx-info">
                    <div className="tx-title">{tx.cotizacion}</div>
                    <div className="tx-sub" style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                      <span>{tx.hora}</span>
                      <span style={{color:'var(--text-gray)'}}>·</span>
                      <span>TC: {tx.precio.toFixed(2)}</span>
                      <span style={{color:'var(--text-gray)'}}>·</span>
                      <span>Com: {fmtBOB(tx.comision)}</span>
                    </div>
                    <div style={{marginTop:3,display:'flex',gap:6,alignItems:'center'}}>
                      <span className={`badge ${tx.estado==='Finalizado'?'badge-green':'badge-amber'}`} style={{fontSize:10}}>
                        {tx.estado}
                      </span>
                      <span style={{fontSize:11,color:'var(--green)'}}>+{(tx.cashbackUSDT||0).toFixed(4)} USDT</span>
                      <span style={{fontSize:11,color:'var(--accent-gold)'}}>⭐ {Math.round(tx.puntos||0)}</span>
                    </div>
                  </div>
                  <div className="tx-right">
                    <div className="tx-amount">{fmtBOB(tx.montoBOB)}</div>
                    <div style={{fontSize:11,color:'var(--text-gray)',marginTop:2}}>{tx.montoUSDT.toFixed(4)} USDT</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── TOTALS BAR ── */}
      <div style={{
        position:'fixed',bottom:'var(--nav-h)',left:'50%',transform:'translateX(-50%)',
        width:'100%',maxWidth:430,background:'var(--bg-dark)',
        borderTop:'1px solid var(--border)',padding:'10px 16px',zIndex:150,
      }}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:4}}>
          {[
            {lbl:'Total BOB',  val:fmtBOB(totals.bob)},
            {lbl:'Total USDT', val:totals.usdt.toFixed(2)},
            {lbl:'Cashback',   val:totals.cash.toFixed(4)+' U'},
            {lbl:'Puntos',     val:Math.round(totals.pts)+''},
          ].map(t => (
            <div key={t.lbl} style={{textAlign:'center'}}>
              <div style={{fontSize:9,color:'var(--text-gray)'}}>{t.lbl}</div>
              <div style={{fontSize:12,fontWeight:700,color:'var(--text-white)'}}>{t.val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

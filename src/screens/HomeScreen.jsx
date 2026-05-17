import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import AppHeader from '../components/AppHeader.jsx'
import { IC } from '../components/Icons.jsx'
import { LEVELS, levelProgress, fmtBOB, dateLabel } from '../utils/business.js'

const PARTNERS = [
  { name:'Hipermaxi', emoji:'🛒' },
  { name:'BoA',       emoji:'✈️' },
  { name:'Tajibos',   emoji:'🏨' },
  { name:'Cosett',    emoji:'💼' },
]

export default function HomeScreen() {
  const { userData, userTxs, setActiveTab } = useApp()
  const [progW, setProgW] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setProgW(levelProgress(userData?.totalBOB || 0)), 300)
    return () => clearTimeout(t)
  }, [userData])

  if (!userData) return (
    <div className="screen"><AppHeader showUser />
      <div className="empty-state" style={{marginTop:80}}>
        {IC.upload('#F5A623',48)}
        <p>Carga un archivo Excel en el panel Admin para ver tus datos</p>
      </div>
    </div>
  )

  const lvl     = userData.nivel
  const nextLvl = LEVELS.find(l => l.id === lvl.id + 1)
  const faltaBOB = nextLvl ? Math.max(0, nextLvl.min - userData.totalBOB) : 0

  const recent = [...userTxs].sort((a,b) => {
    const da = a.fecha+a.hora, db = b.fecha+b.hora
    return db.localeCompare(da)
  }).slice(0,5)

  const now = new Date()
  // Cashback del mes actual: comparar DD/MM/YYYY → slice(3,10) da "MM/YYYY"
  const mesActual = `${String(now.getMonth()+1).padStart(2,'0')}/${now.getFullYear()}`
  const cashbackMes = userTxs
    .filter(t => t.fecha && t.fecha.slice(3,10) === mesActual)
    .reduce((s,t) => s + (t.cashbackUSDT||0), 0)

  // Puntos de los últimos 7 días
  const weekAgo = new Date(now); weekAgo.setDate(weekAgo.getDate() - 7); weekAgo.setHours(0,0,0,0)
  const ptsSemana = userTxs.filter(t => {
    if (!t.fecha) return false
    const [d,m,y] = t.fecha.split('/')
    return new Date(+y, +m-1, +d) >= weekAgo
  }).reduce((s,t) => s + (t.puntos||0), 0)

  return (
    <div className="screen">
      <AppHeader showUser />
      <div style={{paddingTop:12}}>

        {/* ── BANNER NIVEL ── */}
        <div style={{
          background:'#F5A623', margin:'0 0 20px',
          borderRadius:8, padding:'14px 16px 12px',
        }}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
            <div>
              <div style={{fontSize:10,fontWeight:700,color:'rgba(0,0,0,.55)',letterSpacing:1,marginBottom:3}}>
                NIVEL ACTUAL
              </div>
              <div style={{fontSize:20,fontWeight:800,color:'#0D0D1A',lineHeight:1}}>
                {lvl.name.toUpperCase()}
              </div>
              <div style={{fontSize:11,color:'rgba(0,0,0,.6)',marginTop:3}}>
                Cashback {(lvl.cashback*100).toFixed(1)}% · {fmtBOB(userData.totalBOB)} gastados
              </div>
            </div>
            <div style={{
              background:'rgba(0,0,0,.22)', borderRadius:20,
              padding:'4px 10px', fontSize:13, fontWeight:700, color:'#0D0D1A',
            }}>
              {progW}%
            </div>
          </div>
          {/* barra progreso */}
          <div style={{background:'rgba(255,255,255,.35)',borderRadius:99,height:4,overflow:'hidden'}}>
            <div style={{
              height:'100%', borderRadius:99, background:'#fff',
              width:`${progW}%`, transition:'width 1.1s cubic-bezier(.4,0,.2,1)',
            }}/>
          </div>
          {nextLvl && (
            <div style={{fontSize:11,color:'rgba(0,0,0,.6)',marginTop:6}}>
              Faltan {fmtBOB(faltaBOB)} para {nextLvl.name}
            </div>
          )}
        </div>

        <div style={{padding:'0 16px'}}>

          {/* ── MÉTRICAS ── */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:0,marginBottom:24}}>
            <div>
              <div style={{fontSize:11,color:'#8888AA',marginBottom:4,fontWeight:500}}>CASHBACK MES</div>
              <div style={{display:'flex',alignItems:'baseline',gap:4}}>
                <span style={{fontSize:26,fontWeight:800,color:'#00C896',lineHeight:1}}>
                  {cashbackMes.toFixed(4)}
                </span>
                <span style={{fontSize:12,fontWeight:600,color:'#00C896'}}>USDT</span>
              </div>
              <div style={{fontSize:11,color:'#8888AA',marginTop:3}}>
                ≈ Bs. {(cashbackMes*13.21).toFixed(2)}
              </div>
            </div>
            <div style={{borderLeft:'1px solid #1E1E32',paddingLeft:16}}>
              <div style={{fontSize:11,color:'#8888AA',marginBottom:4,fontWeight:500}}>BANEXPOINTS</div>
              <div style={{display:'flex',alignItems:'baseline',gap:4}}>
                <span style={{fontSize:26,fontWeight:800,color:'#F5A623',lineHeight:1}}>
                  {Math.round(userData.totalPuntos).toLocaleString()}
                </span>
                {IC.star('#F5A623',14)}
              </div>
              <div style={{fontSize:11,color:'#8888AA',marginTop:3}}>
                +{Math.round(ptsSemana)} esta semana
              </div>
            </div>
          </div>

          {/* ── ACCESOS RÁPIDOS ── */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',marginBottom:28}}>
            {[
              {label:'Pagar QR',    icon:IC.qrIcon, tab:'qr'},
              {label:'Mi USDT',     icon:IC.usdt,   tab:'wallet'},
              {label:'Recompensas', icon:IC.gift,   tab:'rewards'},
            ].map(q => (
              <div key={q.label}
                style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,cursor:'pointer'}}
                onClick={()=>setActiveTab(q.tab)}>
                <div style={{
                  width:48,height:48,borderRadius:24,
                  background:'rgba(245,166,35,.15)',
                  display:'flex',alignItems:'center',justifyContent:'center',
                }}>
                  {q.icon('#F5A623',22)}
                </div>
                <span style={{fontSize:12,color:'#fff',fontWeight:500,textAlign:'center'}}>
                  {q.label}
                </span>
              </div>
            ))}
          </div>

          {/* ── SOCIOS ── */}
          <div style={{marginBottom:28}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
              <span style={{fontSize:14,fontWeight:700,color:'#fff'}}>Canjea tus puntos</span>
              <span style={{fontSize:12,color:'#F5A623',cursor:'pointer'}}
                onClick={()=>setActiveTab('rewards')}>Ver todo</span>
            </div>
            <div style={{
              display:'flex', gap:20, overflowX:'auto', paddingBottom:4,
              scrollbarWidth:'none', msOverflowStyle:'none',
            }}>
              {PARTNERS.map(p => (
                <div key={p.name}
                  style={{display:'flex',flexDirection:'column',alignItems:'center',gap:6,
                    cursor:'pointer',flexShrink:0}}
                  onClick={()=>setActiveTab('rewards')}>
                  <div style={{
                    width:52,height:52,borderRadius:26,
                    background:'#161625',
                    display:'flex',alignItems:'center',justifyContent:'center',
                    fontSize:22,
                  }}>
                    {p.emoji}
                  </div>
                  <span style={{fontSize:11,color:'#8888AA',whiteSpace:'nowrap'}}>{p.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── MOVIMIENTOS RECIENTES ── */}
          <div style={{marginBottom:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
              <span style={{fontSize:14,fontWeight:700,color:'#fff'}}>Movimientos recientes</span>
              <span style={{fontSize:12,color:'#F5A623',cursor:'pointer'}}
                onClick={()=>setActiveTab('history')}>Ver todo</span>
            </div>
            {recent.length === 0 ? (
              <div className="empty-state"><p>Sin movimientos aún</p></div>
            ) : (
              <div>
                {recent.map((tx,i) => {
                  const label = dateLabel(tx.fecha)
                  // fix 4: fecha + hora en la misma línea, bien visible
                  const timeStr = tx.hora ? `${label} · ${tx.hora}` : label
                  // fix 6: USDT calculado con el precio real de la fila
                  const tc = tx.precio > 0 ? tx.precio : 13.21
                  const usdtCalc = tx.montoUSDT > 0 ? tx.montoUSDT : tx.montoBOB / tc
                  return (
                    <div key={tx.cotizacion||i} style={{
                      display:'flex', alignItems:'center', gap:12,
                      padding:'12px 0',
                      borderBottom: i < recent.length-1 ? '1px solid #1E1E32' : 'none',
                    }}>
                      {/* ícono */}
                      <div style={{
                        width:40, height:40, borderRadius:12,
                        background:'rgba(29,158,117,.12)', flexShrink:0,
                        display:'flex', alignItems:'center', justifyContent:'center',
                      }}>
                        {IC.qrIcon('#1D9E75', 18)}
                      </div>

                      {/* info — fix 3: cotización sin prefijo, fix 4: hora visible */}
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{
                          fontSize:14, fontWeight:600, color:'#fff',
                          whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
                        }}>
                          {/* fix 3: mostrar solo el número/código tal como viene del Excel */}
                          COT-{tx.cotizacion}
                        </div>
                        <div style={{ fontSize:12, color:'#7a8fa6', marginTop:2 }}>
                          {timeStr}
                        </div>
                      </div>

                      {/* montos — fix 5: cashback y puntos en dos líneas, fix 6: USDT debajo de BOB */}
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div style={{ fontSize:14, fontWeight:700, color:'#fff' }}>
                          {fmtBOB(tx.montoBOB)}
                        </div>
                        {/* fix 6: USDT en gris pequeño — no compite con cashback */}
                        <div style={{ fontSize:10, color:'#7a8fa6', marginTop:1, opacity:.75 }}>
                          ≈ {usdtCalc.toFixed(2)} USDT
                        </div>
                        {/* fix 5: cashback en verde */}
                        <div style={{ fontSize:12, color:'#00C896', fontWeight:600, marginTop:3 }}>
                          +{(tx.cashbackUSDT||0).toFixed(4)} USDT
                        </div>
                        {/* fix 5: puntos en naranja */}
                        <div style={{ fontSize:11, color:'#F5A623', fontWeight:600 }}>
                          +{Math.round(tx.puntos||0).toLocaleString()} pts
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

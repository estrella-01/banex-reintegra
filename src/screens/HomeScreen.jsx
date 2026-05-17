import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import AppHeader from '../components/AppHeader.jsx'
import { IC } from '../components/Icons.jsx'
import { LEVELS, levelProgress, fmtBOB, dateLabel } from '../utils/business.js'

// ── Partner SVG avatars ────────────────────────────────────────────────────
const PARTNERS = [
  { name:'Hipermaxi', bg:'#0D2B1A', fg:'#22C55E', letter:'H' },
  { name:'BoA',       bg:'#0D1B2B', fg:'#3B82F6', letter:'B' },
  { name:'Tajibos',   bg:'#1E0D2B', fg:'#A855F7', letter:'T' },
  { name:'Cosett',    bg:'#2B0D0D', fg:'#EF4444', letter:'C' },
]

function PartnerAvatar({ partner }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:7,
      cursor:'pointer', flexShrink:0 }}>
      <div style={{
        width:52, height:52, borderRadius:26,
        background: partner.bg,
        border: '1px solid rgba(255,255,255,0.08)',
        display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        <svg width="26" height="26" viewBox="0 0 26 26">
          <circle cx="13" cy="13" r="13" fill={partner.bg}/>
          <text x="13" y="18" textAnchor="middle" fontSize="13" fontWeight="700"
            fill={partner.fg} fontFamily="Inter, sans-serif">{partner.letter}</text>
        </svg>
      </div>
      <span style={{ fontSize:11, color:'#6B7280', whiteSpace:'nowrap' }}>{partner.name}</span>
    </div>
  )
}

export default function HomeScreen() {
  const { userData, userTxs, setActiveTab, sessionId, fetchUsers } = useApp()
  const [progW,       setProgW]       = useState(0)
  const [apiCashback, setApiCashback] = useState(null)   // real cashback from server

  // Animate progress bar
  useEffect(() => {
    const t = setTimeout(() => setProgW(levelProgress(userData?.totalBOB || 0)), 300)
    return () => clearTimeout(t)
  }, [userData])

  // Fetch real cashback from server when sessionId is available
  useEffect(() => {
    if (!sessionId || !userData) return
    fetchUsers(sessionId)
      .then(users => {
        const me = users.find(u => u.usuario === userData.usuario)
        if (me) setApiCashback(me.cashbackUSDT ?? me.totalCashbackUSDT ?? null)
      })
      .catch(() => {})
  }, [sessionId, userData?.usuario])

  if (!userData) return (
    <div className="screen"><AppHeader showUser />
      <div className="empty-state" style={{ marginTop:80 }}>
        {IC.upload('#F5A623', 48)}
        <p>Carga un archivo Excel en el panel Admin para ver tus datos</p>
      </div>
    </div>
  )

  const lvl      = userData.nivel
  const nextLvl  = LEVELS.find(l => l.id === lvl.id + 1)
  const faltaBOB = nextLvl ? Math.max(0, nextLvl.min - userData.totalBOB) : 0

  const recent = [...userTxs].sort((a,b) =>
    (b.fecha+b.hora).localeCompare(a.fecha+a.hora)
  ).slice(0, 5)

  const now = new Date()
  const mesActual = `${String(now.getMonth()+1).padStart(2,'0')}/${now.getFullYear()}`

  // Cashback: prefer server value, fall back to local calculation
  const cashbackMes = apiCashback !== null
    ? apiCashback
    : userTxs
        .filter(t => t.fecha?.slice(3,10) === mesActual)
        .reduce((s,t) => s + (t.cashbackUSDT||0), 0)

  // Weekly points from real transaction dates
  const weekAgo = new Date(now); weekAgo.setDate(weekAgo.getDate() - 7); weekAgo.setHours(0,0,0,0)
  const ptsSemana = userTxs.filter(t => {
    if (!t.fecha) return false
    const [d,m,y] = t.fecha.split('/')
    return new Date(+y, +m-1, +d) >= weekAgo
  }).reduce((s,t) => s + (t.puntos||0), 0)

  const totalPuntos = userData.totalPuntos ?? userData.puntos ?? 0

  return (
    <div className="screen">
      <AppHeader showUser />
      <div style={{ paddingTop:12 }}>

        {/* ── LEVEL CARD ── */}
        <div style={{ margin:'0 16px 20px' }}>
          <div style={{
            background:'linear-gradient(135deg, #F5A623 0%, #E8860A 100%)',
            borderRadius:20, padding:'18px 18px 16px',
            position:'relative', overflow:'hidden',
          }}>
            {/* dot pattern overlay */}
            <div style={{
              position:'absolute', inset:0, pointerEvents:'none',
              backgroundImage:'radial-gradient(circle, rgba(255,255,255,.06) 1px, transparent 1px)',
              backgroundSize:'16px 16px',
            }}/>
            <div style={{ position:'relative', zIndex:1 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                <div>
                  <div style={{ fontSize:10, fontWeight:600, color:'rgba(0,0,0,.5)', letterSpacing:1.2, marginBottom:4 }}>
                    NIVEL ACTUAL
                  </div>
                  <div style={{ fontSize:22, fontWeight:800, color:'#0A0A0F', lineHeight:1, letterSpacing:'-0.5px' }}>
                    {lvl.id === 3 ? '👑 ' : lvl.id === 2 ? '🥈 ' : '🥉 '}{lvl.name.toUpperCase()}
                  </div>
                  <div style={{ fontSize:11, color:'rgba(0,0,0,.55)', marginTop:4 }}>
                    Cashback {(lvl.cashback*100).toFixed(1)}% · {fmtBOB(userData.totalBOB)} gastados
                  </div>
                </div>
                {/* 100% pill */}
                <div style={{
                  background:'rgba(255,255,255,.9)', borderRadius:20,
                  padding:'4px 10px', fontSize:12, fontWeight:700, color:'#E8860A',
                  letterSpacing:'-0.2px',
                }}>
                  {progW}%
                </div>
              </div>
              {/* progress bar */}
              <div style={{ background:'rgba(0,0,0,.15)', borderRadius:99, height:5, overflow:'hidden' }}>
                <div style={{
                  height:'100%', borderRadius:99, background:'rgba(255,255,255,.85)',
                  width:`${progW}%`, transition:'width 1.1s cubic-bezier(.4,0,.2,1)',
                }}/>
              </div>
              {nextLvl && (
                <div style={{ fontSize:11, color:'rgba(0,0,0,.5)', marginTop:6 }}>
                  Faltan {fmtBOB(faltaBOB)} para {nextLvl.name}
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ padding:'0 16px' }}>

          {/* ── METRICS ── */}
          <div style={{
            display:'grid', gridTemplateColumns:'1fr 1fr', gap:0,
            marginBottom:24, background:'var(--bg-card)',
            borderRadius:16, border:'1px solid var(--border)', padding:'16px',
          }}>
            <div>
              <div style={{ fontSize:10, color:'#6B7280', marginBottom:5, fontWeight:600, letterSpacing:.8 }}>
                CASHBACK MES
              </div>
              <div style={{ display:'flex', alignItems:'baseline', gap:4 }}>
                <span style={{ fontSize:24, fontWeight:800, color:'#00C896', lineHeight:1, letterSpacing:'-1px' }}>
                  {cashbackMes.toFixed(4)}
                </span>
                <span style={{ fontSize:11, fontWeight:600, color:'#00C896' }}>USDT</span>
              </div>
              <div style={{ fontSize:11, color:'#6B7280', marginTop:3 }}>
                ≈ Bs. {(cashbackMes * 13.21).toFixed(2)}
              </div>
            </div>
            <div style={{ borderLeft:'1px solid var(--border)', paddingLeft:16 }}>
              <div style={{ fontSize:10, color:'#6B7280', marginBottom:5, fontWeight:600, letterSpacing:.8 }}>
                BANEXPOINTS
              </div>
              <div style={{ display:'flex', alignItems:'baseline', gap:4 }}>
                <span style={{ fontSize:24, fontWeight:800, color:'#F5A623', lineHeight:1, letterSpacing:'-1px' }}>
                  {Math.round(totalPuntos).toLocaleString()}
                </span>
                {IC.star('#F5A623', 13)}
              </div>
              <div style={{ fontSize:11, color:'#6B7280', marginTop:3 }}>
                +{Math.round(ptsSemana).toLocaleString()} esta semana
              </div>
            </div>
          </div>

          {/* ── QUICK ACTIONS ── */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', marginBottom:28 }}>
            {[
              { label:'Pagar QR',    icon:IC.qrIcon, tab:'qr'      },
              { label:'Mi USDT',     icon:IC.usdt,   tab:'wallet'  },
              { label:'Recompensas', icon:IC.gift,   tab:'rewards' },
            ].map(q => (
              <div key={q.label}
                style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, cursor:'pointer' }}
                onClick={() => setActiveTab(q.tab)}>
                <div style={{
                  width:48, height:48, borderRadius:14,
                  background:'rgba(245,166,35,.10)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                }}>
                  {q.icon('#F5A623', 22)}
                </div>
                <span style={{ fontSize:12, color:'#fff', fontWeight:500, textAlign:'center' }}>
                  {q.label}
                </span>
              </div>
            ))}
          </div>

          {/* ── PARTNERS ── */}
          <div style={{ marginBottom:28 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <span style={{ fontSize:14, fontWeight:700, color:'#fff', letterSpacing:'-.2px' }}>Canjea tus puntos</span>
              <span style={{ fontSize:12, color:'#F5A623', cursor:'pointer', fontWeight:500 }}
                onClick={() => setActiveTab('rewards')}>Ver todo</span>
            </div>
            <div style={{
              display:'flex', gap:20, overflowX:'auto', paddingBottom:4,
              scrollbarWidth:'none', msOverflowStyle:'none',
            }}>
              {PARTNERS.map(p => (
                <div key={p.name} onClick={() => setActiveTab('rewards')}>
                  <PartnerAvatar partner={p} />
                </div>
              ))}
            </div>
          </div>

          {/* ── RECENT MOVEMENTS ── */}
          <div style={{ marginBottom:16 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <span style={{ fontSize:14, fontWeight:700, color:'#fff', letterSpacing:'-.2px' }}>Movimientos recientes</span>
              <span style={{ fontSize:12, color:'#F5A623', cursor:'pointer', fontWeight:500 }}
                onClick={() => setActiveTab('history')}>Ver todo</span>
            </div>

            {recent.length === 0 ? (
              <div className="empty-state"><p>Sin movimientos aún</p></div>
            ) : (
              <div>
                {recent.map((tx, i) => {
                  const label   = dateLabel(tx.fecha)
                  const timeStr = tx.hora ? `${label} · ${tx.hora}` : label
                  const tc      = tx.precio > 0 ? tx.precio : 13.21
                  const usdtVal = tx.montoUSDT > 0 ? tx.montoUSDT : tx.montoBOB / tc
                  return (
                    <div key={tx.cotizacion||i} style={{
                      display:'flex', alignItems:'center', gap:12,
                      padding:'13px 0',
                      borderBottom: i < recent.length-1 ? '1px solid rgba(255,255,255,.06)' : 'none',
                    }}>
                      {/* QR icon circle */}
                      <div style={{
                        width:40, height:40, borderRadius:12,
                        background:'#1E1E2E', flexShrink:0,
                        display:'flex', alignItems:'center', justifyContent:'center',
                      }}>
                        {IC.qrIcon('#F5A623', 18)}
                      </div>

                      {/* center: COT number + date */}
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{
                          fontSize:14, fontWeight:600, color:'#fff',
                          whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
                          letterSpacing:'-.1px',
                        }}>
                          COT-{tx.cotizacion}
                        </div>
                        <div style={{ fontSize:12, color:'#6B7280', marginTop:2 }}>
                          {timeStr}
                        </div>
                      </div>

                      {/* right: BOB + USDT cashback + points */}
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div style={{ fontSize:14, fontWeight:700, color:'#fff', letterSpacing:'-.2px' }}>
                          {fmtBOB(tx.montoBOB)}
                        </div>
                        <div style={{ fontSize:11, color:'#00C896', fontWeight:600, marginTop:2 }}>
                          +{(tx.cashbackUSDT||0).toFixed(4)} USDT
                        </div>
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

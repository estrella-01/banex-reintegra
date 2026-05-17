import { useState, useEffect } from 'react'
import AppHeader from '../components/AppHeader.jsx'
import { useApp } from '../context/AppContext.jsx'

const STORAGE_KEY = 'banex_ai_perfil'

// Ã¢â€â‚¬Ã¢â€â‚¬ Profile selection modal Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function ProfileModal({ onSelect }) {
  const cards = [
    {
      id: 'principiante',
      emoji: 'Ã°Å¸Å’Â±',
      title: 'Principiante',
      desc: 'Explicaciones simples, consejos paso a paso y lenguaje claro sin tecnicismos.',
    },
    {
      id: 'experto',
      emoji: 'Ã¢Å¡Â¡',
      title: 'Experto',
      desc: 'AnÃƒÂ¡lisis detallado, mÃƒÂ©tricas avanzadas y terminologÃƒÂ­a financiera completa.',
    },
  ]

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,.75)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      zIndex: 500,
    }}>
      <div style={{
        background: '#13131A',
        borderRadius: '20px 20px 0 0',
        padding: '28px 20px 44px',
        width: '100%', maxWidth: 430,
        border: '1px solid rgba(255,255,255,.06)',
        borderBottom: 'none',
      }}>
        {/* handle */}
        <div style={{
          width: 36, height: 4, borderRadius: 2,
          background: 'rgba(255,255,255,.12)', margin: '0 auto 24px',
        }}/>

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 22, marginBottom: 8 }}>Ã°Å¸Â¤â€“</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#fff', letterSpacing: '-.3px' }}>
            Ã‚Â¿CuÃƒÂ¡l es tu perfil?
          </div>
          <div style={{ fontSize: 13, color: '#6B7280', marginTop: 6, lineHeight: 1.5 }}>
            Personalizamos el anÃƒÂ¡lisis segÃƒÂºn tu nivel de experiencia.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {cards.map(c => (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              style={{
                background: '#1A1A24',
                border: '1px solid rgba(255,255,255,.08)',
                borderRadius: 16,
                padding: '16px 18px',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 14,
                textAlign: 'left',
                transition: 'border-color .15s',
                width: '100%',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(245,166,35,.4)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,.08)'}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                background: 'rgba(245,166,35,.10)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22,
              }}>
                {c.emoji}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: '-.2px' }}>
                  {c.title}
                </div>
                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 3, lineHeight: 1.5 }}>
                  {c.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬ Modo Principiante Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
const PRICE_DATA = [
  { day:'Lun', price:13.05 },
  { day:'Mar', price:13.18 },
  { day:'MiÃƒÂ©', price:12.97 },
  { day:'Jue', price:13.31 },
  { day:'Vie', price:13.44 },
  { day:'SÃƒÂ¡b', price:13.28 },
  { day:'Hoy', price:13.21 },
]

function MiniLineChart() {
  const W = 280, H = 72, PAD = 8
  const prices = PRICE_DATA.map(d => d.price)
  const min = Math.min(...prices) - 0.05
  const max = Math.max(...prices) + 0.05
  const xStep = (W - PAD * 2) / (prices.length - 1)
  const yScale = v => H - PAD - ((v - min) / (max - min)) * (H - PAD * 2)

  const pts = prices.map((p, i) => [PAD + i * xStep, yScale(p)])
  const polyline = pts.map(([x, y]) => `${x},${y}`).join(' ')

  // filled area path
  const area = [
    `M ${pts[0][0]},${H}`,
    ...pts.map(([x, y]) => `L ${x},${y}`),
    `L ${pts[pts.length-1][0]},${H}`,
    'Z',
  ].join(' ')

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg width={W} height={H} style={{ display: 'block', margin: '0 auto' }}>
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#F5A623" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#F5A623" stopOpacity="0"    />
          </linearGradient>
        </defs>
        {/* area fill */}
        <path d={area} fill="url(#chartGrad)" />
        {/* line */}
        <polyline points={polyline} fill="none" stroke="#F5A623" strokeWidth="2"
          strokeLinejoin="round" strokeLinecap="round" />
        {/* last dot */}
        <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]}
          r="4" fill="#F5A623" />
        {/* day labels */}
        {PRICE_DATA.map((d, i) => (
          <text key={d.day} x={PAD + i * xStep} y={H - 1}
            textAnchor="middle" fontSize="8" fill="#6B7280"
            fontFamily="Inter, sans-serif">
            {d.day}
          </text>
        ))}
      </svg>
    </div>
  )
}

function ModoPrincipiante() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>

      {/* Signal card */}
      <div style={{
        background: 'linear-gradient(135deg, #0D2B1A 0%, #0A2016 100%)',
        borderRadius: 20, padding: '20px 18px',
        border: '1px solid rgba(34,197,94,.18)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'radial-gradient(circle, rgba(34,197,94,.05) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}/>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 14,
              background: 'rgba(34,197,94,.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22,
            }}>Ã°Å¸Å¸Â¢</div>
            <div>
              <div style={{ fontSize: 11, color: 'rgba(34,197,94,.7)', fontWeight: 600,
                letterSpacing: 1, marginBottom: 2 }}>SEÃƒâ€˜AL DE MERCADO</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#22C55E',
                letterSpacing: '-.5px', lineHeight: 1 }}>Comprar ahora</div>
            </div>
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
            gap: 8,
          }}>
            {[
              { lbl: 'Confianza',          val: '84%',         color: '#22C55E' },
              { lbl: 'Riesgo',             val: 'Bajo',        color: '#F5A623' },
              { lbl: 'Ganancia estimada',  val: 'Bs. 90Ã¢â‚¬â€œ140',  color: '#fff'    },
            ].map(item => (
              <div key={item.lbl} style={{
                background: 'rgba(0,0,0,.25)', borderRadius: 12, padding: '10px 8px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,.4)', fontWeight: 600,
                  letterSpacing: .6, marginBottom: 4 }}>{item.lbl.toUpperCase()}</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: item.color,
                  letterSpacing: '-.3px' }}>{item.val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Current price + chart */}
      <div style={{
        background: '#13131A', borderRadius: 16, padding: '16px 16px 12px',
        border: '1px solid rgba(255,255,255,.06)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between',
          alignItems: 'flex-start', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600,
              letterSpacing: .8, marginBottom: 4 }}>PRECIO ACTUAL</div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#fff',
              letterSpacing: '-1px', lineHeight: 1 }}>Bs. 13.21</div>
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 3 }}>1 USDT</div>
          </div>
          <div style={{
            background: 'rgba(34,197,94,.12)', borderRadius: 10,
            padding: '4px 10px', fontSize: 12, fontWeight: 700, color: '#22C55E',
          }}>+1.23%</div>
        </div>
        <MiniLineChart />
        <div style={{ display: 'flex', justifyContent: 'space-between',
          marginTop: 8, paddingTop: 8,
          borderTop: '1px solid rgba(255,255,255,.04)' }}>
          <span style={{ fontSize: 10, color: '#6B7280' }}>MÃƒÂ­n 7d: Bs. 12.97</span>
          <span style={{ fontSize: 10, color: '#6B7280' }}>MÃƒÂ¡x 7d: Bs. 13.44</span>
        </div>
      </div>

      {/* XP progress */}
      <div style={{
        background: '#13131A', borderRadius: 16, padding: '16px',
        border: '1px solid rgba(255,255,255,.06)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff',
              letterSpacing: '-.1px' }}>Nivel Principiante</div>
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>
              Sigue aprendiendo para desbloquear Experto
            </div>
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#F5A623' }}>
            340<span style={{ fontSize: 10, color: '#6B7280', fontWeight: 500 }}>/500 XP</span>
          </div>
        </div>
        {/* bar */}
        <div style={{ background: 'rgba(255,255,255,.07)', borderRadius: 99,
          height: 8, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 99, width: '68%',
            background: 'linear-gradient(90deg, #F5A623, #E8860A)',
            transition: 'width 1s cubic-bezier(.4,0,.2,1)',
          }}/>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between',
          marginTop: 6 }}>
          <span style={{ fontSize: 10, color: '#6B7280' }}>0 XP</span>
          <span style={{ fontSize: 10, color: '#6B7280' }}>500 XP</span>
        </div>
      </div>

      {/* EvoluciÃƒÂ³n Ã¢â‚¬â€ Principiante */}
      <div style={{
        background: '#13131A', borderRadius: 16, padding: '18px',
        border: '1px solid rgba(255,255,255,.06)',
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#fff',
          letterSpacing: '-.2px', marginBottom: 14 }}>
          Tu progreso hacia Experto
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {[
            { icon:'Ã¢Å“â€¦', label:'Decisiones tomadas',    detail:'16/20 buenas',      locked:false },
            { icon:'Ã¢Å“â€¦', label:'Conceptos aprendidos',  detail:'8/10',              locked:false },
            { icon:'Ã°Å¸â€â€™', label:'Simulador completado',  detail:'2/5 prÃƒÂ¡cticas',     locked:true  },
            { icon:'Ã°Å¸â€â€™', label:'GestiÃƒÂ³n de riesgo',     detail:'En progreso',       locked:true  },
          ].map((item, i, arr) => (
            <div key={item.label} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 0',
              borderBottom: i < arr.length - 1 ? '1px solid rgba(255,255,255,.04)' : 'none',
            }}>
              <span style={{ fontSize: 16, flexShrink: 0, width: 22,
                textAlign: 'center' }}>{item.icon}</span>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 13, color: item.locked ? '#4B5563' : '#fff',
                  fontWeight: 500 }}>{item.label}</span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 600,
                color: item.locked ? '#4B5563' : '#22C55E',
                flexShrink: 0 }}>{item.detail}</span>
            </div>
          ))}
        </div>
        <div style={{
          marginTop: 14, padding: '10px 14px', borderRadius: 10,
          background: 'rgba(245,166,35,.08)', border: '1px solid rgba(245,166,35,.15)',
          fontSize: 12, fontWeight: 600, color: '#F5A623', lineHeight: 1.5,
        }}>
          Ã‚Â¡Te faltan 160 XP para desbloquear Modo Experto!
        </div>
        <button style={{
          width: '100%', marginTop: 12, padding: '12px', borderRadius: 12,
          border: '1px solid rgba(245,166,35,.5)', background: 'transparent',
          color: '#F5A623', fontSize: 13, fontWeight: 700, cursor: 'pointer',
          fontFamily: 'Inter, sans-serif', letterSpacing: '-.1px',
        }}>
          Ã°Å¸Å½Â® Practicar con simulador
        </button>
      </div>

      {/* Evolucion Principiante */}
      <div style={{ background:"#13131A", borderRadius:16, padding:"16px", border:"1px solid rgba(255,255,255,.06)", marginBottom:0 }}>
        <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:12 }}>Tu progreso hacia Experto</div>
        {[{i:"ok",l:"Decisiones tomadas",d:"16/20 buenas"},{i:"ok",l:"Conceptos aprendidos",d:"8/10"},{i:"lock",l:"Simulador completado",d:"2/5 practicas"},{i:"lock",l:"Gestion de riesgo",d:"En progreso"}].map((x,idx)=>(
          <div key={idx} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 0", borderBottom:idx<3?"1px solid rgba(255,255,255,.04)":"none" }}>
            <span style={{ fontSize:15 }}>{x.i==="ok"?"âœ…":"ðŸ”’"}</span>
            <span style={{ flex:1, fontSize:13, color:x.i==="lock"?"#4B5563":"#fff" }}>{x.l}</span>
            <span style={{ fontSize:12, fontWeight:600, color:x.i==="lock"?"#4B5563":"#22C55E" }}>{x.d}</span>
          </div>
        ))}
        <div style={{ marginTop:12, padding:"9px 12px", borderRadius:10, background:"rgba(245,166,35,.08)", fontSize:12, fontWeight:600, color:"#F5A623" }}>
          Â¡Te faltan 160 XP para desbloquear Modo Experto!</div>
        <button style={{ width:"100%", marginTop:10, padding:"11px", borderRadius:12, border:"1px solid rgba(245,166,35,.5)", background:"transparent", color:"#F5A623", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"Inter,sans-serif" }}>
          ðŸŽ® Practicar con simulador</button>
      </div>
      {/* CTA button */}
      <button style={{
        width: '100%', padding: '14px', borderRadius: 14, border: 'none',
        background: 'linear-gradient(135deg, #F5A623, #E8860A)',
        color: '#0A0A0F', fontSize: 14, fontWeight: 800,
        cursor: 'pointer', letterSpacing: '-.2px',
        fontFamily: 'Inter, sans-serif',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      }}>
        Ã°Å¸â€œË† Ver anÃƒÂ¡lisis completo
      </button>

    </div>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬ Modo Experto Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function ModoExperto() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>

      {/* Opportunity alert card */}
      <div style={{
        background: '#13131A', borderRadius: 20, padding: '20px 18px',
        border: '1px solid rgba(245,166,35,.35)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* subtle diagonal stripe overlay */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'repeating-linear-gradient(135deg, rgba(245,166,35,.03) 0px, rgba(245,166,35,.03) 1px, transparent 1px, transparent 12px)',
        }}/>
        <div style={{ position: 'relative', zIndex: 1 }}>

          {/* header row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 14,
                background: 'rgba(245,166,35,.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20,
              }}>Ã°Å¸Å¡Â¨</div>
              <div>
                <div style={{ fontSize: 10, color: '#F5A623', fontWeight: 600,
                  letterSpacing: 1, marginBottom: 2 }}>OPORTUNIDAD DETECTADA</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#fff',
                  letterSpacing: '-.3px', lineHeight: 1 }}>Arbitraje USDT/BOB</div>
              </div>
            </div>
            {/* risk badge */}
            <div style={{
              background: 'rgba(234,179,8,.12)', border: '1px solid rgba(234,179,8,.3)',
              borderRadius: 10, padding: '4px 10px',
              fontSize: 11, fontWeight: 700, color: '#EAB308',
            }}>
              Ã¢Å¡Â  Riesgo Moderado
            </div>
          </div>

          {/* buy Ã¢â€ â€™ sell arrow row */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16,
            background: 'rgba(0,0,0,.3)', borderRadius: 14, padding: '14px 16px',
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600,
                letterSpacing: .8, marginBottom: 3 }}>COMPRAR</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#22C55E',
                letterSpacing: '-1px' }}>Bs. 14.12</div>
            </div>
            {/* arrow */}
            <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 2 }}>
              <svg width="28" height="16" viewBox="0 0 28 16" fill="none">
                <path d="M2 8h22M18 3l6 5-6 5" stroke="#F5A623" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span style={{ fontSize: 9, color: '#F5A623', fontWeight: 700 }}>+2.4%</span>
            </div>
            <div style={{ flex: 1, textAlign: 'right' }}>
              <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600,
                letterSpacing: .8, marginBottom: 3 }}>VENDER</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#F5A623',
                letterSpacing: '-1px' }}>Bs. 14.49</div>
            </div>
          </div>

          {/* stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
            {[
              { lbl: 'Ganancia neta',      val: '2.4%',    color: '#22C55E' },
              { lbl: 'ComisiÃƒÂ³n est.',      val: 'Bs. 16',  color: '#9CA3AF' },
              { lbl: 'Tiempo estimado',    val: '~8 min',  color: '#fff'    },
            ].map(item => (
              <div key={item.lbl} style={{
                background: 'rgba(255,255,255,.04)', borderRadius: 12,
                padding: '10px 8px', textAlign: 'center',
              }}>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,.35)', fontWeight: 600,
                  letterSpacing: .5, marginBottom: 4 }}>{item.lbl.toUpperCase()}</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: item.color,
                  letterSpacing: '-.3px' }}>{item.val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monitoring card */}
      <div style={{
        background: '#13131A', borderRadius: 16, padding: '16px 18px',
        border: '1px solid rgba(255,255,255,.06)',
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12, flexShrink: 0,
          background: 'rgba(255,255,255,.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
        }}>Ã°Å¸â€œÅ </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#9CA3AF',
            letterSpacing: '-.1px' }}>
            Monitoreando mercado...
          </div>
          <div style={{ fontSize: 12, color: '#4B5563', marginTop: 2 }}>
            Sin oportunidades adicionales
          </div>
        </div>
        {/* pulsing dot */}
        <div style={{ position: 'relative', width: 10, height: 10, flexShrink: 0 }}>
          <div style={{
            width: 10, height: 10, borderRadius: '50%',
            background: '#F5A623', opacity: .9,
          }}/>
        </div>
      </div>

      {/* XP progress */}
      <div style={{
        background: '#13131A', borderRadius: 16, padding: '16px',
        border: '1px solid rgba(255,255,255,.06)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff',
              letterSpacing: '-.1px' }}>Nivel Experto</div>
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>
              180 XP para desbloquear Maestro
            </div>
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#F5A623' }}>
            820<span style={{ fontSize: 10, color: '#6B7280', fontWeight: 500 }}>/1000 XP</span>
          </div>
        </div>
        <div style={{ background: 'rgba(255,255,255,.07)', borderRadius: 99,
          height: 8, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 99, width: '82%',
            background: 'linear-gradient(90deg, #F5A623, #E8860A)',
            transition: 'width 1s cubic-bezier(.4,0,.2,1)',
          }}/>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          <span style={{ fontSize: 10, color: '#6B7280' }}>0 XP</span>
          <span style={{ fontSize: 10, color: '#6B7280' }}>1000 XP</span>
        </div>
      </div>

      {/* Evolucion Experto */}
      <div style={{ background:"#13131A", borderRadius:16, padding:"16px", border:"1px solid rgba(255,255,255,.06)", marginBottom:0 }}>
        <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:10 }}>Tu nivel de maestria</div>
        <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:"rgba(245,166,35,.10)", borderRadius:20, padding:"4px 12px", fontSize:12, fontWeight:700, color:"#F5A623", marginBottom:12 }}>ðŸ† Trader Avanzado</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:12 }}>
          {[{l:"Operaciones",v:"23 exitosas",c:"#22C55E"},{l:"Precision",v:"89%",c:"#F5A623"},{l:"Ganado",v:"Bs. 1,240",c:"#fff"}].map(s=>(
            <div key={s.l} style={{ background:"rgba(255,255,255,.04)", borderRadius:12, padding:"10px 6px", textAlign:"center" }}>
              <div style={{ fontSize:9, color:"#6B7280", fontWeight:600, letterSpacing:.6, marginBottom:3 }}>{s.l.toUpperCase()}</div>
              <div style={{ fontSize:13, fontWeight:800, color:s.c }}>{s.v}</div>
            </div>
          ))}
        </div>
        <div style={{ padding:"9px 12px", borderRadius:10, background:"rgba(0,200,150,.08)", fontSize:12, fontWeight:600, color:"#00C896" }}>
          Â¡Estas en el top 10% de usuarios!</div>
      </div>
      {/* CTA button */}
      <button style={{
        width: '100%', padding: '14px', borderRadius: 14, border: 'none',
        background: 'linear-gradient(135deg, #F5A623, #E8860A)',
        color: '#0A0A0F', fontSize: 14, fontWeight: 800,
        cursor: 'pointer', letterSpacing: '-.2px',
        fontFamily: 'Inter, sans-serif',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      }}>
        Ã°Å¸â€œâ€¹ Ver historial de arbitraje
      </button>

    </div>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬ Placeholder insight cards Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function InsightCard({ emoji, title, value, sub, color }) {
  return (
    <div style={{
      background: '#13131A', borderRadius: 16, padding: '16px',
      border: '1px solid rgba(255,255,255,.06)',
    }}>
      <div style={{ fontSize: 20, marginBottom: 8 }}>{emoji}</div>
      <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600, letterSpacing: .8, marginBottom: 4 }}>
        {title.toUpperCase()}
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, color: color || '#fff', letterSpacing: '-1px' }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 11, color: '#6B7280', marginTop: 3 }}>{sub}</div>}
    </div>
  )
}

// Ã¢â€â‚¬Ã¢â€â‚¬ Main screen Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export default function SmartAIScreen() {
  const { userData, userTxs } = useApp()
  const [perfil,     setPerfil]     = useState(() => localStorage.getItem(STORAGE_KEY))
  const [showModal,  setShowModal]  = useState(() => !localStorage.getItem(STORAGE_KEY))

  function selectPerfil(id) {
    localStorage.setItem(STORAGE_KEY, id)
    setPerfil(id)
    setShowModal(false)
  }

  function changePerfil() {
    setShowModal(true)
  }

  // Basic derived stats for the insight cards
  const totalBOB   = userData?.totalBOB  ?? 0
  const cashUSDT   = userData?.totalCashbackUSDT ?? userData?.cashbackUSDT ?? 0
  const totalPuntos = userData?.totalPuntos ?? userData?.puntos ?? 0
  const txCount    = userTxs.length
  const avgBOB     = txCount > 0 ? totalBOB / txCount : 0
  const nivel      = userData?.nivel?.name ?? userData?.nivel ?? 'Ã¢â‚¬â€'

  const isExperto  = perfil === 'experto'

  return (
    <div className="screen">
      <AppHeader title="SmartAI" />

      {showModal && <ProfileModal onSelect={selectPerfil} />}

      <div className="screen-pad" style={{ paddingTop: 16 }}>

        {/* Ã¢â€â‚¬Ã¢â€â‚¬ Top bar: perfil badge + change button Ã¢â€â‚¬Ã¢â€â‚¬ */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              background: 'rgba(245,166,35,.10)', borderRadius: 20,
              padding: '4px 12px', fontSize: 12, fontWeight: 600, color: '#F5A623',
            }}>
              {perfil === 'experto' ? 'Ã¢Å¡Â¡ Experto' : perfil === 'principiante' ? 'Ã°Å¸Å’Â± Principiante' : 'Ã¢â‚¬â€ Sin perfil'}
            </div>
          </div>
          <button
            onClick={changePerfil}
            style={{
              background: 'transparent', border: '1px solid rgba(255,255,255,.10)',
              borderRadius: 10, padding: '5px 12px', fontSize: 11, fontWeight: 600,
              color: '#9CA3AF', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}
          >
            Cambiar perfil
          </button>
        </div>

        {/* Ã¢â€â‚¬Ã¢â€â‚¬ Hero banner Ã¢â€â‚¬Ã¢â€â‚¬ */}
        <div style={{
          background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)',
          borderRadius: 20, padding: '20px 18px', marginBottom: 20,
          border: '1px solid rgba(255,255,255,.06)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            backgroundImage: 'radial-gradient(circle, rgba(245,166,35,.05) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}/>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>Ã°Å¸Â¤â€“</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#fff', letterSpacing: '-.3px', marginBottom: 6 }}>
              AnÃƒÂ¡lisis inteligente
            </div>
            <div style={{ fontSize: 13, color: '#9CA3AF', lineHeight: 1.6 }}>
              {isExperto
                ? 'Visualiza mÃƒÂ©tricas avanzadas, tendencias de cashback y optimizaciÃƒÂ³n de nivel basadas en tus transacciones reales.'
                : 'Te ayudamos a entender tus gastos, cuÃƒÂ¡nto cashback ganaste y cÃƒÂ³mo subir de nivel de forma sencilla.'}
            </div>
          </div>
        </div>

        {/* Ã¢â€â‚¬Ã¢â€â‚¬ Insight grid Ã¢â€â‚¬Ã¢â€â‚¬ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
          <InsightCard
            emoji="Ã°Å¸â€™Â°" title="Cashback total"
            value={`${cashUSDT.toFixed(isExperto ? 4 : 2)} USDT`}
            sub={isExperto ? `Ã¢â€°Ë† Bs. ${(cashUSDT * 13.21).toFixed(2)}` : 'en tu cuenta'}
            color="#00C896"
          />
          <InsightCard
            emoji="Ã¢Â­Â" title="BanexPoints"
            value={Math.round(totalPuntos).toLocaleString()}
            sub="puntos acumulados"
            color="#F5A623"
          />
          <InsightCard
            emoji="Ã°Å¸Ââ€ " title="Nivel actual"
            value={nivel}
            sub={isExperto ? `${totalBOB.toFixed(2)} BOB gastados` : 'sigue comprando para subir'}
            color="#fff"
          />
          <InsightCard
            emoji="Ã°Å¸â€œÅ " title={isExperto ? 'Ticket promedio' : 'Pagos realizados'}
            value={isExperto ? `Bs. ${avgBOB.toFixed(2)}` : txCount}
            sub={isExperto ? `sobre ${txCount} transacciones` : 'transacciones completadas'}
            color="#9CA3AF"
          />
        </div>

        {/* Ã¢â€â‚¬Ã¢â€â‚¬ Principiante view Ã¢â€â‚¬Ã¢â€â‚¬ */}
        {perfil === 'principiante' && <ModoPrincipiante />}

        {/* Ã¢â€â‚¬Ã¢â€â‚¬ Experto view Ã¢â€â‚¬Ã¢â€â‚¬ */}
        {perfil === 'experto' && <ModoExperto />}

        {/* Ã¢â€â‚¬Ã¢â€â‚¬ Coming soon section Ã¢â€â‚¬Ã¢â€â‚¬ */}
        <div style={{
          background: '#13131A', borderRadius: 16, padding: '18px',
          border: '1px solid rgba(255,255,255,.06)',
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 14, letterSpacing: '-.1px' }}>
            PrÃƒÂ³ximamente
          </div>
          {[
            { emoji:'Ã°Å¸â€œË†', label:'ProyecciÃƒÂ³n de cashback mensual' },
            { emoji:'Ã°Å¸Å½Â¯', label:'Recomendaciones para subir de nivel' },
            { emoji:'Ã°Å¸â€â€', label:'Alertas de oportunidades de puntos' },
            { emoji:'Ã°Å¸Â¤Â', label:'Comparativa con usuarios similares' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 0',
              borderBottom: i < 3 ? '1px solid rgba(255,255,255,.04)' : 'none',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                background: 'rgba(255,255,255,.04)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16,
              }}>
                {item.emoji}
              </div>
              <div style={{ fontSize: 13, color: '#6B7280', flex: 1 }}>{item.label}</div>
              <div style={{
                fontSize: 10, fontWeight: 600, color: '#F5A623',
                background: 'rgba(245,166,35,.08)', borderRadius: 6, padding: '2px 7px',
              }}>
                Pronto
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

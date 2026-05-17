import { useApp } from '../context/AppContext.jsx'
import AppHeader from '../components/AppHeader.jsx'
import { IC } from '../components/Icons.jsx'

const REWARDS = [
  {
    id:1, partner:'Hipermaxi', cat:'Comida & Supermercado', emoji:'🛒',
    bg:'#0f2a1a', desc:'Descuento de Bs. 50 en tu próxima compra en cualquier sucursal Hipermaxi.',
    pts:500, value:'Bs. 50 en compras',
  },
  {
    id:2, partner:'BoA', cat:'Vuelos Nacionales', emoji:'✈️',
    bg:'#0f1a2a', desc:'Descuento especial en tu próximo vuelo nacional con Boliviana de Aviación.',
    pts:2000, value:'Descuento en vuelo',
  },
  {
    id:3, partner:'Los Tajibos', cat:'Hotelería', emoji:'🏨',
    bg:'#1a0f2a', desc:'Una noche gratis en habitación estándar en Hotel Los Tajibos Santa Cruz.',
    pts:1500, value:'1 noche de hotel',
  },
  {
    id:4, partner:'Cosett', cat:'Servicios', emoji:'💼',
    bg:'#2a1a0f', desc:'Un servicio gratuito a elección en la red de servicios Cosett.',
    pts:800, value:'Servicio gratis',
  },
]

export default function RewardsScreen() {
  const { userData } = useApp()
  const pts = Math.round(userData?.totalPuntos || 0)

  return (
    <div className="screen">
      <AppHeader title="Premios" />
      <div className="screen-pad" style={{paddingTop:12}}>

        {/* ── SALDO PUNTOS ── */}
        <div className="card-teal fade-in" style={{marginBottom:16,textAlign:'center',padding:'20px 16px'}}>
          <div style={{fontSize:12,opacity:.85,marginBottom:4}}>TUS BANEXPOINTS</div>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
            {IC.star('#fff',28)}
            <span style={{fontSize:40,fontWeight:900,letterSpacing:'-1px'}}>{pts.toLocaleString()}</span>
          </div>
          <div style={{fontSize:13,opacity:.8,marginTop:4}}>puntos disponibles para canjear</div>
        </div>

        {/* ── REWARDS ── */}
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {REWARDS.map((r,i) => {
            const canRedeem = pts >= r.pts
            return (
              <div key={r.id} className="reward-card fade-in" style={{animationDelay:`${i*.06}s`}}>
                <div className="reward-header">
                  <div className="partner-icon" style={{background:r.bg,width:48,height:48,borderRadius:12,fontSize:24,display:'flex',alignItems:'center',justifyContent:'center'}}>
                    {r.emoji}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:15}}>{r.partner}</div>
                    <div style={{fontSize:12,color:'var(--text-gray)'}}>{r.cat}</div>
                    <div style={{fontSize:12,color:'var(--bg-teal)',marginTop:2}}>{r.value}</div>
                  </div>
                </div>
                <div className="reward-body">{r.desc}</div>
                <div className="reward-footer">
                  <div>
                    <div style={{fontSize:11,color:'var(--text-gray)'}}>Puntos necesarios</div>
                    <div className="reward-pts">{IC.star('#EF9F27',14)} {r.pts.toLocaleString()} pts</div>
                  </div>
                  <button
                    className={`btn btn-teal btn-sm${canRedeem?'':' btn-disabled'}`}
                    title={canRedeem?'':'Puntos insuficientes'}>
                    {canRedeem ? '🎁 Canjear' : `Faltan ${r.pts-pts} pts`}
                  </button>
                </div>
                {!canRedeem && (
                  <div style={{marginTop:4}}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--text-gray)',marginBottom:3}}>
                      <span>{pts} / {r.pts} pts</span>
                      <span>{Math.round((pts/r.pts)*100)}%</span>
                    </div>
                    <div className="prog-wrap">
                      <div className="prog-fill gold" style={{width:`${Math.min(100,(pts/r.pts)*100)}%`}} />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

      </div>
    </div>
  )
}

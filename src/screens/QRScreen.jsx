import { useApp } from '../context/AppContext.jsx'
import AppHeader from '../components/AppHeader.jsx'
import { IC } from '../components/Icons.jsx'

export default function QRScreen() {
  const { userData } = useApp()
  const cuenta = userData?.cuenta || 'BNX-000'

  return (
    <div className="screen">
      <AppHeader title="Pagar QR" />
      <div className="screen-pad" style={{paddingTop:24,display:'flex',flexDirection:'column',alignItems:'center',gap:20}}>

        <div style={{textAlign:'center'}}>
          <div style={{fontSize:14,color:'var(--text-gray)'}}>Muestra este código para pagar</div>
          <div style={{fontSize:12,color:'var(--text-gray)',marginTop:4}}>Cuenta: <strong style={{color:'var(--text-white)'}}>{cuenta}</strong></div>
        </div>

        {/* QR simulado */}
        <div style={{
          background:'#fff', borderRadius:20, padding:20,
          boxShadow:'0 8px 40px rgba(29,158,117,.3)',
        }}>
          <svg width={200} height={200} viewBox="0 0 200 200">
            {/* QR pattern simulado */}
            <rect width="200" height="200" fill="white"/>
            {/* esquinas */}
            <rect x="10" y="10" width="60" height="60" rx="4" fill="#0B1A14"/>
            <rect x="18" y="18" width="44" height="44" rx="2" fill="white"/>
            <rect x="26" y="26" width="28" height="28" rx="1" fill="#0B1A14"/>
            <rect x="130" y="10" width="60" height="60" rx="4" fill="#0B1A14"/>
            <rect x="138" y="18" width="44" height="44" rx="2" fill="white"/>
            <rect x="146" y="26" width="28" height="28" rx="1" fill="#0B1A14"/>
            <rect x="10" y="130" width="60" height="60" rx="4" fill="#0B1A14"/>
            <rect x="18" y="138" width="44" height="44" rx="2" fill="white"/>
            <rect x="26" y="146" width="28" height="28" rx="1" fill="#0B1A14"/>
            {/* datos simulados */}
            {[80,90,100,110,120].map(y=>
              [80,90,100,110,120,130,140,150,160].map(x=>
                Math.random()>.5 ? <rect key={`${x}${y}`} x={x} y={y} width="8" height="8" fill="#0B1A14"/> : null
              )
            )}
            {/* logo central */}
            <rect x="88" y="88" width="24" height="24" rx="4" fill="#1D9E75"/>
            <text x="100" y="104" textAnchor="middle" fontSize="12" fontWeight="bold" fill="white" fontFamily="Arial">B</text>
          </svg>
        </div>

        <div className="card" style={{width:'100%',textAlign:'center'}}>
          <div style={{fontSize:12,color:'var(--text-gray)',marginBottom:4}}>Banexcoin Bolivia</div>
          <div style={{fontSize:16,fontWeight:700}}>{userData?.usuario || 'Usuario'}</div>
          <div style={{fontSize:13,color:'var(--bg-teal)',marginTop:4}}>{cuenta}</div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,width:'100%'}}>
          <button className="btn btn-outline btn-full">Compartir QR</button>
          <button className="btn btn-teal btn-full">Descargar</button>
        </div>

        <div className="card" style={{width:'100%',background:'var(--bg-teal-light)',border:'1px solid var(--bg-teal)'}}>
          <div style={{fontSize:12,color:'var(--bg-teal)',fontWeight:600,marginBottom:4}}>💡 ¿Cómo funciona?</div>
          <div style={{fontSize:12,color:'var(--text-light)',lineHeight:1.6}}>
            Muestra este QR al comercio. Cada pago acumula BanexPoints y cashback en USDT automáticamente.
          </div>
        </div>

      </div>
    </div>
  )
}

import { useApp } from '../context/AppContext.jsx'
import { IC } from './Icons.jsx'

export default function AppHeader({ title, showUser = false }) {
  const { userData } = useApp()
  const name     = userData?.usuario || 'Usuario'
  const initials = name.split(/[.\s_-]/).map(w => w[0]).join('').slice(0,2).toUpperCase()
  const first    = name.split(/[.\s_-]/)[0]

  if (showUser) return (
    <header className="app-header">
      <div className="header-left">
        <div className="avatar" style={{ fontFamily:'Inter, sans-serif' }}>{initials}</div>
        <div>
          <div style={{ fontSize:11, color:'#6B7280', fontWeight:500, lineHeight:1 }}>Bienvenido</div>
          <div style={{ fontSize:15, fontWeight:700, color:'#fff', letterSpacing:'-.2px', lineHeight:1.3 }}>
            {first}
          </div>
        </div>
      </div>
      <div className="header-right">
        {IC.bell('#4B5563', 20)}
        <a href="#/admin"
          style={{ textDecoration:'none', display:'flex', alignItems:'center', justifyContent:'center',
            width:32, height:32, borderRadius:8, background:'rgba(245,166,35,.1)',
            color:'#F5A623', fontWeight:700, fontSize:16 }}
          title="Admin">⚙</a>
      </div>
    </header>
  )

  return (
    <header className="app-header">
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        {IC.logo(26)}
        <span style={{ fontSize:16, fontWeight:800, letterSpacing:'-.4px', color:'#fff' }}>{title}</span>
      </div>
      <div className="header-right">
        {IC.bell('#4B5563', 20)}
        <a href="#/admin"
          style={{ textDecoration:'none', display:'flex', alignItems:'center', justifyContent:'center',
            width:32, height:32, borderRadius:8, background:'rgba(245,166,35,.1)',
            color:'#F5A623', fontWeight:700, fontSize:16 }}
          title="Admin">⚙</a>
      </div>
    </header>
  )
}

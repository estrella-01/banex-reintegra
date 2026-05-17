import { useApp } from '../context/AppContext.jsx'
import { IC } from './Icons.jsx'

export default function AppHeader({ title, showUser = false }) {
  const { userData } = useApp()
  const name     = userData?.usuario || 'Usuario'
  const initials = name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase()
  const first    = name.split(' ')[0]

  if (showUser) return (
    <header className="app-header">
      <div className="header-left">
        <div className="avatar">{initials}</div>
        <span style={{fontSize:16,fontWeight:700,color:'#fff'}}>Hola, {first}</span>
      </div>
      <div className="header-right">
        {IC.bell('#8888AA',20)}
        {IC.settings('#8888AA',20)}
        <a href="#/admin" style={{textDecoration:'none',color:'#F5A623',fontWeight:700,fontSize:18}} title="Admin">⚙</a>
      </div>
    </header>
  )

  return (
    <header className="app-header">
      <div style={{display:'flex',alignItems:'center',gap:8}}>
        {IC.logo(26)}
        <span style={{fontSize:16,fontWeight:800,letterSpacing:'-0.3px'}}>{title}</span>
      </div>
      <div className="header-right">
        {IC.bell('#8888AA',20)}
        <a href="#/admin" style={{textDecoration:'none',color:'#F5A623',fontWeight:700,fontSize:18}} title="Admin">⚙</a>
      </div>
    </header>
  )
}

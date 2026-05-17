import { useRef } from 'react'
import { IC } from '../../components/Icons.jsx'

export default function AdminHeader({ onFile, loading }) {
  const fileRef = useRef()
  return (
    <div style={{
      background:'#0e1520', borderBottom:'1px solid rgba(255,255,255,.07)',
      padding:'14px 20px', display:'flex', alignItems:'center', gap:12,
      position:'sticky', top:0, zIndex:100,
    }}>
      {IC.logo(32)}
      <div>
        <div style={{ fontSize:17, fontWeight:800 }}>BanexReintegra</div>
        <div style={{ fontSize:11, color:'#7a8fa6' }}>Panel Administrador</div>
      </div>
      <div style={{ marginLeft:'auto', display:'flex', gap:8, alignItems:'center' }}>
        <button
          className="btn btn-teal btn-sm"
          onClick={() => fileRef.current.click()}
          disabled={loading}
        >
          {loading ? '⏳ Procesando...' : '📂 Cargar Excel'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          style={{ display:'none' }}
          onChange={e => { if (e.target.files[0]) onFile(e.target.files[0]) }}
        />
        <a href="#" className="btn btn-outline btn-sm">← App</a>
      </div>
    </div>
  )
}

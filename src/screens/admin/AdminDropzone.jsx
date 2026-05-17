import { useState, useCallback } from 'react'
import { IC } from '../../components/Icons.jsx'

export default function AdminDropzone({ onFile, loading }) {
  const [over, setOver] = useState(false)

  const onDrop = useCallback(e => {
    e.preventDefault()
    setOver(false)
    const f = e.dataTransfer.files[0]
    if (f) onFile(f)
  }, [onFile])

  return (
    <div
      className={`dropzone${over ? ' over' : ''}`}
      onDragOver={e => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      style={{ marginBottom:20, cursor:'default' }}
    >
      {IC.upload(over ? '#fff' : '#1D9E75', 40)}
      <p style={{ fontSize:14, fontWeight:600, color:'#fff', marginTop:8 }}>
        {loading
          ? '⏳ Procesando archivo...'
          : 'Arrastra el Excel aquí para cargarlo'}
      </p>
      <p>
        Hojas detectadas automáticamente:&nbsp;
        <strong style={{ color:'#1D9E75' }}>
          Pago QR · Cobro QR · Depósitos · Retiros · Transfers · Extracto
        </strong>
      </p>
      <p style={{ marginTop:6, fontSize:11, color:'#7a8fa6' }}>
        Estado filtrado: <strong style={{ color:'#EF9F27' }}>Completed</strong>
        &nbsp;·&nbsp;Formatos: .xlsx, .xls, .csv
      </p>
    </div>
  )
}

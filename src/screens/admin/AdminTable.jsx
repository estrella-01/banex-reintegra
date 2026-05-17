import { useState } from 'react'
import { fmtBOB } from '../../utils/business.js'

// ── Helpers ────────────────────────────────────────────────────────────────
function Th({ col, label, sort, onSort }) {
  const active = sort.col === col
  return (
    <th onClick={() => onSort(col)} style={{ cursor:'pointer', userSelect:'none' }}>
      {label}{active ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}
    </th>
  )
}
function StatusBadge({ estado }) {
  const ok = ['Completed','Finalizado','Aprobado'].includes(estado)
  return <span className={`badge ${ok ? 'badge-green' : 'badge-amber'}`}>{estado}</span>
}
function EmptySheet({ name }) {
  return (
    <div className="empty-state" style={{ paddingTop:32 }}>
      <p>La hoja "{name}" no fue encontrada en el archivo cargado.</p>
    </div>
  )
}
function useSort(initCol, initDir = -1) {
  const [sort, setSort] = useState({ col: initCol, dir: initDir })
  const toggle = col => setSort(s => ({ col, dir: s.col === col ? -s.dir : -1 }))
  const apply  = (arr, strCols = []) => [...arr].sort((a, b) => {
    const va = a[sort.col] ?? '', vb = b[sort.col] ?? ''
    return strCols.includes(sort.col)
      ? String(va).localeCompare(String(vb)) * sort.dir
      : (Number(va) - Number(vb)) * sort.dir
  })
  return { sort, toggle, apply }
}

// ── Tabla Usuarios ─────────────────────────────────────────────────────────
export function UsersTable({ users }) {
  const { sort, toggle, apply } = useSort('totalBOB')
  const rows = apply(users, ['usuario','cuenta'])
  // Normaliza campos: soporta servidor (cashbackUSDT/pagos) y frontend (totalCashbackUSDT/txCount)
  const norm = u => ({
    ...u,
    _cbBOB:  u.cashbackBOB  ?? u.totalCashbackBOB  ?? 0,
    _cbUSDT: u.cashbackUSDT ?? u.totalCashbackUSDT ?? 0,
    _puntos: u.puntos       ?? u.totalPuntos        ?? 0,
    _pagos:  u.pagos        ?? u.txCount            ?? 0,
    _nivel:  u.nivel?.name  ?? u.nivel              ?? '—',
    _tc:     u.tcPromedio   ?? 13.21,
  })
  return (
    <div className="tbl-wrap">
      <table>
        <thead><tr>
          <Th col="usuario"    label="Usuario"       sort={sort} onSort={toggle}/>
          <Th col="cuenta"     label="Cuenta"        sort={sort} onSort={toggle}/>
          <Th col="totalBOB"   label="Total BOB"     sort={sort} onSort={toggle}/>
          <Th col="totalUSDT"  label="Total USDT"    sort={sort} onSort={toggle}/>
          <th>TC Prom</th>
          <th>Nivel</th>
          <th>Cashback BOB</th>
          <th>Cashback USDT</th>
          <th>Puntos</th>
          <th>Pagos</th>
        </tr></thead>
        <tbody>
          {rows.map(u => { const n = norm(u); return (
            <tr key={u.usuario}>
              <td style={{ fontWeight:600, color:'#fff' }}>{u.usuario}</td>
              <td style={{ color:'#7a8fa6' }}>{u.cuenta}</td>
              <td style={{ color:'#EF9F27', fontWeight:600 }}>{fmtBOB(u.totalBOB)}</td>
              <td>{Number(u.totalUSDT).toFixed(4)}</td>
              <td>{Number(n._tc).toFixed(4)}</td>
              <td><span className="badge badge-teal">{n._nivel}</span></td>
              <td>{fmtBOB(n._cbBOB)}</td>
              <td style={{ color:'#2ECC71', fontWeight:600 }}>{Number(n._cbUSDT).toFixed(4)}</td>
              <td style={{ color:'#EF9F27' }}>{Math.round(n._puntos).toLocaleString()}</td>
              <td>{n._pagos}</td>
            </tr>
          )})}
        </tbody>
      </table>
    </div>
  )
}

// ── Tabla Pago QR / Cobro QR ───────────────────────────────────────────────
export function TxTable({ txs, emptyName }) {
  const { sort, toggle, apply } = useSort('fecha')
  if (!txs?.length) return <EmptySheet name={emptyName} />
  const rows = apply(txs, ['cotizacion','fecha','hora','usuario','cuenta','estado'])
  return (
    <div className="tbl-wrap">
      <table>
        <thead><tr>
          <Th col="cotizacion" label="Cotización"    sort={sort} onSort={toggle}/>
          <Th col="fecha"      label="Fecha"         sort={sort} onSort={toggle}/>
          <Th col="hora"       label="Hora"          sort={sort} onSort={toggle}/>
          <Th col="usuario"    label="Usuario"       sort={sort} onSort={toggle}/>
          <th>Cuenta</th>
          <Th col="montoBOB"   label="BOB"           sort={sort} onSort={toggle}/>
          <Th col="montoUSDT"  label="USDT"          sort={sort} onSort={toggle}/>
          <Th col="precio"     label="TC"            sort={sort} onSort={toggle}/>
          <th>Comisión</th>
          <th>Estado</th>
          <th>Cashback USDT</th>
          <th>Puntos</th>
        </tr></thead>
        <tbody>
          {rows.map((t, i) => (
            <tr key={t.cotizacion || i}>
              <td style={{ color:'#EF9F27', fontWeight:600 }}>{t.cotizacion}</td>
              <td>{t.fecha}</td>
              <td style={{ color:'#7a8fa6' }}>{t.hora}</td>
              <td style={{ fontWeight:600, color:'#fff' }}>{t.usuario}</td>
              <td style={{ color:'#7a8fa6' }}>{t.cuenta}</td>
              <td style={{ color:'#EF9F27', fontWeight:600 }}>{Number(t.montoBOB).toFixed(2)}</td>
              <td>{Number(t.montoUSDT).toFixed(4)}</td>
              <td>{Number(t.precio).toFixed(4)}</td>
              <td>{Number(t.comision).toFixed(2)}</td>
              <td><StatusBadge estado={t.estado}/></td>
              <td style={{ color:'#2ECC71', fontWeight:600 }}>{(t.cashbackUSDT||0).toFixed(4)}</td>
              <td style={{ color:'#EF9F27' }}>{Math.round(t.puntos||0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Tabla Depósitos / Retiros ──────────────────────────────────────────────
export function DepTable({ rows, showFee, emptyName }) {
  const { sort, toggle, apply } = useSort('fecha')
  if (!rows?.length) return <EmptySheet name={emptyName} />
  const sorted = apply(rows, ['userId','nombre','fecha','hora','producto','estado'])
  return (
    <div className="tbl-wrap">
      <table>
        <thead><tr>
          <Th col="userId"    label="User ID"    sort={sort} onSort={toggle}/>
          <Th col="accountId" label="Account ID" sort={sort} onSort={toggle}/>
          <Th col="nombre"    label="Nombre"     sort={sort} onSort={toggle}/>
          <Th col="fecha"     label="Fecha"      sort={sort} onSort={toggle}/>
          <Th col="hora"      label="Hora"       sort={sort} onSort={toggle}/>
          <Th col="cantidad"  label="Cantidad"   sort={sort} onSort={toggle}/>
          <Th col="producto"  label="Producto"   sort={sort} onSort={toggle}/>
          <Th col="estado"    label="Estado"     sort={sort} onSort={toggle}/>
          {showFee && <Th col="fee" label="Fee" sort={sort} onSort={toggle}/>}
        </tr></thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={i}>
              <td style={{ color:'#7a8fa6' }}>{r.userId}</td>
              <td style={{ color:'#7a8fa6' }}>{r.accountId}</td>
              <td style={{ fontWeight:600, color:'#fff' }}>{r.nombre}</td>
              <td>{r.fecha}</td>
              <td style={{ color:'#7a8fa6' }}>{r.hora}</td>
              <td style={{ color:'#2ECC71', fontWeight:600 }}>{Number(r.cantidad).toFixed(4)}</td>
              <td>{r.producto}</td>
              <td><StatusBadge estado={r.estado}/></td>
              {showFee && <td style={{ color:'#7a8fa6' }}>{Number(r.fee).toFixed(4)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Tabla Transfers ────────────────────────────────────────────────────────
export function TrfTable({ rows, emptyName }) {
  const { sort, toggle, apply } = useSort('fecha')
  if (!rows?.length) return <EmptySheet name={emptyName} />
  const sorted = apply(rows, ['from','to','moneda','fecha','hora','estado'])
  return (
    <div className="tbl-wrap">
      <table>
        <thead><tr>
          <Th col="from"   label="De"     sort={sort} onSort={toggle}/>
          <Th col="to"     label="Para"   sort={sort} onSort={toggle}/>
          <Th col="amount" label="Monto"  sort={sort} onSort={toggle}/>
          <Th col="moneda" label="Moneda" sort={sort} onSort={toggle}/>
          <Th col="fecha"  label="Fecha"  sort={sort} onSort={toggle}/>
          <Th col="hora"   label="Hora"   sort={sort} onSort={toggle}/>
          <Th col="estado" label="Estado" sort={sort} onSort={toggle}/>
        </tr></thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={i}>
              <td style={{ color:'#fff', fontWeight:600 }}>{r.from}</td>
              <td style={{ color:'#fff', fontWeight:600 }}>{r.to}</td>
              <td style={{ color:'#EF9F27', fontWeight:600 }}>{Number(r.amount).toFixed(4)}</td>
              <td>{r.moneda}</td>
              <td>{r.fecha}</td>
              <td style={{ color:'#7a8fa6' }}>{r.hora}</td>
              <td><StatusBadge estado={r.estado}/></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Tabla Extracto ─────────────────────────────────────────────────────────
export function ExtTable({ rows, emptyName }) {
  const { sort, toggle, apply } = useSort('fecha')
  if (!rows?.length) return <EmptySheet name={emptyName} />
  const sorted = apply(rows, ['fecha','hora','codigo'])
  return (
    <div className="tbl-wrap">
      <table>
        <thead><tr>
          <Th col="fecha"   label="Fecha"   sort={sort} onSort={toggle}/>
          <Th col="hora"    label="Hora"    sort={sort} onSort={toggle}/>
          <Th col="codigo"  label="Código"  sort={sort} onSort={toggle}/>
          <Th col="importe" label="Importe BOB" sort={sort} onSort={toggle}/>
        </tr></thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={i}>
              <td>{r.fecha}</td>
              <td style={{ color:'#7a8fa6' }}>{r.hora}</td>
              <td style={{ color:'#EF9F27', fontWeight:600 }}>{r.codigo}</td>
              <td style={{ color:'#fff', fontWeight:600 }}>Bs. {Number(r.importe).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Tabla Fraude ───────────────────────────────────────────────────────────
export function FraudTable({ fraudes }) {
  if (!fraudes?.length) return (
    <div className="empty-state" style={{ paddingTop:32 }}>
      <p style={{ color:'#2ECC71', fontWeight:600 }}>✓ Sin alertas de fraude detectadas</p>
    </div>
  )
  return (
    <div>
      {fraudes.map(f => (
        <div key={f.usuario} className="card" style={{ marginBottom:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
            <span style={{ fontSize:14, fontWeight:700, color:'#fff' }}>{f.usuario}</span>
            <span style={{
              background:'rgba(231,76,60,.18)', color:'#E74C3C',
              borderRadius:8, padding:'2px 10px', fontSize:11, fontWeight:600,
            }}>
              {f.totalAlertas} alerta{f.totalAlertas !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="tbl-wrap">
            <table>
              <thead><tr>
                <th>Cotización</th><th>Fecha</th><th>Hora</th>
                <th>Cuenta</th><th>BOB</th><th>USDT</th><th>Alertas</th>
              </tr></thead>
              <tbody>
                {f.sospechosas.map((t, i) => (
                  <tr key={i}>
                    <td style={{ color:'#EF9F27', fontWeight:600 }}>{t.cotizacion}</td>
                    <td>{t.fecha}</td>
                    <td style={{ color:'#7a8fa6' }}>{t.hora}</td>
                    <td style={{ color:'#7a8fa6' }}>{t.cuenta}</td>
                    <td style={{ color:'#EF9F27' }}>{Number(t.montoBOB).toFixed(2)}</td>
                    <td>{Number(t.montoUSDT).toFixed(4)}</td>
                    <td>
                      {t.alertas.map(a => (
                        <span key={a} style={{
                          display:'inline-block', marginRight:4,
                          background:'rgba(231,76,60,.18)', color:'#E74C3C',
                          borderRadius:6, padding:'1px 7px', fontSize:10, fontWeight:600,
                        }}>{a}</span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Tabla Blockchain ───────────────────────────────────────────────────────
export function BlockchainTable({ chain, valid }) {
  const blocks = (chain || []).filter(b => b.index > 0)  // omitir génesis en la tabla

  return (
    <div>
      {/* Badge de validez */}
      <div style={{ marginBottom:14 }}>
        {valid === null ? null : valid ? (
          <span style={{
            display:'inline-flex', alignItems:'center', gap:6,
            background:'rgba(46,204,113,.15)', color:'#2ECC71',
            border:'1px solid rgba(46,204,113,.4)',
            borderRadius:20, padding:'5px 14px', fontSize:13, fontWeight:700,
          }}>
            ✓ Cadena válida
          </span>
        ) : (
          <span style={{
            display:'inline-flex', alignItems:'center', gap:6,
            background:'rgba(231,76,60,.15)', color:'#E74C3C',
            border:'1px solid rgba(231,76,60,.4)',
            borderRadius:20, padding:'5px 14px', fontSize:13, fontWeight:700,
          }}>
            ✗ Cadena alterada
          </span>
        )}
      </div>

      {!blocks.length ? (
        <div className="empty-state" style={{ paddingTop:24 }}>
          <p>No hay bloques registrados aún.</p>
        </div>
      ) : (
        <div className="tbl-wrap">
          <table>
            <thead><tr>
              <th>#</th>
              <th>Timestamp</th>
              <th>Usuario</th>
              <th>Cuenta</th>
              <th>Cashback USDT</th>
              <th>Puntos</th>
              <th>Hash</th>
              <th>Hash anterior</th>
            </tr></thead>
            <tbody>
              {blocks.map(b => (
                <tr key={b.index}>
                  <td style={{ color:'#7a8fa6' }}>{b.index}</td>
                  <td style={{ color:'#7a8fa6', fontSize:11 }}>
                    {new Date(b.timestamp).toLocaleString('es-BO')}
                  </td>
                  <td style={{ fontWeight:600, color:'#fff' }}>{b.data?.usuario ?? '—'}</td>
                  <td style={{ color:'#7a8fa6' }}>{b.data?.cuenta ?? '—'}</td>
                  <td style={{ color:'#2ECC71', fontWeight:600 }}>
                    {Number(b.data?.cashbackUSDT ?? 0).toFixed(6)}
                  </td>
                  <td style={{ color:'#EF9F27' }}>{b.data?.puntos ?? '—'}</td>
                  <td style={{ fontFamily:'monospace', fontSize:10, color:'#1D9E75' }}>
                    {b.hash?.slice(0, 16)}…
                  </td>
                  <td style={{ fontFamily:'monospace', fontSize:10, color:'#7a8fa6' }}>
                    {b.previousHash?.slice(0, 16)}…
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

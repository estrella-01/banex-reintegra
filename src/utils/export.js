import * as XLSX from 'xlsx'

export function exportReintegros(users) {
  const rows = users.map(u => ({
    'Usuario':          u.usuario,
    'Número de Cuenta': u.cuenta,
    'Nivel':            u.nivel.name,
    'Total BOB':        +u.totalBOB.toFixed(2),
    'Total USDT':       +u.totalUSDT.toFixed(4),
    'TC Promedio':      +u.tcPromedio.toFixed(4),
    'Cashback BOB':     +u.totalCashbackBOB.toFixed(2),
    'Cashback USDT':    +u.totalCashbackUSDT.toFixed(4),
    'BanexPoints':      Math.round(u.totalPuntos),
    'Cantidad Pagos':   u.txCount,
  }))
  writeSheet(rows, 'Reintegros', 'banex_reintegros.xlsx')
}

export function exportTransferenciasCSV(users) {
  const rows = users.map(u =>
    `${u.usuario},${u.cuenta},${u.totalCashbackUSDT.toFixed(4)}`
  )
  const csv = 'Usuario,Cuenta,Cashback USDT\n' + rows.join('\n')
  download(csv, 'banex_transferencias.csv', 'text/csv')
}

export function exportHistorialCompleto(txs) {
  const rows = txs.map(t => ({
    'Número de cotización': t.cotizacion,
    'Fecha':                t.fecha,
    'Hora':                 t.hora,
    'Estado':               t.estado,
    'Creado por':           t.usuario,
    'Número de Cuenta':     t.cuenta,
    'Monto Pagado (BOB)':   +t.montoBOB.toFixed(2),
    'Monto intercambio (USDT)': +t.montoUSDT.toFixed(4),
    'Precio (TC)':          +t.precio.toFixed(4),
    'Comisión':             +t.comision.toFixed(2),
    'Cashback USDT':        +(t.cashbackUSDT||0).toFixed(4),
    'BanexPoints':          Math.round(t.puntos||0),
  }))
  writeSheet(rows, 'Historial', 'banex_historial_completo.xlsx')
}

function writeSheet(rows, sheetName, filename) {
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  XLSX.writeFile(wb, filename)
}

function download(content, filename, mime) {
  const blob = new Blob([content], { type: mime })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

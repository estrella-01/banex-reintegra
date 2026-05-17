const router = require('express').Router()
const XLSX   = require('xlsx')
const { getSession } = require('../lib/store')

function getOrFail(sessionId, res) {
  const s = getSession(sessionId)
  if (!s) { res.status(404).json({ error: 'Sesión no encontrada' }); return null }
  return s
}

// GET /api/export/reintegros?sessionId=xxx  → .xlsx con tabla de usuarios
router.get('/reintegros', (req, res) => {
  const s = getOrFail(req.query.sessionId, res); if (!s) return
  const rows = s.users.map(u => ({
    'Usuario': u.usuario, 'Cuenta': u.cuenta, 'Nivel': u.nivel.name,
    'Total BOB': +u.totalBOB.toFixed(2), 'Total USDT': +u.totalUSDT.toFixed(4),
    'TC Promedio': +u.tcPromedio.toFixed(4),
    'Cashback BOB': +u.cashbackBOB.toFixed(2), 'Cashback USDT': +u.cashbackUSDT.toFixed(4),
    'Puntos': Math.round(u.puntos), 'Cantidad Pagos': u.txCount,
  }))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Reintegros')
  const buf = XLSX.write(wb, { type:'buffer', bookType:'xlsx' })
  res.setHeader('Content-Disposition', 'attachment; filename="banex_reintegros.xlsx"')
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.send(buf)
})

// GET /api/export/transferencias?sessionId=xxx  → .csv
router.get('/transferencias', (req, res) => {
  const s = getOrFail(req.query.sessionId, res); if (!s) return
  const lines = ['Usuario,Cuenta,Cashback USDT',
    ...s.users.map(u => `${u.usuario},${u.cuenta},${u.cashbackUSDT.toFixed(4)}`)]
  res.setHeader('Content-Disposition', 'attachment; filename="banex_transferencias.csv"')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.send(lines.join('\n'))
})

// GET /api/export/historial?sessionId=xxx  → .xlsx con todas las transacciones
router.get('/historial', (req, res) => {
  const s = getOrFail(req.query.sessionId, res); if (!s) return
  const rows = s.pagoQR.map(t => ({
    'Cotización': t.cotizacion, 'Fecha': t.fecha, 'Hora': t.hora,
    'Usuario': t.usuario, 'Cuenta': t.cuenta,
    'Monto BOB': +t.montoBOB.toFixed(2), 'Monto USDT': +t.montoUSDT.toFixed(4),
    'TC': +t.precio.toFixed(4), 'Comisión': +t.comision.toFixed(2), 'Estado': t.estado,
    'Cashback USDT': +(t.cashbackUSDT||0).toFixed(4), 'Puntos': Math.round(t.puntos||0),
  }))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Historial')
  const buf = XLSX.write(wb, { type:'buffer', bookType:'xlsx' })
  res.setHeader('Content-Disposition', 'attachment; filename="banex_historial.xlsx"')
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.send(buf)
})

module.exports = router

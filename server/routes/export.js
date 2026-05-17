const router     = require('express').Router()
const XLSX       = require('xlsx')
const { getSession }     = require('../lib/store')
const blockchain         = require('../blockchain')
const { buildUsers }     = require('./users')
const { detectarFraude } = require('./fraud')

const fail     = (res, msg) => res.status(404).json({ error: msg })
const sendXlsx = (res, wb, name) => { res.setHeader('Content-Disposition', `attachment; filename="${name}"`); res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); res.send(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })) }
const toSheet  = (wb, rows, sheet) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), sheet)
const chainHash = u => { const b = [...blockchain.chain].reverse().find(x => x.data?.usuario === u); return b ? b.hash.slice(0,16) : '—' }

// GET /api/export/reintegros?sessionId=xxx
router.get('/reintegros', (req, res) => {
  const s = getSession(req.query.sessionId); if (!s) return fail(res, 'Sesión no encontrada')
  const rows = buildUsers(s.pagoQR).map(u => ({
    'Usuario': u.usuario, 'Cuenta': u.cuenta, 'Total BOB': u.totalBOB,
    'Total USDT': u.totalUSDT, 'Nivel': u.nivel,
    'Cashback BOB': u.cashbackBOB, 'Cashback USDT': u.cashbackUSDT,
    'Puntos': u.puntos, 'Hash Blockchain': chainHash(u.usuario),
  }))
  const wb = XLSX.utils.book_new(); toSheet(wb, rows, 'Reintegros')
  sendXlsx(res, wb, 'banex_reintegros.xlsx')
})

// GET /api/export/transferencias?sessionId=xxx  → CSV para BanexTransfer
router.get('/transferencias', (req, res) => {
  const s = getSession(req.query.sessionId); if (!s) return fail(res, 'Sesión no encontrada')
  const csv = ['Usuario,Cuenta,Cashback USDT',
    ...buildUsers(s.pagoQR).map(u => `${u.usuario},${u.cuenta},${u.cashbackUSDT}`)].join('\n')
  res.setHeader('Content-Disposition', 'attachment; filename="banex_transferencias.csv"')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.send(csv)
})

// GET /api/export/fraude?sessionId=xxx
router.get('/fraude', (req, res) => {
  const s = getSession(req.query.sessionId); if (!s) return fail(res, 'Sesión no encontrada')
  const rows = detectarFraude(s.pagoQR).flatMap(u =>
    u.sospechosas.map(t => ({
      'Usuario': u.usuario, 'Cuenta': t.cuenta, 'Fecha': t.fecha, 'Hora': t.hora,
      'Monto BOB': t.montoBOB, 'Monto USDT': t.montoUSDT, 'Alertas': t.alertas.join(', '),
    }))
  )
  const wb = XLSX.utils.book_new()
  toSheet(wb, rows.length ? rows : [{ Info: 'Sin alertas de fraude' }], 'Fraude')
  sendXlsx(res, wb, 'banex_fraude.xlsx')
})

module.exports = router

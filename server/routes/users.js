const router = require('express').Router()
const { getSession } = require('../lib/store')
const LEVELS = [
  { name:'Bronce', min:0,    cashback:0.01,  mult:1   },
  { name:'Plata',  min:500,  cashback:0.015, mult:1.5 },
  { name:'Oro',    min:2000, cashback:0.02,  mult:2   },
]
const getLevel = bob => [...LEVELS].reverse().find(l => bob >= l.min) || LEVELS[0]
function buildUsers(txs) {
  const map = {}
  for (const tx of txs) {
    const k = tx.usuario || 'Desconocido'
    if (!map[k]) map[k] = { usuario:k, cuenta:tx.cuenta, bob:0, usdt:0, tcSum:0, comision:0, count:0, txs:[] }
    const u = map[k]
    u.bob += tx.montoBOB; u.usdt += tx.montoUSDT
    u.tcSum += tx.precio; u.comision += tx.comision; u.count++
    u.txs.push(tx)
  }
  return Object.values(map).map(u => {
    const lvl = getLevel(u.bob)
    let cbBOB = 0, cbUSDT = 0, puntos = 0
    for (const tx of u.txs) {
      const cb = tx.montoBOB * lvl.cashback
      cbBOB  += cb
      cbUSDT += cb / (tx.precio || 13.21)
      puntos += Math.floor(tx.montoBOB * lvl.mult)
    }
    return {
      usuario:      u.usuario,
      cuenta:       u.cuenta,
      nivel:        lvl.name,
      cashbackPct:  lvl.cashback * 100,
      totalBOB:     +u.bob.toFixed(2),
      totalUSDT:    +u.usdt.toFixed(4),
      tcPromedio:   u.count ? +(u.tcSum / u.count).toFixed(4) : 13.21,
      comisionTotal:+u.comision.toFixed(2),
      cashbackBOB:  +cbBOB.toFixed(4),
      cashbackUSDT: +cbUSDT.toFixed(4),
      puntos,
      pagos:        u.count,
    }
  }).sort((a, b) => b.totalBOB - a.totalBOB)
}
router.get('/', (req, res) => {
  const session = getSession(req.query.sessionId)
  if (!session) return res.status(404).json({ error: 'Sesión no encontrada o expirada' })
  const users = buildUsers(session.pagoQR)
  res.json({ total: users.length, users })
})
module.exports = router
module.exports.buildUsers = buildUsers

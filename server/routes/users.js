const router = require('express').Router()
const { getSession } = require('../lib/store')

// ── Niveles ────────────────────────────────────────────────────────────────
const LEVELS = [
  { id:1, name:'Bronce', min:0,    max:499,      cashback:0.01,  mult:1   },
  { id:2, name:'Plata',  min:500,  max:1999,     cashback:0.015, mult:1.5 },
  { id:3, name:'Oro',    min:2000, max:Infinity, cashback:0.02,  mult:2   },
]
function getLevel(bob) {
  for (let i = LEVELS.length - 1; i >= 0; i--)
    if (bob >= LEVELS[i].min) return LEVELS[i]
  return LEVELS[0]
}

// ── Agrupar y calcular ─────────────────────────────────────────────────────
function buildUsers(txs) {
  const map = {}

  for (const tx of txs) {
    const k = tx.usuario || 'Desconocido'
    if (!map[k]) map[k] = {
      usuario: k, cuenta: tx.cuenta,
      totalBOB: 0, totalUSDT: 0, comisionTotal: 0,
      cashbackBOB: 0, cashbackUSDT: 0, puntos: 0,
      txCount: 0, tcSum: 0, txs: [],
    }
    const u = map[k]
    u.totalBOB    += tx.montoBOB
    u.totalUSDT   += tx.montoUSDT
    u.comisionTotal += tx.comision
    u.tcSum       += tx.precio
    u.txCount     += 1
    u.txs.push(tx)
  }

  return Object.values(map)
    .map(u => {
      const nivel = getLevel(u.totalBOB)
      const tcPromedio = u.txCount ? +(u.tcSum / u.txCount).toFixed(4) : 13.21

      // Cashback y puntos por transacción individual
      let cashbackBOB = 0, cashbackUSDT = 0, puntos = 0
      const txsEnriquecidas = u.txs.map(tx => {
        const cbBOB  = tx.montoBOB * nivel.cashback
        const cbUSDT = cbBOB / (tx.precio || 13.21)
        const pts    = Math.floor(tx.montoBOB * nivel.mult)
        cashbackBOB  += cbBOB
        cashbackUSDT += cbUSDT
        puntos       += pts
        return { ...tx, cashbackBOB: +cbBOB.toFixed(4),
          cashbackUSDT: +cbUSDT.toFixed(4), puntos: pts }
      })

      return {
        usuario:      u.usuario,
        cuenta:       u.cuenta,
        nivel:        nivel.name,
        nivelId:      nivel.id,
        cashbackPct:  nivel.cashback * 100,
        totalBOB:     +u.totalBOB.toFixed(2),
        totalUSDT:    +u.totalUSDT.toFixed(4),
        tcPromedio,
        comisionTotal:+u.comisionTotal.toFixed(2),
        cashbackBOB:  +cashbackBOB.toFixed(4),
        cashbackUSDT: +cashbackUSDT.toFixed(4),
        puntos:       Math.round(puntos),
        txCount:      u.txCount,
        txs:          txsEnriquecidas,
      }
    })
    .sort((a, b) => b.totalBOB - a.totalBOB)
}

// ── GET /api/users?sessionId=xxx[&username=xxx] ────────────────────────────
router.get('/', (req, res) => {
  const session = getSession(req.query.sessionId)
  if (!session) return res.status(404).json({ error: 'Sesión no encontrada o expirada' })

  const users = buildUsers(session.pagoQR)

  if (req.query.username) {
    const u = users.find(u => u.usuario === req.query.username)
    return u ? res.json(u)
             : res.status(404).json({ error: `Usuario "${req.query.username}" no encontrado` })
  }

  // Lista sin txs para la tabla del admin (más liviano)
  const lista = users.map(({ txs: _, ...u }) => u)
  res.json({ total: lista.length, users: lista })
})

module.exports = router

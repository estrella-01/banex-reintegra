const router     = require('express').Router()
const { createHash } = require('crypto')
const blockchain = require('../blockchain')
const { getSession } = require('../lib/store')

const LEVELS  = [{name:'Bronce',min:0,cashback:0.01,mult:1},{name:'Plata',min:500,cashback:0.015,mult:1.5},{name:'Oro',min:2000,cashback:0.02,mult:2}]
const getLevel = bob => [...LEVELS].reverse().find(l => bob >= l.min) || LEVELS[0]
const txHash   = tx  => createHash('sha256').update(JSON.stringify(tx)).digest('hex').slice(0, 16)

// POST /api/chain/commit?sessionId=xxx  — registra reintegros en la cadena
router.post('/commit', (req, res) => {
  const session = getSession(req.query.sessionId)
  if (!session) return res.status(404).json({ error: 'Sesión no encontrada o expirada' })
  const byUser = {}
  for (const tx of session.pagoQR) {
    const k = tx.usuario || 'Desconocido'
    if (!byUser[k]) byUser[k] = { bob: 0, txs: [] }
    byUser[k].bob += tx.montoBOB; byUser[k].txs.push(tx)
  }
  const bloques = []
  for (const [usuario, u] of Object.entries(byUser)) {
    const lvl = getLevel(u.bob)
    for (const tx of u.txs) {
      const cb = tx.montoBOB * lvl.cashback
      bloques.push(blockchain.addBlock({
        usuario, cuenta: tx.cuenta,
        cashbackUSDT: +(cb / (tx.precio || 13.21)).toFixed(6),
        puntos:       Math.floor(tx.montoBOB * lvl.mult),
        timestamp:    Date.now(), txHash: txHash(tx),
      }))
    }
  }
  res.json({ committed: bloques.length, chainLength: blockchain.chain.length })
})

// GET /api/chain — devuelve toda la cadena
router.get('/', (_req, res) => res.json({ length: blockchain.chain.length, chain: blockchain.chain }))

// GET /api/chain/verify — verifica integridad
router.get('/verify', (_req, res) => {
  const valid = blockchain.isValid()
  res.json({ valid, message: valid ? 'Cadena íntegra' : 'Cadena alterada — hash no coincide' })
})

module.exports = router

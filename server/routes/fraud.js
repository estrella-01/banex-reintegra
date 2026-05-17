const router = require('express').Router()
const { getSession } = require('../lib/store')

// "DD/MM/YYYY" + "HH:MM" → ms epoch
const toMs = (f, h) => { const [d,mo,y]=(f||'').split('/'); const [hr,mi]=(h||'00:00').split(':'); return new Date(+y,+mo-1,+d,+hr,+mi).getTime() }

function detectarFraude(txs) {
  const byUser = {}
  for (const tx of txs) {
    const k = tx.usuario || 'Desconocido'
    ;(byUser[k] = byUser[k] || []).push({ ...tx, _ms: toMs(tx.fecha, tx.hora), alertas: [] })
  }
  const resultado = []
  for (const [usuario, ops] of Object.entries(byUser)) {
    ops.sort((a, b) => a._ms - b._ms)

    // 1. Límite diario > Bs. 5000
    const porDia = {}
    for (const tx of ops) {
      porDia[tx.fecha] = (porDia[tx.fecha] || 0) + tx.montoBOB
      if (porDia[tx.fecha] > 5000 && !tx.alertas.includes('limite_diario')) tx.alertas.push('limite_diario')
    }
    // 2. Circular: mismo usuario como pagador y receptor en < 10 min
    const cuentas = new Set(ops.map(t => t.cuenta))
    for (const tx of ops) {
      if (cuentas.has(tx.usuario)) {
        const par = ops.find(t => t.cuenta === tx.usuario && Math.abs(t._ms - tx._ms) < 600_000)
        if (par && !tx.alertas.includes('circular')) tx.alertas.push('circular')
      }
    }
    // 3. Frecuencia alta: > 20 pagos en ventana de 60 min
    for (let i = 0; i < ops.length; i++) {
      const v = ops.filter(t => t._ms >= ops[i]._ms && t._ms < ops[i]._ms + 3_600_000)
      if (v.length > 20) v.forEach(t => { if (!t.alertas.includes('frecuencia_alta')) t.alertas.push('frecuencia_alta') })
    }

    const sospechosas = ops.filter(t => t.alertas.length > 0)
    if (sospechosas.length) resultado.push({ usuario, totalAlertas: sospechosas.length, sospechosas })
  }
  return resultado
}

router.get('/', (req, res) => {
  const session = getSession(req.query.sessionId)
  if (!session) return res.status(404).json({ error: 'Sesión no encontrada o expirada' })
  const fraudes = detectarFraude(session.pagoQR)
  res.json({ total: fraudes.length, fraudes })
})

module.exports = router
module.exports.detectarFraude = detectarFraude

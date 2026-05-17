// Store en memoria — reemplazar con DB en producción
const crypto = require('crypto')

let _sessions = {}   // sessionId → { users, pagoQR, cobroQR, createdAt }

function saveSession(data) {
  const id = crypto.randomBytes(8).toString('hex')
  _sessions[id] = { ...data, createdAt: Date.now() }
  // Limpiar sesiones > 2 horas
  const cutoff = Date.now() - 2 * 60 * 60 * 1000
  for (const [k, v] of Object.entries(_sessions)) {
    if (v.createdAt < cutoff) delete _sessions[k]
  }
  return id
}

function getSession(id) {
  return _sessions[id] || null
}

module.exports = { saveSession, getSession }

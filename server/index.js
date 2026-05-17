const express = require('express')
const cors    = require('cors')
const upload  = require('./middleware/upload')
const uploadRoute = require('./routes/upload')
const usersRoute  = require('./routes/users')
const exportRoute = require('./routes/export')
const fraudRoute  = require('./routes/fraud')
const chainRoute  = require('./routes/chain')

const app  = express()
const PORT = 3001

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }))
app.use(express.json())

// ── Rutas ──────────────────────────────────────────────────────────────────
app.use('/api/upload', uploadRoute)
app.use('/api/users',  usersRoute)
app.use('/api/export', exportRoute)
app.use('/api/fraud',  fraudRoute)
app.use('/api/chain',  chainRoute)

// ── Health check ───────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() })
})

// ── Error handler ──────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message)
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor' })
})

app.listen(PORT, () => {
  console.log(`✅ BanexReintegra API corriendo en http://localhost:${PORT}`)
})

const XLSX = require('xlsx')

// ── Niveles ────────────────────────────────────────────────────────────────
const LEVELS = [
  { id:1, name:'Bronce', min:0,    max:499,      cashback:0.01,  mult:1   },
  { id:2, name:'Plata',  min:500,  max:1999,     cashback:0.015, mult:1.5 },
  { id:3, name:'Oro',    min:2000, max:Infinity, cashback:0.02,  mult:2   },
]

function getLevel(totalBOB) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalBOB >= LEVELS[i].min) return LEVELS[i]
  }
  return LEVELS[0]
}

// ── Parseo de fecha "DD/MM/YYYY HH:MM:SS, UTC -04:00" ─────────────────────
function parseFecha(raw) {
  if (!raw) return { fecha: '', hora: '' }
  const s = String(raw).trim()
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\s+(\d{1,2}):(\d{2})/)
  if (m) return { fecha:`${m[1].padStart(2,'0')}/${m[2].padStart(2,'0')}/${m[3]}`, hora:`${m[4].padStart(2,'0')}:${m[5]}` }
  return { fecha: s.split(' ')[0] || s, hora: '' }
}

function parseNum(v) {
  const n = parseFloat(String(v ?? '').replace(/,/g, '.').replace(/[^\d.\-]/g, ''))
  return isNaN(n) ? 0 : n
}

// ── Parse hoja Pago QR / Cobro QR ─────────────────────────────────────────
function parseQR(rows) {
  return rows.filter(r => ['Completed','Finalizado','Aprobado'].includes(String(r['Estado']||'').trim()))
    .map(r => {
      const { fecha, hora } = parseFecha(r['Fecha de creación'] || r['Fecha'] || '')
      const montoBOB  = parseNum(r['Monto Pagado'])
      const montoUSDT = parseNum(r['Monto intercambio'] || r['Monto USDT'])
      if (!montoBOB && !montoUSDT) return null
      return {
        cotizacion: String(r['Número de cotización'] || r['Número de Cotización'] || '').trim(),
        fecha, hora,
        estado:    String(r['Estado'] || '').trim(),
        usuario:   String(r['Creado por'] || '').trim(),
        cuenta:    String(r['Número de Cuenta'] || r['Cuenta'] || '').trim(),
        montoBOB, montoUSDT,
        precio:    parseNum(r['Precio']) || 13.21,
        comision:  parseNum(r['Comisión'] || r['Comision']),
      }
    }).filter(Boolean)
}

// ── Agrupar por usuario ────────────────────────────────────────────────────
function groupByUser(txs) {
  const map = {}
  for (const tx of txs) {
    const k = tx.usuario || 'Desconocido'
    if (!map[k]) map[k] = { usuario:k, cuenta:tx.cuenta, totalBOB:0, totalUSDT:0,
      cashbackBOB:0, cashbackUSDT:0, puntos:0, txCount:0, txs:[], tcSum:0 }
    const u = map[k]
    u.totalBOB += tx.montoBOB; u.totalUSDT += tx.montoUSDT
    u.tcSum += tx.precio; u.txCount++; u.txs.push(tx)
  }
  for (const u of Object.values(map)) {
    u.nivel      = getLevel(u.totalBOB)
    u.tcPromedio = u.txCount ? u.tcSum / u.txCount : 13.21
    for (const tx of u.txs) {
      tx.cashbackBOB  = tx.montoBOB * u.nivel.cashback
      tx.cashbackUSDT = tx.cashbackBOB / (tx.precio || 13.21)
      tx.puntos       = Math.floor(tx.montoBOB * u.nivel.mult)
      u.cashbackBOB  += tx.cashbackBOB
      u.cashbackUSDT += tx.cashbackUSDT
      u.puntos       += tx.puntos
    }
  }
  return Object.values(map).sort((a, b) => b.totalBOB - a.totalBOB)
}

// ── Detectar hoja por alias ────────────────────────────────────────────────
const ALIASES = {
  pagoQR:    ['pago qr','pagos qr'],
  cobroQR:   ['cobro qr','cobros qr'],
  depositos: ['depósitos','depositos'],
  retiros:   ['retiros','retiro'],
  transfers: ['transfers','transferencias'],
  extracto:  ['extracto'],
}
function findSheet(wb, keys) {
  for (const name of wb.SheetNames) {
    if (keys.some(k => name.toLowerCase().includes(k))) return wb.Sheets[name]
  }
  return null
}
const toJson = ws => ws ? XLSX.utils.sheet_to_json(ws, { defval:'' }) : []

function parseWorkbook(buffer) {
  const wb      = XLSX.read(buffer, { type:'buffer', cellDates:false })
  const pagoQR  = parseQR(toJson(findSheet(wb, ALIASES.pagoQR) || wb.Sheets[wb.SheetNames[0]]))
  const cobroQR = parseQR(toJson(findSheet(wb, ALIASES.cobroQR)))
  const users   = groupByUser(pagoQR)
  return { wb, pagoQR, cobroQR, users,
    sheetNames: wb.SheetNames,
    counts: { pagoQR:pagoQR.length, cobroQR:cobroQR.length, users:users.length } }
}

module.exports = { parseWorkbook, groupByUser, getLevel }

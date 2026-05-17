const router = require('express').Router()
const XLSX   = require('xlsx')
const multer = require('../middleware/upload')
const { saveSession } = require('../lib/store')

// ── Parseo de fecha "DD/MM/YYYY HH:MM:SS, UTC -04:00" ─────────────────────
function parseFecha(raw) {
  const m = String(raw || '').match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\s+(\d{1,2}):(\d{2})/)
  if (!m) return { fecha: String(raw || '').split(' ')[0], hora: '' }
  return {
    fecha: `${m[1].padStart(2,'0')}/${m[2].padStart(2,'0')}/${m[3]}`,
    hora:  `${m[4].padStart(2,'0')}:${m[5]}`,
  }
}

function parseNum(v) {
  const n = parseFloat(String(v ?? '').replace(/,/g, '.').replace(/[^\d.\-]/g, ''))
  return isNaN(n) ? 0 : n
}

// ── POST /api/upload ───────────────────────────────────────────────────────
router.post('/', multer.single('file'), (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No se recibió ningún archivo' })

    // Leer workbook desde buffer en memoria
    const wb = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: false })

    // Detectar hoja "Pago QR" (busca por nombre parcial, insensible a mayúsculas)
    const sheetName = wb.SheetNames.find(n => n.toLowerCase().includes('pago')) || wb.SheetNames[0]
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' })

    // Filtrar solo "Completed" y mapear columnas exactas del Excel real
    const txs = rows
      .filter(r => String(r['Estado'] || '').trim() === 'Completed')
      .map(r => {
        const { fecha, hora } = parseFecha(r['Fecha de creación'] || r['Fecha de Creacion'] || '')
        return {
          cotizacion: String(r['Número de cotización'] || r['Numero de cotizacion'] || '').trim(),
          fecha,
          hora,
          estado:    'Completed',
          usuario:   String(r['Creado por']         || '').trim(),
          cuenta:    String(r['Número de Cuenta']   || r['Numero de Cuenta'] || '').trim(),
          montoUSDT: parseNum(r['Monto intercambio']),   // columna G
          montoBOB:  parseNum(r['Monto Pagado']),         // columna H
          precio:    parseNum(r['Precio']) || 13.21,      // columna J
          comision:  parseNum(r['Comisión'] || r['Comision']), // columna K
        }
      })
      .filter(t => t.montoBOB > 0 || t.montoUSDT > 0)   // descartar filas vacías

    if (!txs.length) {
      return res.status(422).json({
        error: `Sin filas "Completed" en hoja "${sheetName}"`,
        sheetNames: wb.SheetNames,
      })
    }

    // Guardar en memoria y devolver resumen + transacciones limpias
    const sessionId = saveSession({ pagoQR: txs })

    res.json({
      sessionId,
      sheetUsed:  sheetName,
      sheetNames: wb.SheetNames,
      total:      txs.length,
      filename:   req.file.originalname,
      txs,
    })
  } catch (err) {
    next(err)
  }
})

module.exports = router

const router = require('express').Router()
const XLSX   = require('xlsx')
const multer = require('../middleware/upload')
const { saveSession } = require('../lib/store')
// Alias de columnas — primer nombre que exista en la fila gana
const C = {
  cotizacion: ['Número de cotización','Numero de cotizacion'],
  fecha:      ['Fecha de creación','Fecha de Creacion'],
  usuario:    ['Creado por'],
  cuenta:     ['Número de Cuenta','Numero de Cuenta'],
  montoUSDT:  ['Monto intercambio (USDT)','Monto intercambio'],
  montoBOB:   ['Monto Pagado (BOB)','Monto Pagado'],
  precio:     ['Precio (tipo de cambio)','Precio'],
  comision:   ['Comisión','Comision'],
}
const pick = (r, ks) => String(r[ks.find(k => r[k] != null)] ?? '').trim()
const num  = v => { const n = parseFloat(String(v).replace(/,/g,'.').replace(/[^\d.\-]/g,'')); return isNaN(n) ? 0 : n }
const parseFecha = s => {
  const m = String(s).match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\s*(\d{1,2}):(\d{2})/)
  return m ? { fecha:`${m[1].padStart(2,'0')}/${m[2].padStart(2,'0')}/${m[3]}`, hora:`${m[4].padStart(2,'0')}:${m[5]}` }
           : { fecha: String(s).split(' ')[0], hora: '' }
}
router.post('/', multer.single('file'), (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No se recibió ningún archivo' })
    const wb   = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: false })
    const name = wb.SheetNames.find(n => /pago qr/i.test(n))
              || wb.SheetNames.find(n => /pago/i.test(n))
              || wb.SheetNames[0]
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: '' })
    const txs = rows
      .filter(r => String(r['Estado']).trim() === 'Completed')
      .map(r => {
        const { fecha, hora } = parseFecha(pick(r, C.fecha))
        return {
          cotizacion: pick(r, C.cotizacion), fecha, hora,
          usuario:    pick(r, C.usuario),
          cuenta:     pick(r, C.cuenta),
          montoUSDT:  num(pick(r, C.montoUSDT)),
          montoBOB:   num(pick(r, C.montoBOB)),
          precio:     num(pick(r, C.precio)) || 13.21,
          comision:   num(pick(r, C.comision)),
        }
      })
      .filter(t => t.montoBOB > 0 || t.montoUSDT > 0)
    if (!txs.length) return res.status(422).json({ error: `Sin filas "Completed" en "${name}"`, sheetNames: wb.SheetNames })
    res.json({ sessionId: saveSession({ pagoQR: txs }), sheetUsed: name, total: txs.length, filename: req.file.originalname, txs })
  } catch (err) { next(err) }
})
module.exports = router

// ═══════════════════════════════════════════════════════════════════════════
//  BanexReintegra — Lógica de negocio
//  Basado en el Excel real de Banexcoin Bolivia
// ═══════════════════════════════════════════════════════════════════════════

// ── NIVELES ────────────────────────────────────────────────────────────────
// Umbral en BOB (Monto Pagado acumulado por usuario)
export const LEVELS = [
  { id:1, name:'Bronce', min:0,     max:499,      cashback:0.01,  mult:1,   color:'#CD7F32', next:'Plata'  },
  { id:2, name:'Plata',  min:500,   max:1999,     cashback:0.015, mult:1.5, color:'#A8B8C8', next:'Oro'    },
  { id:3, name:'Oro',    min:2000,  max:Infinity, cashback:0.02,  mult:2,   color:'#EF9F27', next:null     },
]

export function getLevel(totalBOB) {
  // Busca de mayor a menor para retornar el nivel correcto
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalBOB >= LEVELS[i].min) return LEVELS[i]
  }
  return LEVELS[0]
}

export function levelProgress(totalBOB) {
  const lvl = getLevel(totalBOB)
  if (lvl.id === LEVELS.length) return 100
  const next  = LEVELS.find(l => l.id === lvl.id + 1)
  if (!next) return 100
  const range = next.min - lvl.min
  const done  = totalBOB - lvl.min
  return Math.min(100, Math.max(0, Math.round((done / range) * 100)))
}

// ── CÁLCULO POR TRANSACCIÓN ────────────────────────────────────────────────
export function calcTx(tx, level) {
  const cashbackBOB  = tx.montoBOB * level.cashback
  const tc           = tx.precio > 0 ? tx.precio : 13.21
  const cashbackUSDT = cashbackBOB / tc
  const puntos       = Math.floor(tx.montoBOB * level.mult)
  return { cashbackBOB, cashbackUSDT, puntos }
}

// ── PARSEO DE FECHA/HORA ───────────────────────────────────────────────────
// Formato real del Excel: "15/04/2025 09:01:55, UTC -04:00"
// También soporta: serial Excel, ISO, DD/MM/YYYY HH:MM:SS, solo fecha

export function parseFechaHora(raw) {
  if (raw === null || raw === undefined || raw === '') return { fecha:'', hora:'' }
  const s = String(raw).trim()

  // Excel serial number (número entero o decimal de 5 dígitos)
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const d = excelSerialToDate(parseFloat(s))
    return { fecha: fmtDate(d), hora: fmtTime(d) }
  }

  // Formato real: "DD/MM/YYYY HH:MM:SS, UTC ±HH:MM"
  // o variantes: "DD/MM/YYYY HH:MM:SS" / "DD/MM/YYYY HH:MM"
  const m1 = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/)
  if (m1) {
    const [, d, mo, y, h, mi] = m1
    return {
      fecha: `${d.padStart(2,'0')}/${mo.padStart(2,'0')}/${y}`,
      hora:  `${h.padStart(2,'0')}:${mi}`,
    }
  }

  // ISO: "YYYY-MM-DDTHH:MM:SS" o "YYYY-MM-DD HH:MM"
  const iso = s.match(/(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})/)
  if (iso) {
    const [, y, mo, d, h, mi] = iso
    return { fecha:`${d}/${mo}/${y}`, hora:`${h}:${mi}` }
  }

  // Solo fecha "DD/MM/YYYY" o "YYYY-MM-DD"
  const mDate = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/)
  if (mDate) {
    const [, d, mo, y] = mDate
    return { fecha:`${d.padStart(2,'0')}/${mo.padStart(2,'0')}/${y}`, hora:'' }
  }
  const mDateISO = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (mDateISO) {
    const [, y, mo, d] = mDateISO
    return { fecha:`${d}/${mo}/${y}`, hora:'' }
  }

  return { fecha: s, hora: '' }
}

function excelSerialToDate(serial) {
  // Excel epoch: 1 enero 1900 (con bug del año bisiesto 1900)
  return new Date((serial - 25569) * 86400 * 1000)
}
function fmtDate(d) {
  return `${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${d.getUTCFullYear()}`
}
function fmtTime(d) {
  return `${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`
}

// ── PARSE HOJA "PAGO QR" / "COBRO QR" ─────────────────────────────────────
// Columnas reales (en orden):
//   A: Número de cotización
//   B: Fecha de creación       → "15/04/2025 09:01:55, UTC -04:00"
//   C: Estado                  → filtrar SOLO "Completed"
//   D: Side Cliente
//   E: Creado por              → username del cliente
//   F: Número de Cuenta
//   G: Monto intercambio       → monto en USDT
//   H: Monto Pagado            → monto en BOB
//   I: Moneda
//   J: Precio                  → tipo de cambio BOB/USDT
//   K: Comisión

export function parseRows(rawRows) {
  const valid = []
  for (const r of rawRows) {
    // ── Estado: SOLO "Completed" (datos reales) ──
    const estado = String(
      r['Estado'] || r['estado'] || r['Status'] || ''
    ).trim()

    // Aceptar "Completed" del Excel real + "Finalizado"/"Aprobado" para demo
    if (!['Completed', 'Finalizado', 'Aprobado'].includes(estado)) continue

    // ── Fecha ──
    const fechaRaw = r['Fecha de creación'] || r['Fecha de Creacion'] ||
                     r['Fecha de creacion'] || r['Fecha']             ||
                     r['fecha']             || ''
    const { fecha, hora } = parseFechaHora(fechaRaw)

    // ── Montos ──
    // G: "Monto intercambio" = USDT
    // H: "Monto Pagado"      = BOB
    const montoUSDT = parseNum(
      r['Monto intercambio'] || r['Monto Intercambio'] ||
      r['Monto USDT']        || r['montoUSDT']         || 0
    )
    const montoBOB = parseNum(
      r['Monto Pagado'] || r['Monto pagado'] ||
      r['montoBOB']     || 0
    )

    // ── Tipo de cambio ──
    const precio = parseNum(r['Precio'] || r['precio'] || 0) || 13.21

    // ── Comisión ──
    const comision = parseNum(
      r['Comisión'] || r['Comision'] || r['comision'] || r['Comision '] || 0
    )

    // Ignorar filas vacías
    if (montoBOB === 0 && montoUSDT === 0) continue

    valid.push({
      cotizacion:  String(
        r['Número de cotización'] || r['Numero de cotizacion'] ||
        r['Número de Cotización'] || r['cotizacion']           || ''
      ).trim(),
      fecha,
      hora,
      fechaRaw:    String(fechaRaw),
      estado,
      sideCliente: String(r['Side Cliente'] || r['Side cliente'] || '').trim(),
      usuario:     String(
        r['Creado por'] || r['Creado Por'] || r['creado_por'] ||
        r['usuario']    || ''
      ).trim(),
      cuenta:      String(
        r['Número de Cuenta'] || r['Numero de Cuenta'] ||
        r['Cuenta']           || r['cuenta']           || ''
      ).trim(),
      moneda:      String(r['Moneda'] || r['moneda'] || 'BOB').trim(),
      montoBOB,
      montoUSDT,
      precio,
      comision,
    })
  }
  return valid
}

// ── PARSE HOJA "DEPÓSITOS" / "RETIROS" ────────────────────────────────────
// Columnas: User ID, Account ID, Account Name, Local Time,
//           Crypto Quantity, Product, Ticket Status, [Crypto Fee]

export function parseDepositos(rawRows) {
  return rawRows.map((r, i) => {
    const { fecha, hora } = parseFechaHora(
      r['Local Time'] || r['Fecha'] || r['Date'] || ''
    )
    return {
      _id:       i,
      userId:    String(r['User ID']       || r['UserID']      || '').trim(),
      accountId: String(r['Account ID']    || r['AccountID']   || '').trim(),
      nombre:    String(r['Account Name']  || r['Nombre']      || '').trim(),
      fecha,
      hora,
      cantidad:  parseNum(r['Crypto Quantity'] || r['Cantidad'] || 0),
      producto:  String(r['Product']       || r['Producto']    || '').trim(),
      estado:    String(r['Ticket Status'] || r['Estado']      || '').trim(),
      fee:       parseNum(r['Crypto Fee']  || r['Fee']         || 0),
    }
  }).filter(r => r.userId || r.nombre || r.cantidad > 0)
}

// ── PARSE HOJA "TRANSFERS" ─────────────────────────────────────────────────

export function parseTransfers(rawRows) {
  return rawRows.map((r, i) => {
    const { fecha, hora } = parseFechaHora(
      r['Local Time'] || r['Fecha'] || r['Date'] || ''
    )
    return {
      _id:    i,
      from:   String(r['From']   || r['Sender']   || r['De']   || r['User ID'] || '').trim(),
      to:     String(r['To']     || r['Receiver'] || r['Para'] || '').trim(),
      amount: parseNum(r['Amount'] || r['Monto'] || r['Crypto Quantity'] || 0),
      moneda: String(r['Currency'] || r['Moneda'] || r['Product'] || '').trim(),
      fecha,
      hora,
      estado: String(r['Status'] || r['Estado'] || r['Ticket Status'] || '').trim(),
    }
  }).filter(r => r.from || r.to || r.amount > 0)
}

// ── PARSE HOJA "EXTRACTO DE PAGOS" ────────────────────────────────────────
// Columnas: Fecha, Hora, Código de transacción, Importe en bolivianos

export function parseExtracto(rawRows) {
  return rawRows.map((r, i) => {
    // La fecha puede venir en columna "Fecha" o combinada
    const fechaRaw = r['Fecha'] || ''
    const horaRaw  = r['Hora']  || ''
    const { fecha } = parseFechaHora(fechaRaw)
    return {
      _id:     i,
      fecha,
      hora:    String(horaRaw).trim(),
      codigo:  String(
        r['Código de transacción'] || r['Codigo de transaccion'] ||
        r['Código']                || r['Codigo']                || ''
      ).trim(),
      importe: parseNum(
        r['Importe en bolivianos'] || r['Importe'] || r['Monto'] || 0
      ),
    }
  }).filter(r => r.codigo || r.importe > 0)
}

// ── AGRUPAR POR USUARIO ────────────────────────────────────────────────────

export function groupByUser(txs) {
  const map = {}
  for (const tx of txs) {
    const key = tx.usuario || 'Desconocido'
    if (!map[key]) {
      map[key] = {
        usuario: key,
        cuenta:  tx.cuenta,
        totalBOB:  0, totalUSDT:  0,
        totalCashbackBOB: 0, totalCashbackUSDT: 0,
        totalPuntos: 0, txCount: 0,
        txs: [], tcSum: 0,
      }
    }
    const u = map[key]
    u.totalBOB  += tx.montoBOB
    u.totalUSDT += tx.montoUSDT
    u.tcSum     += tx.precio
    u.txCount   += 1
    u.txs.push(tx)
  }

  for (const u of Object.values(map)) {
    u.nivel      = getLevel(u.totalBOB)
    u.tcPromedio = u.txCount > 0 ? u.tcSum / u.txCount : 13.21
    // Calcular cashback y puntos por transacción
    for (const tx of u.txs) {
      const c = calcTx(tx, u.nivel)
      tx.cashbackBOB  = c.cashbackBOB
      tx.cashbackUSDT = c.cashbackUSDT
      tx.puntos       = c.puntos
      u.totalCashbackBOB  += c.cashbackBOB
      u.totalCashbackUSDT += c.cashbackUSDT
      u.totalPuntos       += c.puntos
    }
  }

  return Object.values(map).sort((a, b) => b.totalBOB - a.totalBOB)
}

// ── HELPERS ────────────────────────────────────────────────────────────────

export function parseNum(v) {
  if (v === null || v === undefined || v === '') return 0
  // Limpiar: quitar espacios, comas como separador de miles, mantener punto decimal
  const cleaned = String(v).trim().replace(/\s/g, '').replace(/,(?=\d{3})/g, '')
  const n = parseFloat(cleaned.replace(',', '.'))
  return isNaN(n) ? 0 : n
}

export function dateLabel(fechaStr) {
  if (!fechaStr) return ''
  const parts = fechaStr.split('/')
  if (parts.length < 3) return fechaStr
  const [d, m, y] = parts
  const date  = new Date(+y, +m - 1, +d)
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const yest  = new Date(today); yest.setDate(yest.getDate() - 1)
  if (date.getTime() === today.getTime()) return 'Hoy'
  if (date.getTime() === yest.getTime())  return 'Ayer'
  const dias  = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
  const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
  return `${dias[date.getDay()]} ${+d} ${meses[+m - 1]}`
}

export function dateLabelLong(fechaStr) {
  if (!fechaStr) return ''
  const parts = fechaStr.split('/')
  if (parts.length < 3) return fechaStr
  const [d, m, y] = parts
  const date  = new Date(+y, +m - 1, +d)
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const yest  = new Date(today); yest.setDate(yest.getDate() - 1)
  if (date.getTime() === today.getTime()) return 'Hoy'
  if (date.getTime() === yest.getTime())  return 'Ayer'
  const dias  = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']
  const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
  return `${dias[date.getDay()]} ${+d} de ${meses[+m - 1]}`
}

export function fmt2(n)    { return Number(n || 0).toFixed(2) }
export function fmt4(n)    { return Number(n || 0).toFixed(4) }
export function fmtBOB(n)  { return `Bs. ${fmt2(n)}` }
export function fmtUSDT(n) { return `${fmt4(n)} USDT` }
export function fmtPts(n)  { return `${Math.round(n || 0).toLocaleString()} pts` }
export function fmtNum(n)  { return Number(n || 0).toLocaleString('es-BO', { minimumFractionDigits:2, maximumFractionDigits:2 }) }

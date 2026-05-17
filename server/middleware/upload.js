const multer = require('multer')
const path   = require('path')

const storage = multer.memoryStorage()

const fileFilter = (_req, file, cb) => {
  const allowed = ['.xlsx', '.xls', '.csv']
  const ext = path.extname(file.originalname).toLowerCase()
  if (allowed.includes(ext)) {
    cb(null, true)
  } else {
    cb(new Error(`Formato no soportado: ${ext}. Use .xlsx, .xls o .csv`))
  }
}

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB máx
})

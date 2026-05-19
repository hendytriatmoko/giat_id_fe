const express = require("express")
const multer = require("multer")
const path = require("path")
const fs = require("fs")

const app = express()

// Pastikan folder ada
const uploadFolder = path.join(__dirname, "../static/topologi")
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true })
}

// Konfigurasi multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder)
  },
  filename: (req, file, cb) => {
    // ambil nama dari formData → "namaFile", kalau tidak ada pakai originalname
    let namaFile = req.body.namaFile || path.parse(file.originalname).name
    let ext = path.extname(file.originalname) || ".png"

    const finalName = `${namaFile}${ext}`
    const filePath = path.join(uploadFolder, finalName)

    // replace kalau ada file lama
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }

    cb(null, finalName)
  }
})

const upload = multer({ storage })

// Endpoint: POST /api/topupload
app.post("/", upload.single("file"), (req, res) => {
  res.json({
    success: true,
    filename: req.file.filename,
    url: "/topologi/" + req.file.filename
  })
})

// serve folder topologi → supaya bisa diakses langsung
app.use("/topologi", express.static(uploadFolder))

module.exports = app

import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

export async function exportBA(data, summary, bulan, tahun) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Data BA");

  // === HEADER ===
  const header = [
    "NOMOR URUT",
    "TANGGAL BA",
    "NOMOR BA",
    "UKPD",
    "OPD",
    "JENIS PEKERJAAN",
    "KETERANGAN PEKERJAAN",
    "FORMAT ASN"
  ];

  ws.addRow(header);
  ws.getRow(1).font = { bold: true };

  ws.columns = [
    { width: 10 },
    { width: 10 },
    { width: 15 },
    { width: 50 },
    { width: 50 },
    { width: 40 },
    { width: 100 },
    { width: 100 },
  ];

  // === WARNA ROW BERDASARKAN JENIS PEKERJAAN ===
  const colorMap = {
    "Pemeliharaan/Survey": "EFFFF0",     // hijau sangat muda (aktivitas monitoring/maintenance)
    "Troubleshooting": "FFE5E5",         // merah muda (indikasi problem/issue)
    "Instalasi": "FFF7E6",               // kuning muda (setup/implementasi)
    "Penataan": "F3E8FF",               // ungu muda (rapih, pengaturan)
    "Konfigurasi": "E8F0FF",            // biru muda (setting/system)
    "Pemeriksaan Perangkat": "FFF0F5",  // pink sangat muda (checking/inspeksi)
    "Multimedia": "E8F4FF"              // biru muda (media/visual)
  };

  // === DATA TABLE ===
  data.forEach((item, i) => {
    const row = ws.addRow([
      i + 1,
      item.tanggal,
      item.nomor_ba,
      item.ukpd,
      item.opd,
      item.jenis,
      item.keterangan,
      item.format_asn,
    ]);

    const bg = colorMap[item.jenis] || "FFFFFF";

    row.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: bg },
      };
    });
  });

  // === SPACE ===
  ws.addRow([]);
  ws.addRow([]);

  // === KESIMPULAN TITLE ===
  ws.addRow(["KESIMPULAN"]);
  ws.getRow(ws.lastRow.number).font = { bold: true, size: 13 };

  // === HEADER KESIMPULAN ===
  ws.addRow(["Jenis Pekerjaan", "Jumlah"]);
  ws.getRow(ws.lastRow.number).font = { bold: true };

  // === ISI KESIMPULAN (DIBERI WARNA) ===
  Object.entries(summary).forEach(([jenis, jumlah]) => {
    const row = ws.addRow([jenis, jumlah]);

    const bg = colorMap[jenis] || "FFFFFF";

    row.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: bg },
      };
    });
  });

  // Ukuran kolom kesimpulan
  ws.getColumn(1).width = 30;
  ws.getColumn(2).width = 12;

  // === DOWNLOAD ===
  const buffer = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `laporan_BA_${bulan}_${tahun}.xlsx`);
}

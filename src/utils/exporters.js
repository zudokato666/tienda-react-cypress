import ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { tienda } from '../data/tienda';

const BRAND_GREEN = 'FF2F9E5B';
const BRAND_GREEN_LIGHT = 'FFE4F5EA';
const BRAND_DARK = 'FF14291D';
const GREY = 'FF7A7A7A';

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * PDF — encabezado de marca, tarjetas de resumen con los números
 * clave, tabla con franjas alternadas, y fila de TOTAL al final.
 *
 * options:
 *  - subtitle: texto bajo el título (ej. filtros aplicados)
 *  - summaryCards: [{ label, value }] — tarjetas arriba de la tabla
 *  - totalsRow: array del mismo largo que headers, con el total ya calculado
 */
export function exportToPDF(filename, title, headers, rows, options = {}) {
  const { subtitle, summaryCards, totalsRow } = options;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Franja de marca
  doc.setFillColor(47, 158, 91);
  doc.rect(0, 0, pageWidth, 20, 'F');
  doc.setFillColor(255, 255, 255);
  doc.rect(14, 6, 7, 7, 'F');
  doc.setFont(undefined, 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text(tienda.nombre.toUpperCase(), 25, 12);

  // Título y subtítulo
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.setTextColor(20, 41, 29);
  doc.text(title, 14, 30);

  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  const generatedLine = `Generado el ${new Date().toLocaleString('es-CO')}`;
  doc.text(subtitle ? `${subtitle}  ·  ${generatedLine}` : generatedLine, 14, 36);

  let startY = 42;

  // Tarjetas de resumen
  if (summaryCards && summaryCards.length) {
    const gap = 5;
    const cardWidth = (pageWidth - 28 - gap * (summaryCards.length - 1)) / summaryCards.length;
    summaryCards.forEach((card, i) => {
      const x = 14 + i * (cardWidth + gap);
      doc.setDrawColor(199, 222, 204);
      doc.setFillColor(242, 247, 243);
      doc.roundedRect(x, startY, cardWidth, 20, 1.5, 1.5, 'FD');
      doc.setFont(undefined, 'bold');
      doc.setFontSize(12);
      doc.setTextColor(20, 41, 29);
      doc.text(String(card.value), x + 5, startY + 9);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(120, 120, 120);
      doc.text(card.label, x + 5, startY + 16, { maxWidth: cardWidth - 8 });
    });
    startY += 28;
  }

  autoTable(doc, {
    startY,
    head: [headers],
    body: rows,
    foot: totalsRow ? [totalsRow] : undefined,
    styles: { fontSize: 8, cellPadding: 3, textColor: [20, 41, 29] },
    headStyles: { fillColor: [47, 158, 91], textColor: 255, fontStyle: 'bold' },
    footStyles: { fillColor: [228, 245, 234], textColor: [20, 41, 29], fontStyle: 'bold', lineWidth: { top: 0.5 } },
    alternateRowStyles: { fillColor: [248, 250, 248] },
    margin: { left: 14, right: 14 },
  });

  // Numeración de página (se hace después, cuando ya se sabe el total de páginas)
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - 32, doc.internal.pageSize.getHeight() - 8);
  }

  doc.save(`${filename}.pdf`);
}

/**
 * Excel (.xlsx) — encabezado con color de marca, encabezados en
 * negrita, franjas alternadas, y fila de TOTAL en negrita al final.
 * Usa ExcelJS (a diferencia de la librería anterior, esta sí escribe
 * estilos reales: colores, negritas, anchos de columna).
 */
export async function exportToExcel(filename, title, headers, rows, totalsRow) {
  const wb = new ExcelJS.Workbook();
  wb.creator = tienda.nombre;
  wb.created = new Date();

  const ws = wb.addWorksheet('Datos', {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  // Título
  ws.mergeCells(1, 1, 1, headers.length);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = { bold: true, size: 14, color: { argb: BRAND_DARK } };

  // Subtítulo (fecha de generación)
  ws.mergeCells(2, 1, 2, headers.length);
  const subtitleCell = ws.getCell(2, 1);
  subtitleCell.value = `${tienda.nombre} — Generado el ${new Date().toLocaleString('es-CO')}`;
  subtitleCell.font = { italic: true, size: 9, color: { argb: GREY } };

  // Fila 3 vacía como respiro visual
  ws.addRow([]);

  // Encabezados (fila 4)
  const headerRow = ws.addRow(headers);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_GREEN } };
    cell.alignment = { vertical: 'middle' };
  });

  // Filas de datos, con franjas alternadas
  rows.forEach((row, idx) => {
    const r = ws.addRow(row);
    if (idx % 2 === 1) {
      r.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF7FAF8' } };
      });
    }
  });

  // Fila de TOTAL, en negrita y resaltada
  if (totalsRow) {
    const tRow = ws.addRow(totalsRow);
    tRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: BRAND_DARK } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_GREEN_LIGHT } };
      cell.border = { top: { style: 'medium', color: { argb: BRAND_GREEN } } };
    });
  }

  // Anchos de columna automáticos según el contenido
  headers.forEach((h, i) => {
    let maxLen = String(h || '').length;
    rows.forEach((row) => {
      maxLen = Math.max(maxLen, String(row[i] ?? '').length);
    });
    ws.getColumn(i + 1).width = Math.min(Math.max(maxLen + 4, 12), 42);
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  downloadBlob(blob, `${filename}.xlsx`);
}

/**
 * Archivo plano (.csv) — con título, fecha de generación, y fila de
 * TOTAL al final. Compatible con Excel/Sheets sin librerías extra.
 */
export function exportToCSV(filename, title, headers, rows, totalsRow) {
  function escapeCell(v) {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  const lines = [];
  lines.push([title]);
  lines.push([`${tienda.nombre} — Generado el ${new Date().toLocaleString('es-CO')}`]);
  lines.push([]);
  lines.push(headers);
  rows.forEach((r) => lines.push(r));
  if (totalsRow) lines.push(totalsRow);

  const csv = '\uFEFF' + lines.map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `${filename}.csv`);
}

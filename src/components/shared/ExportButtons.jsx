import { exportToPDF, exportToExcel, exportToCSV } from '../../utils/exporters';

/**
 * `getData` es una función que devuelve:
 *   { headers, rows, totalsRow, summaryCards, subtitle }
 * — se llama justo al momento de exportar, así siempre exporta lo
 * que se está viendo en pantalla (con los filtros/búsqueda aplicados).
 *
 * - totalsRow: array del mismo largo que headers, con el total ya
 *   calculado (aparece al final de la tabla en los 3 formatos).
 * - summaryCards: [{ label, value }] — solo se usan en el PDF, como
 *   tarjetas de resumen arriba de la tabla.
 * - subtitle: texto opcional bajo el título del PDF (ej. filtros activos).
 */
export default function ExportButtons({ filename, title, getData }) {
  async function handle(type) {
    const { headers, rows, totalsRow, summaryCards, subtitle } = getData();
    if (rows.length === 0) {
      alert('No hay datos para exportar con los filtros actuales.');
      return;
    }
    if (type === 'pdf') exportToPDF(filename, title, headers, rows, { totalsRow, summaryCards, subtitle });
    if (type === 'excel') await exportToExcel(filename, title, headers, rows, totalsRow);
    if (type === 'csv') exportToCSV(filename, title, headers, rows, totalsRow);
  }

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <button className="filter-btn" onClick={() => handle('pdf')}>
        📄 PDF
      </button>
      <button className="filter-btn" onClick={() => handle('excel')}>
        📊 Excel
      </button>
      <button className="filter-btn" onClick={() => handle('csv')}>
        📁 CSV
      </button>
    </div>
  );
}

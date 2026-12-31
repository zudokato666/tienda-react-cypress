import { useEffect, useMemo, useState } from 'react';
import { getAllOrders } from '../../services/ordersApi';
import { formatPrice } from '../../utils/formatPrice';
import AdminNav from './AdminNav';
import ExportButtons from '../shared/ExportButtons';
import { useOrdersRealtime } from '../../hooks/useOrdersRealtime';
import { tienda } from '../../data/tienda';

const RANGES = [
  { id: 'today', label: 'Hoy' },
  { id: 'week', label: 'Últimos 7 días' },
  { id: 'month', label: 'Últimos 30 días' },
  { id: 'custom', label: 'Personalizado' },
];

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function Summary() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const [range, setRange] = useState('week');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  useEffect(() => {
    getAllOrders()
      .then(setOrders)
      .catch((err) => setError(err.message || 'No se pudieron cargar los pedidos.'));
  }, []);

  useOrdersRealtime(() => {
    getAllOrders()
      .then(setOrders)
      .catch((err) => setError(err.message || 'No se pudieron cargar los pedidos.'));
  });

  const { rangeStart, rangeEnd } = useMemo(() => {
    if (range === 'today') return { rangeStart: startOfToday(), rangeEnd: new Date() };
    if (range === 'week') return { rangeStart: daysAgo(7), rangeEnd: new Date() };
    if (range === 'month') return { rangeStart: daysAgo(30), rangeEnd: new Date() };
    // custom
    const start = customStart ? new Date(customStart + 'T00:00:00') : daysAgo(30);
    const end = customEnd ? new Date(customEnd + 'T23:59:59') : new Date();
    return { rangeStart: start, rangeEnd: end };
  }, [range, customStart, customEnd]);

  if (error) {
    return (
      <div className="admin-shell">
        <div className="admin-header">
          <h1>Resumen — {tienda.nombre}</h1>
          <AdminNav />
        </div>
        <div className="admin-error">{error}</div>
      </div>
    );
  }

  if (orders === null) {
    return (
      <div className="admin-shell">
        <div className="admin-header">
          <h1>Resumen — {tienda.nombre}</h1>
          <AdminNav />
        </div>
        <div className="admin-loading">Cargando indicadores…</div>
      </div>
    );
  }

  // ---- Indicadores en vivo (no dependen del rango de fechas) ----
  const pendingCount = orders.filter((o) => o.status === 'pendiente').length;
  const processingCount = orders.filter((o) => o.status === 'en_proceso').length;
  const todayCount = orders.filter((o) => new Date(o.created_at) >= startOfToday()).length;

  // ---- Filtrado por rango para ventas y ranking ----
  const ordersInRange = orders.filter((o) => {
    const d = new Date(o.created_at);
    return d >= rangeStart && d <= rangeEnd;
  });
  const acceptedInRange = ordersInRange.filter((o) => o.status === 'aceptada');
  const salesTotal = acceptedInRange.reduce((acc, o) => acc + Number(o.total || 0), 0);
  const salesCount = acceptedInRange.length;

  // Ranking de productos más vendidos (solo pedidos aceptados, dentro del rango)
  const productMap = {};
  acceptedInRange.forEach((o) => {
    (o.order_items || []).forEach((item) => {
      const key = item.product_id ?? item.product_name;
      if (!productMap[key]) {
        productMap[key] = {
          name: item.product_name,
          image: item.product_image,
          units: 0,
          revenue: 0,
        };
      }
      productMap[key].units += item.quantity;
      productMap[key].revenue += Number(item.subtotal || 0);
    });
  });
  const ranking = Object.values(productMap)
    .sort((a, b) => b.units - a.units)
    .slice(0, 10);

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Resumen — {tienda.nombre}</h1>
        <AdminNav />
      </div>

      {/* Indicadores en vivo */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{pendingCount}</span>
          <span className="stat-label">Pedidos pendientes</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{processingCount}</span>
          <span className="stat-label">Pedidos en proceso</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{todayCount}</span>
          <span className="stat-label">Pedidos de hoy</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{formatPrice(salesTotal)}</span>
          <span className="stat-label">Ventas del periodo seleccionado</span>
        </div>
      </div>

      {/* Filtro de rango */}
      <div className="section-head" style={{ margin: '32px 0 16px', padding: 0, border: 'none' }}>
        <h2>// Productos más vendidos</h2>
        <span>{salesCount} venta(s) confirmada(s) en el periodo</span>
      </div>

      <div className="filters" style={{ padding: 0, border: 'none', marginBottom: 20 }}>
        {RANGES.map((r) => (
          <button
            key={r.id}
            className={`filter-btn ${range === r.id ? 'active' : ''}`}
            onClick={() => setRange(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>

      {range === 'custom' && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 }}>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Desde</label>
            <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Hasta</label>
            <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
          </div>
        </div>
      )}

      <p style={{ fontSize: 11, color: 'var(--ink-faint)', marginBottom: 16 }}>
        El ranking y las ventas solo cuentan pedidos con estado "Aceptada" (ventas confirmadas).
        Los indicadores de arriba (pendientes, en proceso, de hoy) siempre muestran el estado
        actual, sin importar el rango seleccionado.
      </p>

      <div style={{ marginBottom: 16 }}>
        <ExportButtons
          filename={`${tienda.slug}-productos-mas-vendidos`}
          title={`Productos más vendidos — ${RANGES.find((r) => r.id === range)?.label}`}
          getData={() => {
            const totalUnits = ranking.reduce((acc, p) => acc + p.units, 0);
            const totalRevenue = ranking.reduce((acc, p) => acc + p.revenue, 0);
            return {
              subtitle: `Solo pedidos "Aceptada" · Periodo: ${rangeStart.toLocaleDateString('es-CO')} — ${rangeEnd.toLocaleDateString('es-CO')}`,
              summaryCards: [
                { label: 'Ventas del periodo', value: formatPrice(salesTotal) },
                { label: 'Pedidos aceptados', value: salesCount },
                { label: 'Productos distintos', value: ranking.length },
                { label: 'Unidades vendidas', value: totalUnits },
              ],
              headers: ['#', 'Producto', 'Unidades vendidas', 'Ingresos'],
              rows: ranking.map((p, i) => [i + 1, p.name, p.units, formatPrice(p.revenue)]),
              totalsRow: ['', 'TOTAL', totalUnits, formatPrice(totalRevenue)],
            };
          }}
        />
      </div>

      {ranking.length === 0 ? (
        <div className="admin-empty">No hay ventas confirmadas en este periodo.</div>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>#</th>
              <th>Producto</th>
              <th>Unidades vendidas</th>
              <th>Ingresos</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((p, i) => (
              <tr key={p.name + i}>
                <td>
                  {p.image ? (
                    <img className="admin-thumb" src={p.image} alt="" />
                  ) : (
                    <div className="admin-thumb" />
                  )}
                </td>
                <td>{i + 1}</td>
                <td>{p.name}</td>
                <td>{p.units}</td>
                <td>{formatPrice(p.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

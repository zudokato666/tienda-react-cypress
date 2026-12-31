import { useEffect, useState } from 'react';
import { getAllOrders, updateOrderStatus, getOrderHistory } from '../../services/ordersApi';
import { findCountryByIso } from '../../data/countries';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../shared/Pagination';
import AdminNav from './AdminNav';
import SearchInput from '../shared/SearchInput';
import ExportButtons from '../shared/ExportButtons';
import { useOrdersRealtime } from '../../hooks/useOrdersRealtime';
import { playNotificationBeep } from '../../utils/notificationSound';
import { tienda } from '../../data/tienda';

const PAGE_SIZE = 8;

const STATUS_LABELS = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  aceptada: 'Aceptada',
  denegada: 'Denegada',
};
const STATUS_CLASS = {
  pendiente: 'pending',
  en_proceso: 'processing',
  aceptada: 'accepted',
  denegada: 'denied',
};
const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'pendiente', label: 'Pendiente' },
  { id: 'en_proceso', label: 'En proceso' },
  { id: 'aceptada', label: 'Aceptada' },
  { id: 'denegada', label: 'Denegada' },
];

function formatPrice(n) {
  return '$' + Number(n || 0).toLocaleString('es-CO');
}

export default function Orders() {
  const { role } = useAuth();
  const isPrincipal = role === 'admin_principal';
  const canSeeWhoChanged = role === 'admin_principal' || role === 'admin';
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [historyOrder, setHistoryOrder] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [exportStatuses, setExportStatuses] = useState(['pendiente', 'en_proceso', 'aceptada', 'denegada']);

  const [newOrderNotice, setNewOrderNotice] = useState(null);

  useOrdersRealtime((payload) => {
    load();
    if (payload?.eventType === 'INSERT') {
      playNotificationBeep();
      setNewOrderNotice(`Llegó un pedido nuevo #${payload.new?.order_number ?? ''}`);
      setTimeout(() => setNewOrderNotice(null), 6000);
    }
  });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los pedidos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleStatusChange(order, newStatus) {
    setUpdatingId(order.id);
    setError(null);
    try {
      await updateOrderStatus(order.id, newStatus);
      await load();
    } catch (err) {
      setError(err.message || 'No se pudo cambiar el estado del pedido.');
    } finally {
      setUpdatingId(null);
    }
  }

  const list = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  const searched = search.trim()
    ? list.filter((o) => {
        const q = search.trim().toLowerCase();
        const client = o.profiles;
        return (
          String(o.order_number).includes(q) ||
          (client?.full_name || '').toLowerCase().includes(q) ||
          (client?.phone_number || '').includes(q) ||
          STATUS_LABELS[o.status].toLowerCase().includes(q) ||
          new Date(o.created_at).toLocaleDateString('es-CO').includes(q)
        );
      })
    : list;

  const totalPages = Math.max(1, Math.ceil(searched.length / PAGE_SIZE));
  const pageList = searched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }

  function toggleExportStatus(statusId) {
    setExportStatuses((prev) =>
      prev.includes(statusId) ? prev.filter((s) => s !== statusId) : [...prev, statusId]
    );
  }

  // Lo que realmente se descarga: por los estados marcados abajo,
  // no por la pestaña que estés viendo en pantalla — así puedes
  // combinar cualquier mezcla (ej. solo "En proceso" + "Aceptada").
  const exportSet = orders.filter((o) => {
    const matchesStatus = exportStatuses.includes(o.status);
    if (!matchesStatus) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    const client = o.profiles;
    return (
      String(o.order_number).includes(q) ||
      (client?.full_name || '').toLowerCase().includes(q) ||
      (client?.phone_number || '').includes(q) ||
      STATUS_LABELS[o.status].toLowerCase().includes(q) ||
      new Date(o.created_at).toLocaleDateString('es-CO').includes(q)
    );
  });

  function handleFilterChange(id) {
    setFilter(id);
    setPage(1);
  }

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Pedidos — {tienda.nombre}</h1>
        <AdminNav />
      </div>

      {error && <div className="admin-error">{error}</div>}

      {newOrderNotice && (
        <div
          className="admin-error"
          style={{ background: '#E4F5EA', borderColor: '#8FD1A8', color: '#1E6B3D', fontWeight: 700 }}
        >
          🔔 {newOrderNotice}
        </div>
      )}

      <SearchInput
        value={search}
        onChange={handleSearchChange}
        placeholder="Buscar por # de pedido, cliente, teléfono, estado o fecha…"
      />

      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            flexWrap: 'wrap',
            marginBottom: 10,
            padding: '10px 12px',
            border: '1px dashed var(--line)',
            background: 'var(--bg)',
          }}
        >
          <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: 'var(--ink-faint)' }}>
            Incluir en la descarga:
          </span>
          {FILTERS.filter((f) => f.id !== 'all').map((f) => (
            <label key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--ink-soft)' }}>
              <input
                type="checkbox"
                checked={exportStatuses.includes(f.id)}
                onChange={() => toggleExportStatus(f.id)}
                style={{ width: 'auto' }}
              />
              {f.label}
            </label>
          ))}
        </div>

        <ExportButtons
          filename={`${tienda.slug}-pedidos`}
          title={`Listado de pedidos — ${tienda.nombre}`}
          getData={() => {
            const totalSum = exportSet.reduce((acc, o) => acc + Number(o.total || 0), 0);
            const countByStatus = (status) => exportSet.filter((o) => o.status === status).length;
            const statusLabels = exportStatuses.map((s) => STATUS_LABELS[s]).join(', ') || 'Ninguno';
            return {
              subtitle: `Estados incluidos: ${statusLabels}${search.trim() ? ` · Búsqueda: "${search.trim()}"` : ''}`,
              summaryCards: [
                { label: 'Pedidos', value: exportSet.length },
                { label: 'Total acumulado', value: formatPrice(totalSum) },
                { label: 'Pendientes', value: countByStatus('pendiente') },
                { label: 'Aceptados', value: countByStatus('aceptada') },
              ],
              headers: ['# Pedido', 'Cliente', 'Teléfono', 'Fecha', 'Total', 'Estado'],
              rows: exportSet.map((o) => [
                o.order_number,
                o.profiles?.full_name || '—',
                o.profiles?.phone_number
                  ? `${findCountryByIso(o.profiles.phone_country_iso).code} ${o.profiles.phone_number}`
                  : '—',
                new Date(o.created_at).toLocaleDateString('es-CO'),
                formatPrice(o.total),
                STATUS_LABELS[o.status],
              ]),
              totalsRow: ['', '', '', 'TOTAL', formatPrice(totalSum), `${exportSet.length} pedidos`],
            };
          }}
        />
      </div>

      <div className="filters" style={{ padding: 0, border: 'none', marginBottom: 20 }}>
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={`filter-btn ${filter === f.id ? 'active' : ''}`}
            onClick={() => handleFilterChange(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <div className="admin-loading">Cargando pedidos…</div>}

      {!loading && searched.length === 0 && (
        <div className="admin-empty">No hay pedidos en este filtro.</div>
      )}

      {!loading && searched.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>Pedido</th>
              <th>Cliente</th>
              <th>Fecha</th>
              <th>Total</th>
              <th>Estado</th>
              {canSeeWhoChanged && <th>Último cambio por</th>}
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pageList.map((o) => {
              const client = o.profiles;
              const country = client ? findCountryByIso(client.phone_country_iso) : null;
              const firstItem = (o.order_items || [])[0];
              const lastChange = (o.order_history || [])
                .slice()
                .sort((a, b) => new Date(b.changed_at) - new Date(a.changed_at))[0];
              return (
                <tr key={o.id}>
                  <td>
                    {firstItem?.product_image ? (
                      <img className="admin-thumb" src={firstItem.product_image} alt="" />
                    ) : (
                      <div className="admin-thumb" />
                    )}
                    {(o.order_items || []).length > 1 && (
                      <div style={{ fontSize: 9, color: 'var(--ink-faint)', marginTop: 2 }}>
                        +{o.order_items.length - 1} más
                      </div>
                    )}
                  </td>
                  <td>
                    <strong>#{o.order_number}</strong>
                    <br />
                    <button
                      className="info-btn"
                      style={{ marginTop: 4 }}
                      onClick={() => setHistoryOrder(o)}
                    >
                      → Ver detalle e historial
                    </button>
                  </td>
                  <td>
                    {client?.full_name || '—'}
                    <br />
                    <span style={{ fontSize: 11, color: 'var(--ink-faint)' }}>
                      {client?.phone_number ? `${country?.code} ${client.phone_number}` : 'sin teléfono'}
                    </span>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {new Date(o.created_at).toLocaleDateString('es-CO', { dateStyle: 'medium' })}
                  </td>
                  <td>{formatPrice(o.total)}</td>
                  <td>
                    <span className={`admin-badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABELS[o.status]}</span>
                  </td>
                  {canSeeWhoChanged && (
                    <td style={{ fontSize: 12 }}>
                      {lastChange ? (
                        <>
                          {lastChange.profiles?.full_name || 'Sistema'}
                          <br />
                          <span style={{ fontSize: 10, color: 'var(--ink-faint)' }}>
                            {new Date(lastChange.changed_at).toLocaleString('es-CO', {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </span>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                  )}
                  <td>
                    <div className="admin-row-actions">
                      {o.status === 'pendiente' && (
                        <>
                          <button
                            className="add-btn"
                            disabled={updatingId === o.id}
                            onClick={() => handleStatusChange(o, 'en_proceso')}
                          >
                            Marcar en proceso
                          </button>
                          <button
                            className="admin-icon-btn danger"
                            title="Denegar"
                            disabled={updatingId === o.id}
                            onClick={() => handleStatusChange(o, 'denegada')}
                          >
                            ✕
                          </button>
                        </>
                      )}
                      {o.status === 'en_proceso' && (
                        <>
                          <button
                            className="add-btn"
                            disabled={updatingId === o.id}
                            onClick={() => handleStatusChange(o, 'aceptada')}
                          >
                            Aceptar
                          </button>
                          <button
                            className="admin-icon-btn danger"
                            title="Denegar (devuelve el stock)"
                            disabled={updatingId === o.id}
                            onClick={() => handleStatusChange(o, 'denegada')}
                          >
                            ✕
                          </button>
                        </>
                      )}
                      {(o.status === 'aceptada' || o.status === 'denegada') && (
                        <span style={{ fontSize: 11, color: 'var(--ink-faint)' }}>Sin más acciones</span>
                      )}
                      {isPrincipal && (
                        <select
                          defaultValue=""
                          disabled={updatingId === o.id}
                          onChange={(e) => {
                            if (e.target.value) handleStatusChange(o, e.target.value);
                            e.target.value = '';
                          }}
                          title="Corregir estado manualmente (Admin Principal)"
                          style={{
                            marginLeft: 6,
                            padding: '4px 6px',
                            fontSize: 10,
                            border: '1px dashed var(--ink-faint)',
                            background: 'transparent',
                          }}
                        >
                          <option value="">Corregir…</option>
                          {Object.keys(STATUS_LABELS)
                            .filter((s) => s !== o.status)
                            .map((s) => (
                              <option key={s} value={s}>
                                → {STATUS_LABELS[s]}
                              </option>
                            ))}
                        </select>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      {historyOrder && (
        <OrderDetailModal
          order={historyOrder}
          onClose={() => setHistoryOrder(null)}
          canSeeWhoChanged={canSeeWhoChanged}
        />
      )}
    </div>
  );
}

function OrderDetailModal({ order, onClose, canSeeWhoChanged }) {
  const [history, setHistory] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getOrderHistory(order.id)
      .then(setHistory)
      .catch((err) => setError(err.message || 'No se pudo cargar el historial.'));
  }, [order.id]);

  return (
    <div className="admin-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="admin-modal">
        <div className="modal-top">
          <h3>Pedido #{order.order_number}</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-specs">
          {(order.order_items || []).map((item) => (
            <div className="spec-row" key={item.id} style={{ alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {item.product_image ? (
                  <img className="admin-thumb" src={item.product_image} alt="" />
                ) : (
                  <div className="admin-thumb" />
                )}
                {item.product_name} × {item.quantity}
              </span>
              <span>{formatPrice(item.subtotal)}</span>
            </div>
          ))}
          <div className="spec-row" style={{ fontWeight: 700 }}>
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <h4 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, margin: '20px 0 10px' }}>
          Historial de cambios
        </h4>
        {error && <div className="admin-error">{error}</div>}
        {!history && !error && <div className="admin-loading">Cargando historial…</div>}
        {history && history.length === 0 && (
          <div style={{ fontSize: 12, color: 'var(--ink-faint)' }}>Sin cambios registrados aún.</div>
        )}
        {history && history.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {history.map((h) => (
              <div key={h.id} className="spec-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                <span>
                  {h.previous_status ? `${STATUS_LABELS[h.previous_status]} → ` : 'Creado como '}
                  <strong>{STATUS_LABELS[h.new_status]}</strong>
                  {h.is_correction && (
                    <span
                      style={{
                        marginLeft: 8,
                        fontSize: 9,
                        fontWeight: 700,
                        color: '#7A5A00',
                        background: '#FFF7E0',
                        padding: '2px 6px',
                        borderRadius: 2,
                      }}
                    >
                      CORRECCIÓN
                    </span>
                  )}
                </span>
                <span style={{ fontSize: 10, color: 'var(--ink-faint)' }}>
                  {canSeeWhoChanged && <>{h.profiles?.full_name || 'Sistema'} · </>}
                  {new Date(h.changed_at).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

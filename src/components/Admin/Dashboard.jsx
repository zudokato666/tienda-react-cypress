import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useProducts } from '../../hooks/useProducts';
import { createProduct, updateProduct, deleteProduct, toggleVisibility } from '../../services/productsApi';
import { catLabel } from '../../data/categories';
import { formatPrice } from '../../utils/formatPrice';
import ProductForm from './ProductForm';
import ConfirmDialog from '../shared/ConfirmDialog';
import Pagination from '../shared/Pagination';
import AdminNav from './AdminNav';
import SearchInput from '../shared/SearchInput';
import ExportButtons from '../shared/ExportButtons';
import { tienda } from '../../data/tienda';

const PAGE_SIZE = 8;

export default function Dashboard() {
  const { role, profile } = useAuth();
  const { products, loading, error, reload } = useProducts(true);

  const isAdminLevel = role === 'admin_principal' || role === 'admin';
  const canCreate = isAdminLevel || Boolean(profile?.can_create_product);
  const canEdit = isAdminLevel || Boolean(profile?.can_edit_product);
  const canToggleVisibility = isAdminLevel || Boolean(profile?.can_toggle_visibility);
  const canManageStock = isAdminLevel || Boolean(profile?.can_manage_stock);
  const canDelete = isAdminLevel;
  const hasAnyPermission = canCreate || canEdit || canToggleVisibility || canManageStock;

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const searched = search.trim()
    ? products.filter((p) => {
        const q = search.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          catLabel(p.category).toLowerCase().includes(q)
        );
      })
    : products;

  const totalPages = Math.max(1, Math.ceil(searched.length / PAGE_SIZE));
  const pageProducts = searched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(product) {
    setEditing(product);
    setFormOpen(true);
  }

  async function handleSave(data) {
    setSaving(true);
    setActionError(null);
    try {
      if (editing) {
        await updateProduct(editing.id, data);
      } else {
        await createProduct(data);
      }
      setFormOpen(false);
      setEditing(null);
      await reload();
    } catch (err) {
      setActionError(err.message || 'No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  }

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      setActionError(err.message || 'No se pudo eliminar el producto.');
    } finally {
      setDeleting(false);
    }
  }

  async function handleToggle(product) {
    try {
      await toggleVisibility(product.id, !product.visible);
      await reload();
    } catch (err) {
      setActionError(err.message || 'No se pudo cambiar la visibilidad.');
    }
  }

  async function handleStockChange(product, rawValue) {
    const nextStock = Math.max(0, Number(rawValue) || 0);
    if (nextStock === product.stock) return;
    try {
      await updateProduct(product.id, { stock: nextStock });
      await reload();
    } catch (err) {
      setActionError(err.message || 'No se pudo actualizar el stock.');
    }
  }

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Productos — {tienda.nombre}</h1>
        <AdminNav />
      </div>

      {actionError && <div className="admin-error">{actionError}</div>}

      {role === 'empleado' && !hasAnyPermission && (
        <div className="admin-error" style={{ background: '#FFF7E0', borderColor: '#E8D49A', color: '#7A5A00' }}>
          Todavía no tienes ningún permiso asignado sobre productos. Pide a un Administrador que
          te los otorgue desde "Usuarios".
        </div>
      )}

      <SearchInput
        value={search}
        onChange={handleSearchChange}
        placeholder="Buscar por nombre, SKU o categoría…"
      />

      <div style={{ marginBottom: 16 }}>
        <ExportButtons
          filename={`${tienda.slug}-productos`}
          title={`Listado de productos — ${tienda.nombre}`}
          getData={() => {
            const totalStock = searched.reduce((acc, p) => acc + (p.stock ?? 0), 0);
            const totalValue = searched.reduce((acc, p) => acc + p.price * (p.stock ?? 0), 0);
            const visibleCount = searched.filter((p) => p.visible).length;
            return {
              subtitle: search.trim() ? `Filtrado por: "${search.trim()}"` : 'Todos los productos',
              summaryCards: [
                { label: 'Productos', value: searched.length },
                { label: 'Unidades en stock', value: totalStock },
                { label: 'Valor total del inventario', value: formatPrice(totalValue) },
                { label: 'Visibles en catálogo', value: `${visibleCount}/${searched.length}` },
              ],
              headers: ['SKU', 'Nombre', 'Categoría', 'Precio', 'Stock', 'Valor inventario', 'Visible'],
              rows: searched.map((p) => [
                p.sku,
                p.name,
                catLabel(p.category),
                formatPrice(p.price),
                p.stock ?? 0,
                formatPrice(p.price * (p.stock ?? 0)),
                p.visible ? 'Sí' : 'No',
              ]),
              totalsRow: [
                '',
                '',
                '',
                'TOTAL',
                totalStock,
                formatPrice(totalValue),
                `${visibleCount}/${searched.length}`,
              ],
            };
          }}
        />
      </div>

      {canCreate && (
        <button className="admin-new-btn" onClick={openNew}>
          + Nuevo producto
        </button>
      )}

      {loading && <div className="admin-loading">Cargando productos…</div>}
      {error && (
        <div className="admin-loading">
          No se pudieron cargar los productos: {error}
          <br />
          Verifica que iniciaste sesión y que las políticas RLS de administrador estén activas.
        </div>
      )}

      {!loading && !error && searched.length === 0 && (
        <div className="admin-empty">
          {search.trim() ? 'No hay productos que coincidan con tu búsqueda.' : 'Aún no has agregado productos. Crea el primero arriba.'}
        </div>
      )}

      {!loading && !error && searched.length > 0 && (
        <>
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pageProducts.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.images && p.images[0] ? (
                    <img className="admin-thumb" src={p.images[0]} alt="" />
                  ) : (
                    <div className="admin-thumb" />
                  )}
                </td>
                <td>
                  <strong>{p.name}</strong>
                  <br />
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'var(--ink-faint)' }}>
                    {p.sku}
                  </span>
                </td>
                <td>{catLabel(p.category)}</td>
                <td>{formatPrice(p.price)}</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    defaultValue={p.stock ?? 0}
                    className="admin-stock-input"
                    disabled={!canManageStock}
                    title={!canManageStock ? 'No tienes permiso para gestionar el stock' : ''}
                    onBlur={(e) => handleStockChange(p, e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  />
                </td>
                <td>
                  <span className={`admin-badge ${p.visible ? 'visible' : 'hidden'}`}>
                    {p.visible ? 'Visible' : 'Oculto'}
                  </span>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <button
                      className="admin-icon-btn"
                      title={canEdit ? 'Editar' : 'No tienes permiso para editar'}
                      disabled={!canEdit}
                      onClick={() => openEdit(p)}
                    >
                      ✎
                    </button>
                    <button
                      className="admin-icon-btn"
                      title={
                        !canToggleVisibility
                          ? 'No tienes permiso para mostrar/ocultar'
                          : p.visible
                          ? 'Ocultar del catálogo'
                          : 'Mostrar en catálogo'
                      }
                      disabled={!canToggleVisibility}
                      onClick={() => handleToggle(p)}
                    >
                      {p.visible ? '🙈' : '👁'}
                    </button>
                    <button
                      className="admin-icon-btn danger"
                      title={canDelete ? 'Eliminar' : 'Solo administradores pueden eliminar'}
                      disabled={!canDelete}
                      onClick={() => setDeleteTarget(p)}
                    >
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}

      {formOpen && (
        <ProductForm
          initialProduct={editing}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSave={handleSave}
          saving={saving}
          canToggleVisibility={canToggleVisibility}
          canManageStock={canManageStock}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="¿Eliminar este producto?"
          message={`"${deleteTarget.name}" se eliminará por completo. Esta acción no se puede deshacer.`}
          confirmLabel={deleting ? 'Eliminando…' : 'Sí, eliminar'}
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

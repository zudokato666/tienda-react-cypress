import { useState } from 'react';
import { categories } from '../../data/categories';
import { validateProduct, sanitizeProductInput } from '../../utils/validators';
import { useImageUpload } from '../../hooks/useImageUpload';

const emptyProduct = {
  sku: '',
  name: '',
  category: categories[0].id,
  description: '',
  price: '',
  stock: '',
  specs: [],
  images: [],
  visible: true,
};

export default function ProductForm({ initialProduct, onCancel, onSave, saving, canToggleVisibility = true, canManageStock = true }) {
  const [product, setProduct] = useState(
    initialProduct || { ...emptyProduct, visible: canToggleVisibility ? true : false }
  );
  const [errors, setErrors] = useState({});
  const [specDraft, setSpecDraft] = useState({ key: '', value: '' });
  const { upload, uploading, error: uploadError } = useImageUpload();

  function update(field, value) {
    setProduct((p) => ({ ...p, [field]: value }));
  }

  function addSpec() {
    if (!specDraft.key.trim() || !specDraft.value.trim()) return;
    setProduct((p) => ({ ...p, specs: [...(p.specs || []), [specDraft.key, specDraft.value]] }));
    setSpecDraft({ key: '', value: '' });
  }

  function removeSpec(idx) {
    setProduct((p) => ({ ...p, specs: p.specs.filter((_, i) => i !== idx) }));
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await upload(file);
      setProduct((p) => ({ ...p, images: [...(p.images || []), url] }));
    } catch {
      // el error ya queda expuesto vía uploadError
    } finally {
      e.target.value = '';
    }
  }

  function removeImage(idx) {
    setProduct((p) => ({ ...p, images: p.images.filter((_, i) => i !== idx) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const clean = sanitizeProductInput(product);
    const { valid, errors: errs } = validateProduct(clean);
    setErrors(errs);
    if (!valid) return;
    onSave({ ...clean, price: Number(clean.price), stock: Number(clean.stock) || 0 });
  }

  return (
    <div className="admin-modal-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="admin-modal">
        <h3>{initialProduct ? 'Editar producto' : 'Nuevo producto'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Nombre</label>
              <input value={product.name} onChange={(e) => update('name', e.target.value)} />
              {errors.name && <div className="admin-field-error">{errors.name}</div>}
            </div>
            <div className="admin-field">
              <label>SKU</label>
              <input value={product.sku} onChange={(e) => update('sku', e.target.value)} />
              {errors.sku && <div className="admin-field-error">{errors.sku}</div>}
            </div>
            <div className="admin-field">
              <label>Categoría</label>
              <select value={product.category} onChange={(e) => update('category', e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-field">
              <label>Precio (COP)</label>
              <input
                type="number"
                min="0"
                value={product.price}
                onChange={(e) => update('price', e.target.value)}
              />
              {errors.price && <div className="admin-field-error">{errors.price}</div>}
            </div>
            <div className="admin-field">
              <label>Stock disponible</label>
              <input
                type="number"
                min="0"
                value={product.stock}
                onChange={(e) => update('stock', e.target.value)}
                disabled={!canManageStock}
              />
              {errors.stock && <div className="admin-field-error">{errors.stock}</div>}
              {!canManageStock && (
                <div style={{ fontSize: 11, color: 'var(--ink-faint)', marginTop: 4 }}>
                  No tienes permiso para gestionar stock — queda en 0 hasta que un
                  administrador lo asigne.
                </div>
              )}
            </div>
            <div className="admin-field full">
              <label>Descripción</label>
              <textarea
                value={product.description}
                onChange={(e) => update('description', e.target.value)}
              />
              {errors.description && <div className="admin-field-error">{errors.description}</div>}
            </div>

            <div className="admin-field full">
              <label>Especificaciones</label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input
                  placeholder="Nombre (ej. Batería)"
                  value={specDraft.key}
                  onChange={(e) => setSpecDraft((s) => ({ ...s, key: e.target.value }))}
                />
                <input
                  placeholder="Valor (ej. 32h)"
                  value={specDraft.value}
                  onChange={(e) => setSpecDraft((s) => ({ ...s, value: e.target.value }))}
                />
                <button type="button" className="admin-cancel-btn" onClick={addSpec}>
                  + Agregar
                </button>
              </div>
              {(product.specs || []).map(([k, v], idx) => (
                <div className="spec-row" key={`${k}-${idx}`}>
                  <span>{k}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {v}
                    <button
                      type="button"
                      className="admin-image-remove"
                      style={{ position: 'static' }}
                      onClick={() => removeSpec(idx)}
                    >
                      ✕
                    </button>
                  </span>
                </div>
              ))}
            </div>

            <div className="admin-field full">
              <label>Imágenes</label>
              <div className="admin-image-row">
                {(product.images || []).map((url, idx) => (
                  <div className="admin-image-preview" key={url + idx}>
                    <img src={url} alt="" />
                    <button
                      type="button"
                      className="admin-image-remove"
                      onClick={() => removeImage(idx)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <label className="admin-upload-btn">
                  {uploading ? '…' : '+'}
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                    disabled={uploading}
                  />
                </label>
              </div>
              {uploadError && <div className="admin-field-error">{uploadError}</div>}
              <div style={{ fontSize: 11, color: 'var(--ink-faint)', marginTop: 6 }}>
                JPG, PNG o WEBP, máximo 5MB, mínimo 400×400px. Se recorta y ajusta
                automáticamente a un cuadrado de 1000×1000px.
              </div>
            </div>

            <div className="admin-field">
              <label>
                <input
                  type="checkbox"
                  checked={product.visible}
                  onChange={(e) => update('visible', e.target.checked)}
                  disabled={!canToggleVisibility}
                  style={{ width: 'auto', marginRight: 8 }}
                />
                Visible en el catálogo público
              </label>
            </div>
          </div>

          <div className="admin-modal-actions">
            <button type="button" className="admin-cancel-btn" onClick={onCancel}>
              Cancelar
            </button>
            <button type="submit" className="admin-save-btn" disabled={saving || uploading}>
              {saving ? 'Guardando…' : 'Guardar producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

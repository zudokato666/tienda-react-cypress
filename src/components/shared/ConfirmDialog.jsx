export default function ConfirmDialog({ title, message, confirmLabel = 'Confirmar', danger, onConfirm, onCancel }) {
  return (
    <div className="admin-modal-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="admin-modal" style={{ maxWidth: 380 }}>
        <h3 style={{ marginBottom: 10 }}>{title}</h3>
        <p style={{ fontSize: 13, color: 'var(--ink-soft)', lineHeight: 1.6, marginBottom: 22 }}>{message}</p>
        <div className="admin-modal-actions">
          <button className="admin-cancel-btn" onClick={onCancel}>
            Cancelar
          </button>
          <button
            className="admin-save-btn"
            style={danger ? { background: '#C24545' } : undefined}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

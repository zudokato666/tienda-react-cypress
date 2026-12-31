export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center', marginTop: 20 }}>
      <button
        className="filter-btn"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        style={{ opacity: page === 1 ? 0.4 : 1 }}
      >
        ← Anterior
      </button>
      {pages.map((p) => (
        <button
          key={p}
          className={`filter-btn ${p === page ? 'active' : ''}`}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button
        className="filter-btn"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        style={{ opacity: page === totalPages ? 0.4 : 1 }}
      >
        Siguiente →
      </button>
    </div>
  );
}

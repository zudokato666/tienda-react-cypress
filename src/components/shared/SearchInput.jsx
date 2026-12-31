export default function SearchInput({ value, onChange, placeholder }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || 'Buscar…'}
      style={{
        width: '100%',
        maxWidth: 320,
        padding: '10px 12px',
        border: '1px solid var(--line)',
        background: 'var(--surface)',
        fontFamily: "'Inter', sans-serif",
        fontSize: 13,
        marginBottom: 16,
      }}
    />
  );
}

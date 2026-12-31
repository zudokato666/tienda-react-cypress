import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="hero" style={{ textAlign: 'center', paddingTop: 100, paddingBottom: 100 }}>
      <div className="hero-eyebrow" style={{ justifyContent: 'center' }}>
        Error 404
      </div>
      <h1 style={{ marginBottom: 20 }}>
        Esta página
        <br />
        <em>no existe.</em>
      </h1>
      <p style={{ maxWidth: 420, margin: '0 auto 28px' }}>
        Puede que el enlace esté roto, o que la página se haya movido. Volvamos a un lugar
        conocido.
      </p>
      <div className="hero-cta" style={{ justifyContent: 'center' }}>
        <Link to="/" className="btn-primary">
          Ir al inicio →
        </Link>
        <Link to="/catalogo" className="btn-secondary">
          Ver catálogo
        </Link>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { sendGeneralContactToWhatsapp } from '../../utils/whatsapp';
import { categories } from '../../data/categories';
import { tienda } from '../../data/tienda';

const { portada } = tienda;

export default function Hero({ total }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  function buscar(e) {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/catalogo?q=${encodeURIComponent(term)}` : '/catalogo');
  }

  return (
    <>
      <header className="pc-hero">
        <div className="pc-hero-inner">
          <div>
            <span className="pc-eyebrow">{tienda.tipoNegocio}</span>
            <h1>
              {portada.titulo.slice(0, -1).map((linea, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {linea}
                </span>
              ))}
              <span className="pc-outline">{portada.titulo.at(-1)}</span>
            </h1>
            <p className="pc-hero-lead">{portada.texto}</p>
            <div className="pc-hero-cta">
              <Link to="/catalogo" className="pc-btn pc-btn-primary">
                Ver el catálogo
              </Link>
              <button
                className="pc-btn pc-btn-ghost"
                onClick={() => sendGeneralContactToWhatsapp(profile)}
              >
                Preguntar por WhatsApp
              </button>
            </div>
          </div>

          <div className="pc-desk">
            <div className="pc-desk-head">
              <span>{portada.buscadorEtiqueta}</span>
              <span>{total > 0 ? `${total} referencias` : 'Catálogo'}</span>
            </div>
            <div className="pc-desk-body">
              <label htmlFor="pc-q">¿Qué necesitas?</label>
              <form className="pc-desk-search" onSubmit={buscar}>
                <input
                  id="pc-q"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={portada.buscadorPlaceholder}
                />
                <button type="submit">Buscar</button>
              </form>

              <div className="pc-desk-quick">
                <span>Ir directo a</span>
                <div className="pc-desk-tags">
                  {portada.atajos.map((id) => {
                    const cat = categories.find((c) => c.id === id);
                    if (!cat) return null;
                    return (
                      <Link key={id} to={`/catalogo?categoria=${id}`} className="pc-tag">
                        {cat.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="pc-hazard" />

      <div className="pc-facts">
        <div className="pc-wrap">
          {tienda.datos.map((d) => (
            <div className="pc-fact" key={d.titulo}>
              <dt>{d.titulo}</dt>
              <dd>{d.texto}</dd>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

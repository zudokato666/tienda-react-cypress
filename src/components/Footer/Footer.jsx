import { Link } from 'react-router-dom';
import { tienda } from '../../data/tienda';

export default function Footer() {
  return (
    <>
      <div className="pc-hazard" />
      <footer className="pc-footer">
        <div className="pc-wrap pc-footer-top">
          <div>
            <img src={tienda.logo} alt={tienda.nombre} />
            <p>{tienda.seo.descripcion}</p>
          </div>

          <div>
            <h4>Dónde estamos</h4>
            <p>
              {tienda.direccion}
              <br />
              {tienda.ciudad}
            </p>
            {tienda.telefonoVisible && <p>Tel. {tienda.telefonoVisible}</p>}
            <p>
              <a href="/#ubicacion">Ver mapa y cómo llegar</a>
            </p>
          </div>

          <div>
            <h4>Horario</h4>
            <ul>
              {tienda.horarios.map((h) => (
                <li key={h.dias}>
                  {h.dias}
                  <br />
                  {h.horas}
                </li>
              ))}
            </ul>
            {tienda.instagram && (
              <p style={{ marginTop: 14 }}>
                <a href={tienda.instagram} target="_blank" rel="noopener noreferrer">
                  Instagram {tienda.instagramHandle}
                </a>
              </p>
            )}
          </div>
        </div>

        <div className="pc-wrap pc-footer-bottom">
          <span>
            © {new Date().getFullYear()} {tienda.nombre}
          </span>
          <Link to="/politica-tratamiento-datos">Tratamiento de datos personales</Link>
        </div>
      </footer>
    </>
  );
}

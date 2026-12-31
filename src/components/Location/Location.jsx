import { tienda } from '../../data/tienda';

/**
 * Ubicación de la tienda: mapa embebido + los datos que alguien
 * necesita para llegar (dirección, horario, cómo llegar).
 */
export default function Location() {
  return (
    <section className="pc-section pc-map-section" id="ubicacion">
      <div className="pc-wrap">
        <div className="pc-section-head">
          <div>
            <span className="pc-eyebrow-dark">Ubicación</span>
            <h2>Dónde nos encuentras</h2>
          </div>
          <span className="pc-section-note">{tienda.ciudad}</span>
        </div>

        <div className="pc-map">
          <div className="pc-map-frame">
            <iframe
              src={tienda.mapaEmbed}
              title={`Ubicación de ${tienda.nombre} en el mapa`}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

          <aside className="pc-map-info">
            <div className="pc-map-info-head">La tienda</div>

            <div className="pc-map-block">
              <h4>Dirección</h4>
              <p>
                {tienda.direccion}
                <br />
                {tienda.ciudad}
              </p>
            </div>

            <div className="pc-map-block">
              <h4>Horario</h4>
              <dl className="pc-map-hours">
                {tienda.horarios.map((h) => (
                  <div key={h.dias}>
                    <dt>{h.dias}</dt>
                    <dd>{h.horas}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {tienda.telefonoVisible && (
              <div className="pc-map-block">
                <h4>Teléfono</h4>
                <p>{tienda.telefonoVisible}</p>
              </div>
            )}

            <div className="pc-map-actions">
              <a
                className="pc-btn pc-btn-primary"
                href={tienda.comoLlegar}
                target="_blank"
                rel="noopener noreferrer"
              >
                Cómo llegar
              </a>
              <a
                className="pc-btn pc-btn-outline"
                href={tienda.mapaLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver en Google Maps
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

import { useAuth } from '../../context/AuthContext';
import { sendGeneralContactToWhatsapp } from '../../utils/whatsapp';
import { categories } from '../../data/categories';
import ProductIcon from '../shared/icons/ProductIcons';
import { tienda } from '../../data/tienda';

const { pasos: PASOS, nosotros, franjaFinal } = tienda;

export default function About() {
  const { profile } = useAuth();

  // Escribir por WhatsApp no exige cuenta: es una pregunta, no un pedido.
  const contactar = () => sendGeneralContactToWhatsapp(profile);

  return (
    <>
      <section className="pc-how">
        <div className="pc-wrap">
          <div className="pc-steps">
            {PASOS.map((p, i) => (
              <div className="pc-step" key={p.titulo}>
                <div className="pc-step-num">Paso {i + 1}</div>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pc-section">
        <div className="pc-wrap">
          <div className="pc-about">
            <div>
              <span className="pc-eyebrow-dark">{nosotros.etiqueta}</span>
              <p className="pc-about-lead">{nosotros.frase}</p>
              {nosotros.parrafos.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="pc-lines">
              <div className="pc-lines-head">{nosotros.tituloLista}</div>
              <ul>
                {categories.map((c) => (
                  <li key={c.id}>
                    <ProductIcon name={c.icon} />
                    <span>{c.label}</span>
                  </li>
                ))}
              </ul>
              <button className="pc-btn pc-btn-dark" onClick={contactar}>
                Preguntar por algo puntual
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="pc-strip">
        <div className="pc-wrap">
          <div>
            <h2>{franjaFinal.titulo}</h2>
            <p>{franjaFinal.texto}</p>
          </div>
          <button className="pc-btn pc-btn-dark" onClick={contactar}>
            Preguntar ahora
          </button>
        </div>
      </section>
    </>
  );
}

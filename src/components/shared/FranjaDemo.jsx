import { useState } from 'react';
import { tienda } from '../../data/tienda';
import { reiniciarDemo } from '../../services/demo/clienteDemo';

/**
 * Franja superior que deja claro que es una demostración con datos de ejemplo.
 * "Reiniciar" borra lo que el visitante cambió y vuelve a los datos iniciales.
 */
export default function FranjaDemo() {
  const [oculta, setOculta] = useState(false);
  if (!tienda.esDemo || oculta) return null;

  function reiniciar() {
    reiniciarDemo();
    window.location.assign('/');
  }

  return (
    <div className="franja-demo" role="note">
      <p>
        <strong>Demo</strong> de {tienda.agencia.nombre} · datos de ejemplo
      </p>
      <div>
        <a href={tienda.agencia.url} target="_blank" rel="noopener noreferrer">
          Ver portafolio
        </a>
        <button type="button" onClick={reiniciar}>
          Reiniciar demo
        </button>
        <button type="button" onClick={() => setOculta(true)} aria-label="Ocultar aviso de demo">
          Ocultar
        </button>
      </div>
    </div>
  );
}

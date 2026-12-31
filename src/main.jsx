import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import ErrorBoundary from './components/shared/ErrorBoundary';
import './styles/variables.css';
import './styles/site.css';
import { tienda } from './data/tienda';

// Colores del negocio (src/data/tienda.js) sobre las variables del diseño
const { principal, principalOscuro, oscuro, oscuro2, detalle } = tienda.colores;
Object.entries({
  '--accent': principal,
  '--accent-ink': principalOscuro,
  '--pc-orange': principal,
  '--pc-orange-dark': principalOscuro,
  '--pc-graphite': oscuro,
  '--pc-graphite-2': oscuro2,
  '--pc-yellow': detalle,
}).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);

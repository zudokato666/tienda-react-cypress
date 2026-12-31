import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, showDetails: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('Error atrapado por ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#F2F7F3',
            padding: 24,
          }}
        >
          <div
            style={{
              maxWidth: 420,
              textAlign: 'center',
              background: '#FFFFFF',
              border: '1px solid #C7DECC',
              padding: 36,
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 12 }}>⚠️</div>
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 20,
                color: '#14291D',
                margin: '0 0 10px',
              }}
            >
              Algo salió mal
            </h2>
            <p style={{ fontSize: 13, color: '#4E6B57', lineHeight: 1.6, marginBottom: 18 }}>
              Ocurrió un error inesperado en la página. Intenta recargar — si el problema
              sigue, contáctanos.
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{
                background: '#14291D',
                color: '#fff',
                border: 'none',
                padding: '12px 22px',
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
                fontSize: 12,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                marginBottom: 14,
              }}
            >
              Recargar página
            </button>
            <div>
              <button
                onClick={() => this.setState((s) => ({ showDetails: !s.showDetails }))}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#8FA99A',
                  fontSize: 11,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                {this.state.showDetails ? 'Ocultar' : 'Ver'} detalle técnico
              </button>
              {this.state.showDetails && (
                <pre
                  style={{
                    marginTop: 12,
                    textAlign: 'left',
                    fontSize: 10,
                    color: '#7A2E0E',
                    background: '#F2F7F3',
                    padding: 12,
                    overflow: 'auto',
                    maxHeight: 200,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {String(this.state.error?.message || this.state.error)}
                  {'\n\n'}
                  {this.state.error?.stack || ''}
                </pre>
              )}
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

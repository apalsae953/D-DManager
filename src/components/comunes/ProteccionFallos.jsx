import { Component } from 'react';

// Si un componente se rompe, React retira la página entera y solo queda el
// fondo. Aquí se cambia por una pantalla que dice qué hacer.
export class ProteccionFallos extends Component {
  state = { fallo: null };

  static getDerivedStateFromError(fallo) {
    return { fallo };
  }

  componentDidCatch(fallo, detalles) {
    console.error('La página se ha interrumpido:', fallo, detalles?.componentStack);
  }

  render() {
    const { fallo } = this.state;
    if (!fallo) return this.props.children;
    return (
      <main role="alert" className="pantalla-fallo">
        <h1>La página se ha interrumpido</h1>
        <p>Vuelve a cargarla para seguir. Lo último que ya estaba guardado no se pierde.</p>
        <button type="button" onClick={() => window.location.reload()}>Volver a cargar</button>
        <details>
          <summary>Detalle del error</summary>
          <code>{String(fallo?.message || fallo)}</code>
        </details>
      </main>
    );
  }
}

import React from 'react';
import ReactDOM from 'react-dom/client';
// Entrada `/react` y no `/next`: este proyecto es Vite + React, no Next.js.
import { Analytics } from '@vercel/analytics/react';
import App from './App.jsx';
import { ProveedorSistema } from './contexto/ContextoSistema.jsx';
import { ProveedorAjustes } from './contexto/ContextoAjustes.jsx';
import { ProveedorAvisos } from './contexto/ContextoAvisos.jsx';
import { ProveedorDados } from './contexto/ContextoDados.jsx';
import { ProteccionFallos } from './components/comunes/ProteccionFallos.jsx';
import { EntradaSistema } from './components/comunes/EntradaSistema.jsx';
import { Momentos } from './piezas3d/Momentos.jsx';
import './estilos/letras.css';
import './estilos/acentos.css';
import './index.css';
import './estilos/mejoras.css';
import './estilos/piezas.css';
import './estilos/tierramedia.css';
import './estilos/piezas3d.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ProteccionFallos>
      <ProveedorAjustes>
        <ProveedorSistema>
          <ProveedorAvisos>
            <ProveedorDados>
              <App />
            </ProveedorDados>
          </ProveedorAvisos>
          <EntradaSistema />
          <Momentos />
          {/* Analítica de Vercel. Solo cuenta visitas y páginas vistas; no usa
              cookies ni identifica a nadie, y en local no envía nada. El script y
              las balizas salen de /_vercel/insights, que es el mismo origen, así
              que la Content-Security-Policy no necesita ninguna excepción. */}
          <Analytics />
        </ProveedorSistema>
      </ProveedorAjustes>
    </ProteccionFallos>
  </React.StrictMode>
);

import React from 'react';
import ReactDOM from 'react-dom/client';
// Entrada `/react` y no `/next`: este proyecto es Vite + React, no Next.js.
import { Analytics } from '@vercel/analytics/react';
import App from './App.jsx';
import { ProveedorSistema } from './contexto/ContextoSistema.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ProveedorSistema>
      <App />
      {/* Analítica de Vercel. Solo cuenta visitas y páginas vistas; no usa
          cookies ni identifica a nadie, y en local no envía nada. El script y
          las balizas salen de /_vercel/insights, que es el mismo origen, así
          que la Content-Security-Policy no necesita ninguna excepción. */}
      <Analytics />
    </ProveedorSistema>
  </React.StrictMode>
);

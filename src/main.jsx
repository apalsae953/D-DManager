import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ProveedorSistema } from './contexto/ContextoSistema.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ProveedorSistema>
      <App />
    </ProveedorSistema>
  </React.StrictMode>
);

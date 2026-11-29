import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { i18nReady } from './i18n';

const root = ReactDOM.createRoot(document.getElementById('root'));
// Render once the stored language is loaded, so a German user never sees English first
i18nReady.finally(() =>
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  ),
);

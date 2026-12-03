import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './ShopApp.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

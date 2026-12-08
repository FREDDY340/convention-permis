import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

document.documentElement.lang = 'fr';

// Mesure de fréquentation sans cookie (compteur sur l'hébergement Freddy Motion, totaux par jour et par mois seulement).
if (location.hostname.endsWith('conventionpermis.fr')) {
  fetch('https://www.freddymotion.com/api/convention-permis/visite.php', { method: 'POST', mode: 'no-cors', keepalive: true }).catch(() => {});
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

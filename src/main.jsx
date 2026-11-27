import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

if (typeof window !== 'undefined') {
  console.log(
    '%c ILHAM SAPUTRA %c PORTFOLIO %c',
    'background: #111; color: #fff; padding: 5px 10px; font-weight: bold; border-radius: 3px 0 0 3px;',
    'background: #333; color: #fff; padding: 5px 10px; font-weight: bold; border-radius: 0 3px 3px 0;',
    'background: transparent'
  );
  console.log(
    '%cWelcome! %cBuilt with React, Three.js & GSAP — https://ilhammsptr.web.id',
    'font-weight: bold; color: #111; font-size: 13px;',
    'color: #555; font-size: 13px;'
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Desktop from './desktop/Desktop';
import './styles/tokens.css';
import './styles/base.css';

// Only /desktop/ loads this script. Web edition pages are static HTML with no JavaScript.
createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <Desktop />
  </StrictMode>,
);

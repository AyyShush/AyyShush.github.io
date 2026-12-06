import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { OldPortfolio } from './OldPortfolio';
import './oldportfolio.css';

const root = document.getElementById('root');
if (root)
  createRoot(root).render(
    <StrictMode>
      <OldPortfolio />
    </StrictMode>,
  );

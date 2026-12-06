import { hydrateRoot } from 'react-dom/client';
import { RootBoot } from './boot/RootBoot';

// The root page's only script: it hydrates the BIOS section. The portfolio below it stays
// static, server-rendered HTML, and every other Web edition page ships no JavaScript.
const el = document.getElementById('bios');
if (el) hydrateRoot(el, <RootBoot />);

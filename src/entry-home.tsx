import { hydrateRoot } from 'react-dom/client';
import { RootBoot } from './boot/RootBoot';
import { TelemetryPanel } from './components/Telemetry';

// The root page's only script: it hydrates the BIOS section and the live telemetry panel. The
// rest of the portfolio stays static, server-rendered HTML, and every other Web edition page
// ships no JavaScript.
const bios = document.getElementById('bios');
if (bios) hydrateRoot(bios, <RootBoot />);
const telemetry = document.getElementById('telemetry');
if (telemetry) hydrateRoot(telemetry, <TelemetryPanel />);

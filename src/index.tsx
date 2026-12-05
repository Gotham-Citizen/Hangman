import { createRoot } from 'react-dom/client';
import { StrictMode } from 'react';
import App from './App';
import "./utils/i18n";
import "./index.css";

// React mounts the entire application into the 'root' element in index.html
const container = document.getElementById('root');

if (!container) {
    throw new Error("Root element #root was not found in index.html");
}

const root = createRoot(container);

root.render(
    <StrictMode>
        <App />
    </StrictMode>
);

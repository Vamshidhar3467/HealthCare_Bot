import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// ✅ ADD global styles if not already imported (Tailwind or CSS resets)
import './index.css';

// ✅ (Optional) Polyfill for WebRTC / WebSocket if needed in some browsers
// import 'webrtc-adapter';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import '@fontsource/nunito-sans/400.css';
import '@fontsource/nunito-sans/600.css';
import '@fontsource/nunito-sans/700.css';
import '../design/tokens.css';
import './styles/global.css';
import { api } from './api/client';
import { router } from './app/router';
import { lockViewport } from './app/viewport';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in index.html');

lockViewport();

const render = () =>
  createRoot(root).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );

// With the demo server, wait for the shared data first so a phone never shows its own copy.
api.ready.then(render, (error: unknown) => {
  console.warn('[kiddash] demo server unreachable; using this browser’s own data', error);
  render();
});

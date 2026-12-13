import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// ホーム画面に追加したときにオフラインでも開けるよう、本番ビルドだけ Service Worker を登録する。
// （アーティファクト版は表示環境が Service Worker を許可しないので登録しない）
if (import.meta.env.PROD && import.meta.env.VITE_PYODIDE_STDLIB_JSON !== '1' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

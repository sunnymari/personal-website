import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import SproutAppPreview from './data-center-watch/SproutAppPreview.jsx';
import './data-center-watch/sprout-app-preview.css';

const DataCenterWatch = lazy(() => import('./data-center-watch/DataCenterWatch.jsx'));

const el = document.getElementById('root');
if (el) {
  const showAppPreview = new URLSearchParams(window.location.search).get('view') === 'app';
  if (showAppPreview) {
    document.title = 'Sprout iOS App Preview';
    document.body.classList.add('sprout-app-preview-page');
  }
  createRoot(el).render(
    showAppPreview ? <SproutAppPreview /> : (
      <Suspense fallback={<p role="status">Loading Sprout…</p>}>
        <DataCenterWatch />
      </Suspense>
    )
  );
}

import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './data-center-watch/sprout-dashboard.css';

const DataCenterWatch = lazy(() => import('./data-center-watch/DataCenterWatch.jsx'));
const SproutAppPreview = lazy(() => import('./data-center-watch/SproutAppPreview.jsx'));

const el = document.getElementById('root');
if (el) {
  const showAppPreview = new URLSearchParams(window.location.search).get('view') === 'app';
  if (showAppPreview) document.title = 'Sprout for iPhone and iPad';
  createRoot(el).render(
    <Suspense fallback={<p className="sprout-page-loading" role="status">Loading Sprout…</p>}>
      {showAppPreview ? <SproutAppPreview /> : <DataCenterWatch />}
    </Suspense>,
  );
}

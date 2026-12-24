import './study-support.css';

const support = document.createElement('aside');
support.className = 'study-support';
support.setAttribute('aria-label','Support free lessons');
support.innerHTML = `<div><strong>Help me make more free lessons ♡</strong>
  <p>If you learned something here, share it with a friend or donate on Ko-fi.</p></div>
  <a href="https://ko-fi.com/marisummerss" target="_blank" rel="noopener noreferrer">Donate on Ko-fi</a>
  <button type="button">Share this page ↗</button>
  <span role="status"></span>`;
(document.querySelector('[data-study-footer]') || document.body).append(support);
support.querySelector('button').addEventListener('click', async () => {
  const {origin, pathname} = location;
  const url = origin + pathname.replace(/\.html$/, '');
  if (navigator.share) {
    try { await navigator.share({title:document.title, url}); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(url);
    support.querySelector('[role=status]').textContent = 'Link copied!';
  } catch { window.prompt('Copy this link', url); }
});

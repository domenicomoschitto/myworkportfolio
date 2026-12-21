(() => {
  // Local previews and automation checks do not create production activity.
  if (location.protocol !== 'https:' || navigator.webdriver) return;
  window.portfolioActivity = event => {
    fetch('/api/activity', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event }), keepalive: true,
    }).catch(() => {});
  };
  const pageView = () => {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', pageView);
    window.portfolioActivity(location.pathname === '/recruiter-fit.html' ? 'fit_page_view' : 'portfolio_view');
  };
  document.addEventListener('visibilitychange', pageView);
  pageView();
  document.querySelector('#job-description')?.addEventListener('focus', () => window.portfolioActivity('fit_started'), { once: true });
})();

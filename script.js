// Use native details so project depth is accessible with or without JavaScript.
document.querySelectorAll('[data-open]').forEach(link => {
  link.addEventListener('click', () => {
    const detail = document.getElementById(link.dataset.open);
    if (detail) {
      detail.open = true;
      // Move focus with the anchor destination for keyboard and screen-reader users.
      requestAnimationFrame(() => detail.querySelector('summary').focus({ preventScroll: true }));
    }
  });
});

const copyButton = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');
copyButton.addEventListener('click', async () => {
  const email = document.querySelector('.email-link').getAttribute('href').replace('mailto:', '');
  try {
    await navigator.clipboard.writeText(email);
    copyStatus.textContent = 'Email copied';
  } catch {
    copyStatus.textContent = 'Select the email address to copy it.';
  }
});

// Only animate visible strips; hover, focus, and reduced motion pause the streams.
const toolStreams = document.querySelectorAll('.tool-stream');
const streamObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    entry.target.dataset.inView = String(entry.isIntersecting);
  });
}, { threshold: 0.1 });
toolStreams.forEach(stream => {
  streamObserver.observe(stream);

});
document.addEventListener('visibilitychange', () => {
  document.documentElement.dataset.pageHidden = String(document.hidden);
});

// Run the capability sequence once, on its first entrance into view.
const capabilityWorkflow = document.querySelector('.capabilities');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (capabilityWorkflow && !reducedMotion.matches) {
  capabilityWorkflow.classList.add('workflow-pending');
  const workflowObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      capabilityWorkflow.classList.add('workflow-play');
      workflowObserver.disconnect();
    }
  }, { threshold: 0.2 });
  workflowObserver.observe(capabilityWorkflow);
  reducedMotion.addEventListener('change', event => {
    if (event.matches) {
      workflowObserver.disconnect();
      capabilityWorkflow.classList.remove('workflow-pending', 'workflow-play');
    }
  });
}

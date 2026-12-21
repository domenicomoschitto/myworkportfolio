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

// Keep image links usable without JavaScript while enhancing them with a native modal.
const imageViewer = document.querySelector('.image-viewer');
if (imageViewer && typeof imageViewer.showModal === 'function') {
  const viewerImage = imageViewer.querySelector('img');
  const viewerTitle = imageViewer.querySelector('#image-viewer-title');
  document.querySelectorAll('.product-screenshot > a, .additional-project-image > a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = link.querySelector('img');
      viewerImage.src = link.href;
      viewerImage.alt = image.alt;
      viewerTitle.textContent = link.closest('article').querySelector('h3').innerText.replace(/\s+/g, ' ').trim();
      imageViewer.showModal();
    });
  });
  imageViewer.querySelector('.image-viewer-close').addEventListener('click', () => imageViewer.close());
  imageViewer.addEventListener('click', event => { if (event.target === imageViewer) imageViewer.close(); });
}

const remarkDemo = document.querySelector('.remark-demo-grid');

if (remarkDemo) {
  const steps = [...document.querySelectorAll('.remark-flow li')];
  const checkButton = remarkDemo.querySelector('[data-remark-check]');
  const checkStatus = remarkDemo.querySelector('[data-remark-check-status]');
  const composeButton = remarkDemo.querySelector('[data-remark-compose]');
  const draft = remarkDemo.querySelector('[data-remark-draft]');
  const decision = remarkDemo.querySelector('#remark-decision');
  const recordButton = remarkDemo.querySelector('[type="submit"]');
  const decisionStatus = remarkDemo.querySelector('[data-remark-decision-status]');
  const requiredChecks = [
    'Activity history reviewed',
    'Previous notes reviewed',
    'Applicable procedure reviewed',
  ];

  function showStep(current) {
    steps.forEach((step, index) => {
      if (index === current) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
      step.toggleAttribute('data-complete', index < current);
    });
  }

  function resetResult() {
    composeButton.disabled = true;
    draft.textContent = 'The draft appears after the review check passes.';
    decision.value = '';
    decision.disabled = true;
    recordButton.disabled = true;
    decisionStatus.textContent = '';
  }

  remarkDemo.querySelectorAll('fieldset').forEach(fieldset => { fieldset.disabled = false; });
  checkButton.disabled = false;

  remarkDemo.addEventListener('change', event => {
    if (event.target === decision) {
      recordButton.disabled = !decision.value;
      decisionStatus.textContent = '';
      showStep(3);
      return;
    }
    resetResult();
    checkStatus.textContent = 'Findings updated. Run the checker to continue.';
    showStep(0);
  });

  checkButton.addEventListener('click', () => {
    resetResult();
    const findings = [...new FormData(remarkDemo).values()];
    const missing = requiredChecks.filter(check => !findings.includes(check));
    if (missing.length) {
      checkStatus.textContent = 'Review incomplete. Check: ' + missing.join(', ') + '.';
      showStep(1);
      return;
    }
    checkStatus.textContent = 'Review check passed. You can compose a sample remark.';
    composeButton.disabled = false;
    showStep(2);
  });

  composeButton.addEventListener('click', () => {
    const findings = [...new FormData(remarkDemo).values()];
    draft.textContent = 'Account review completed using the applicable procedure. Recorded findings: ' + findings.join('; ') + '.';
    decision.disabled = false;
    showStep(3);
  });

  remarkDemo.addEventListener('submit', event => {
    event.preventDefault();
    if (decision.disabled || !decision.value) return;
    decisionStatus.textContent = 'Sample decision recorded: ' + decision.value + '.';
    recordButton.disabled = true;
    showStep(steps.length);
  });
}

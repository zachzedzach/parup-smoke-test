(() => {
  const sequence = 'slides';
  const deckUrl = 'http://localhost:4173/';
  const maxGap = 1200;
  let matched = 0;
  let lastKeyAt = 0;

  function reset() {
    matched = 0;
    lastKeyAt = 0;
  }

  function isEditable(target) {
    return target instanceof Element && Boolean(target.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]',
    ));
  }

  document.addEventListener('keydown', event => {
    if (event.isComposing || event.repeat || event.altKey || event.ctrlKey || event.metaKey || isEditable(event.target)) {
      reset();
      return;
    }

    const key = event.key.toLowerCase();
    if (key.length !== 1) {
      reset();
      return;
    }

    const now = performance.now();
    const followsSequence = matched > 0 && now - lastKeyAt <= maxGap;
    matched = followsSequence && key === sequence[matched] ? matched + 1 : key === sequence[0] ? 1 : 0;
    lastKeyAt = now;

    if (matched === sequence.length) {
      reset();
      event.preventDefault();
      window.open(deckUrl, '_blank', 'noopener');
    }
  }, true);

  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });
})();

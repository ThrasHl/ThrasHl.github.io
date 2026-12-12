(() => {
  const theatre = document.querySelector('.theatre');
  const field = document.querySelector('.star-field');
  const staticCurtains = window.matchMedia('(max-width: 700px), (hover: none), (pointer: coarse)');
  const svgNS = 'http://www.w3.org/2000/svg';
  // A fixed seed keeps the decorative sky stable between visits.
  let seed = 1367;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 230; i += 1) {
    const star = document.createElementNS(svgNS, 'circle');
    star.setAttribute('cx', String(random() * 1440));
    star.setAttribute('cy', String(random() * 840));
    star.setAttribute('r', String(.45 + random() * 1.05));
    const brightness = .5 + random() * .5;
    star.setAttribute('opacity', String(brightness));
    star.classList.add('twinkle');
    star.style.setProperty('--twinkle-low', String(brightness * .55));
    star.style.setProperty('--twinkle-high', String(brightness));
    star.style.setProperty('--twinkle-duration', (4 + random() * 5) + 's');
    star.style.animationDelay = '-' + (random() * 9) + 's';
    field.append(star);
  }
  // Equal proportional margins: sqrt(.8) * sqrt(.8) = 80% of viewport area.
  // Each edge takes about 5.28% of its axis; the complete outer frame is 20%.
  const edgeFraction = (1 - Math.sqrt(.8)) / 2;
  let lastPointer = null;
  let keyboardNavigation = false;

  function updateCurtains() {
    if (document.documentElement.matches('.page-entering, .page-opening, .page-leaving')) return;
    if (staticCurtains.matches || keyboardNavigation) {
      theatre.classList.remove('curtains-closed');
      return;
    }
    const inCenter = lastPointer &&
      lastPointer.x >= innerWidth * edgeFraction &&
      lastPointer.x <= innerWidth * (1 - edgeFraction) &&
      lastPointer.y >= innerHeight * edgeFraction &&
      lastPointer.y <= innerHeight * (1 - edgeFraction);
    theatre.classList.toggle('curtains-closed', !inCenter);
  }

  function trackPointer(event) {
    if (event.pointerType !== 'mouse') return;
    keyboardNavigation = false;
    lastPointer = { x: event.clientX, y: event.clientY };
    updateCurtains();
  }
  // Track the viewport, not curtain elements, so moving panels cannot retrigger it.
  document.addEventListener('pointermove', trackPointer, { passive: true });
  document.addEventListener('pointerover', trackPointer, { passive: true });
  document.addEventListener('pointerout', event => {
    if (event.pointerType === 'mouse' && event.relatedTarget === null) {
      lastPointer = null;
      updateCurtains();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      keyboardNavigation = true;
      updateCurtains();
    }
  });
  theatre.addEventListener('focusin', event => {
    if (document.documentElement.classList.contains('page-leaving')) return;
    if (event.target.matches('.wooden-sign')) {
      theatre.classList.remove('curtains-closed');
    }
  });
  staticCurtains.addEventListener('change', updateCurtains);
  window.addEventListener('resize', updateCurtains, { passive: true });
  document.addEventListener('curtain:ready', () => {
    theatre.classList.remove('curtains-closed');
    if (lastPointer) updateCurtains();
  });
  updateCurtains();
  // Establish the initial state without playing a reverse entrance animation.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => theatre.classList.add('curtain-interactive'));
  });
})();

(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.getElementById('about-stars');
  const context = canvas.getContext('2d');
  if (!context) return;
  let width = 0;
  let height = 0;
  let stars = [];
  let elapsed = 0;
  let lastFrame = 0;
  let frameId = 0;

  function sizeSky() {
    width = innerWidth;
    height = innerHeight;
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    let seed = 24119;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const radius = Math.hypot(width, height);
    const count = Math.min(7000, Math.ceil(Math.PI * radius * radius / 1900));
    stars = Array.from({ length: count }, () => {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * radius;
      const bright = random() > .96;
      return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        radius: bright ? .95 + random() * .65 : .22 + random() * .65,
        light: bright ? .78 + random() * .2 : .25 + random() * .42,
        phase: random() * Math.PI * 2,
        speed: .55 + random() * 1.25,
        color: ['201,217,245', '225,232,245', '242,225,206'][Math.floor(random() * 3)],
        bright
      };
    });
    drawSky();
  }

  function drawSky() {
    context.clearRect(0, 0, width, height);
    // A slow celestial rotation; no constellation lines or artificial star trails.
    const angle = elapsed * .0018;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const centerX = width * .68;
    const centerY = height * .2;
    for (const star of stars) {
      const x = centerX + star.x * cosine - star.y * sine;
      const y = centerY + star.x * sine + star.y * cosine;
      if (x < -8 || x > width + 8 || y < -8 || y > height + 8) continue;
      const shimmer = motion.matches ? 1 : .77 + Math.sin(elapsed * star.speed + star.phase) * .23;
      const alpha = star.light * shimmer;
      if (star.bright) {
        const glow = context.createRadialGradient(x, y, 0, x, y, star.radius * 6);
        glow.addColorStop(0, 'rgba(' + star.color + ',' + alpha * .26 + ')');
        glow.addColorStop(1, 'rgba(' + star.color + ',0)');
        context.fillStyle = glow;
        context.fillRect(x - star.radius * 6, y - star.radius * 6, star.radius * 12, star.radius * 12);
      }
      context.beginPath();
      context.arc(x, y, star.radius, 0, Math.PI * 2);
      context.fillStyle = 'rgba(' + star.color + ',' + alpha + ')';
      context.fill();
    }
  }

  function tick(now) {
    if (document.hidden || motion.matches) { frameId = 0; return; }
    if (!lastFrame || now - lastFrame >= 32) {
      elapsed += lastFrame ? Math.min((now - lastFrame) / 1000, .1) : 0;
      lastFrame = now;
      drawSky();
    }
    frameId = requestAnimationFrame(tick);
  }

  function syncSky() {
    cancelAnimationFrame(frameId);
    lastFrame = 0;
    drawSky();
    if (!document.hidden && !motion.matches) frameId = requestAnimationFrame(tick);
  }
  window.addEventListener('resize', sizeSky, { passive: true });
  document.addEventListener('visibilitychange', syncSky);
  motion.addEventListener('change', syncSky);
  window.addEventListener('pageshow', syncSky);
  window.addEventListener('pagehide', () => cancelAnimationFrame(frameId));
  sizeSky();
  syncSky();
})();

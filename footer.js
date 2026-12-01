(() => {
  const scene = document.querySelector('.footer-illustration');
  const button = document.querySelector('.footer-motion');
  const canvas = scene.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context || !window.drawPortfolioWalker) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const walkers = Array.from({length: 12}, (_, index) => ({
    layer: index % 2,
    variant: index,
    start: (index * 0.37) % 1,
    speed: 22 + (index % 5) * 8,
  }));
  let width = 0;
  let height = 0;
  let elapsed = 0;
  let previousTime = null;
  let frame = 0;
  let visible = false;
  let paused = false;

  function draw() {
    context.clearRect(0, 0, width, height);
    for (const walker of walkers) {
      const size = Math.min(118, height * (walker.layer ? 0.47 : 0.34));
      const distance = width + size * 2;
      const offset = (walker.start * distance + elapsed * walker.speed) % distance;
      window.drawPortfolioWalker(context, {
        x: (walker.layer ? offset : distance - offset) - size,
        y: height * (walker.layer ? 0.96 : 0.82),
        size,
        phase: elapsed * 8 + walker.variant,
        variant: walker.variant,
        layer: walker.layer,
      });
    }
  }

  function animate(time) {
    if (previousTime !== null) elapsed += Math.min((time - previousTime) / 1000, 0.05);
    previousTime = time;
    draw();
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previousTime = null;
    button.hidden = reduceMotion.matches;
    button.textContent = paused ? 'Resume animation' : 'Pause animation';
    if (visible && !paused && !document.hidden && !reduceMotion.matches) {
      frame = requestAnimationFrame(animate);
    }
  }

  new ResizeObserver(() => {
    ({width, height} = scene.getBoundingClientRect());
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }).observe(scene);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(scene);

  button.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  reduceMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();

/*
 * Carousel – corporate block (WAI-ARIA carousel pattern, no autoplay)
 * Content model (one row per slide):
 * | Carousel        |                               |
 * | Image           | Heading, text, CTA (optional) |
 * First slide image is eager (LCP candidate); the rest lazy.
 *
 * Layout view (Experience Workspace): the authored <picture> and text are MOVED,
 * never recreated, so authors can still edit/replace them. The delivery pipeline
 * already serves optimized webp/jpeg sources, so no createOptimizedPicture here.
 * No module-level state: decorate() may run again after structural edits.
 */

export default function decorate(block) {
  const id = `carousel-${Math.random().toString(36).slice(2, 8)}`;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  block.setAttribute('aria-label', block.dataset.label || 'Carrusel');

  const track = document.createElement('ul');
  track.className = 'carousel-track';
  track.id = `${id}-track`;
  track.setAttribute('aria-live', 'polite');

  const rows = [...block.children];
  rows.forEach((row, i) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} / ${rows.length}`);

    [...row.children].forEach((cell) => {
      const pic = cell.querySelector('picture');
      if (pic && cell.textContent.trim() === '') {
        const img = pic.querySelector('img');
        if (img) img.loading = i === 0 ? 'eager' : 'lazy';
        cell.className = 'carousel-slide-media';
        slide.append(cell);
      } else if (cell.textContent.trim() || cell.children.length) {
        cell.className = 'carousel-slide-content';
        slide.append(cell);
      }
    });
    track.append(slide);
  });

  const slides = [...track.children];
  if (slides.length < 2) {
    block.replaceChildren(track);
    return;
  }

  const nav = document.createElement('div');
  nav.className = 'carousel-nav';
  const button = (cls, label, text) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-controls', track.id);
    b.setAttribute('aria-label', label);
    b.textContent = text;
    return b;
  };
  const prev = button('carousel-prev', 'Diapositiva anterior', '‹');
  const next = button('carousel-next', 'Diapositiva siguiente', '›');
  const dots = document.createElement('div');
  dots.className = 'carousel-dots';
  const dotButtons = slides.map((_, i) => {
    const d = button('carousel-dot', `Ir a la diapositiva ${i + 1}`, '');
    dots.append(d);
    return d;
  });

  let current = 0;
  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const active = i === current;
      s.toggleAttribute('inert', !active);
      s.setAttribute('aria-hidden', !active);
    });
    dotButtons.forEach((d, i) => d.setAttribute('aria-current', i === current));
    track.style.transform = `translateX(-${current * 100}%)`;
  };

  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  dotButtons.forEach((d, i) => d.addEventListener('click', () => show(i)));
  block.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // Basic swipe support
  let startX = null;
  track.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  track.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  const viewport = document.createElement('div');
  viewport.className = 'carousel-viewport';
  viewport.append(track);
  nav.append(prev, dots, next);
  block.replaceChildren(viewport, nav);
  show(0);
}

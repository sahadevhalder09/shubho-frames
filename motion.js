const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('reveal-pending', 'reveal-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  for (const item of document.querySelectorAll('[data-reveal]')) {
    if (item.getBoundingClientRect().top < window.innerHeight) continue;
    item.classList.add('reveal-pending');
    observer.observe(item);
  }
}

let progressFrame;
function updateProgress() {
  const page = document.documentElement;
  const distance = page.scrollHeight - page.clientHeight;
  page.style.setProperty('--reading-progress', distance > 0 ? String(window.scrollY / distance) : '0');
  progressFrame = undefined;
}

window.addEventListener('scroll', () => {
  progressFrame ??= window.requestAnimationFrame(updateProgress);
}, { passive: true });
window.addEventListener('resize', updateProgress);
window.addEventListener('load', updateProgress);

const viewer = document.querySelector('#photo-viewer');
const gallery = [...document.querySelectorAll('.gallery-link')];
if (typeof viewer.showModal === 'function') {
  const photo = viewer.querySelector('img');
  const caption = viewer.querySelector('figcaption');
  const position = viewer.querySelector('#photo-position');
  let active = 0;
  let opener;

  function showPhoto(index) {
    active = (index + gallery.length) % gallery.length;
    const link = gallery[active];
    photo.src = link.href;
    photo.alt = link.querySelector('img').alt;
    caption.textContent = link.dataset.caption;
    position.textContent = `${active + 1} of ${gallery.length}`;
  }

  gallery.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showPhoto(index);
      viewer.showModal();
    });
  });

  viewer.querySelector('#photo-previous').addEventListener('click', () => showPhoto(active - 1));
  viewer.querySelector('#photo-next').addEventListener('click', () => showPhoto(active + 1));
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(active + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('close', () => opener?.focus());
}

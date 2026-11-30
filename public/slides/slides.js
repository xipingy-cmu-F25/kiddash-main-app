// Kiddash slides: one slide at a time, arrow keys or the pager to move, #3 in the address to
// open on slide 3. No dependencies.
(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const count = document.getElementById('count');
  let current = 0;

  function show(index) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => slide.classList.toggle('current', i === current));
    count.textContent = `${current + 1} / ${slides.length}`;
    history.replaceState(null, '', `#${current + 1}`);
    fit();
  }

  // Scale the phones so a whole one fits between the slide's heading and its buttons.
  function fit() {
    const slide = slides[current];
    const screen = slide.querySelector('.screen');
    if (!screen) return;
    const others = Array.from(slide.children)
      .filter((el) => !el.classList.contains('phones'))
      .reduce((sum, el) => sum + el.offsetHeight, 0);
    // 160 = the slide's padding and gaps, plus each phone's caption and link.
    const room = window.innerHeight - others - 160;
    const scale = Math.max(0.35, Math.min(1, room / 874));
    document.documentElement.style.setProperty('--fit', scale.toFixed(3));
  }

  document.getElementById('prev').addEventListener('click', () => show(current - 1));
  document.getElementById('next').addEventListener('click', () => show(current + 1));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'PageDown') show(current + 1);
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') show(current - 1);
  });
  window.addEventListener('resize', fit);

  // Keys pressed while a phone has focus go to the app, not the deck: use the pager then.
  const reload = document.getElementById('reload');
  if (reload) {
    reload.addEventListener('click', () => {
      document.querySelectorAll('.screen iframe').forEach((frame) => {
        frame.src = frame.getAttribute('src');
      });
    });
  }

  show((Number(location.hash.slice(1)) || 1) - 1);
})();

const purchase = document.querySelector('#purchase');
const purchaseButton = document.querySelector('[data-purchase]');
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

purchaseButton.addEventListener('click', () => purchase.showModal());
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  formStatus.textContent = 'Wysyłka wiadomości będzie dostępna po uruchomieniu sklepu.';
  formStatus.hidden = false;
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');
const stage = document.querySelector('[data-stage]');
let x = 0;
let y = 0;
let targetX = 0;
let targetY = 0;
let frame = 0;

function drawParallax() {
  x += (targetX - x) * .125;
  y += (targetY - y) * .125;
  const isMoving = Math.abs(targetX - x) + Math.abs(targetY - y) > .002;
  stage.style.setProperty('--mx', (isMoving ? x : targetX).toFixed(4));
  stage.style.setProperty('--my', (isMoving ? y : targetY).toFixed(4));
  frame = isMoving ? requestAnimationFrame(drawParallax) : 0;
}

function setTarget(nextX, nextY) {
  targetX = nextX;
  targetY = nextY;
  if (!frame) frame = requestAnimationFrame(drawParallax);
}

stage.addEventListener('pointermove', event => {
  if (reduceMotion.matches || !finePointer.matches || event.pointerType === 'touch') return;
  const bounds = stage.getBoundingClientRect();
  setTarget(2 * (event.clientX - bounds.left) / bounds.width - 1,
    2 * (event.clientY - bounds.top) / bounds.height - 1);
}, { passive: true });
stage.addEventListener('pointerleave', () => setTarget(0, 0));
reduceMotion.addEventListener('change', () => {
  if (!reduceMotion.matches) return;
  cancelAnimationFrame(frame);
  frame = x = y = targetX = targetY = 0;
  stage.style.removeProperty('--mx');
  stage.style.removeProperty('--my');
});

if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('pending');
      reveal.unobserve(target);
    }
  }, { threshold: .08 });
  for (const target of document.querySelectorAll('[data-reveal]')) {
    if (target.getBoundingClientRect().top > window.innerHeight) target.classList.add('pending');
    reveal.observe(target);
  }
}

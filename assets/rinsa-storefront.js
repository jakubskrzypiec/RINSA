const purchase = document.querySelector('#purchase');
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const cartKey = 'rinsa-cart-quantity';
const maxQuantity = 99;
const unitPriceCents = 8999;
const priceFormat = new Intl.NumberFormat('pl-PL', {
  style: 'currency', currency: 'USD', currencyDisplay: 'code'
});
const cartCount = document.querySelector('[data-cart-count]');
const cartQuantity = document.querySelector('[data-cart-quantity]');
const cartTotal = document.querySelector('[data-cart-total]');
const emptyCart = document.querySelector('[data-cart-empty]');
const filledCart = document.querySelector('[data-cart-filled]');
const addQuantity = document.querySelector('[data-cart-step="1"]');
let quantity = 0;
try {
  const storedQuantity = Number(localStorage.getItem(cartKey));
  if (Number.isInteger(storedQuantity)) quantity = Math.max(0, Math.min(maxQuantity, storedQuantity));
} catch {
  // The cart can still work in memory.
}

function renderCart() {
  cartCount.textContent = quantity;
  cartQuantity.textContent = quantity;
  cartTotal.textContent = priceFormat.format(unitPriceCents * quantity / 100);
  emptyCart.hidden = quantity > 0;
  filledCart.hidden = quantity === 0;
  addQuantity.disabled = quantity === maxQuantity;
}

function setQuantity(nextQuantity) {
  quantity = Math.max(0, Math.min(maxQuantity, nextQuantity));
  try {
    localStorage.setItem(cartKey, String(quantity));
  } catch {
    // Keep the current quantity for this visit.
  }
  renderCart();
}

for (const button of document.querySelectorAll('[data-purchase]')) {
  button.addEventListener('click', () => {
    setQuantity(quantity + 1);
    purchase.showModal();
  });
}
document.querySelector('[data-cart-open]').addEventListener('click', () => purchase.showModal());
for (const button of document.querySelectorAll('[data-cart-step]')) {
  button.addEventListener('click', () => {
    setQuantity(quantity + Number(button.dataset.cartStep));
    if (quantity === 0) emptyCart.querySelector('a').focus();
    else if (addQuantity.disabled) cartQuantity.focus();
  });
}
document.querySelector('[data-cart-remove]').addEventListener('click', () => {
  setQuantity(0);
  emptyCart.querySelector('a').focus();
});
for (const link of document.querySelectorAll('[data-cart-browse]')) {
  link.addEventListener('click', () => purchase.close());
}
purchase.addEventListener('click', event => {
  if (event.target !== purchase) return;
  const bounds = purchase.getBoundingClientRect();
  if (event.clientX < bounds.left) purchase.close();
});
renderCart();

contactForm.addEventListener('submit', event => {
  event.preventDefault();
  formStatus.textContent = 'Wysyłka wiadomości będzie dostępna po uruchomieniu sklepu.';
  formStatus.hidden = false;
});

const galleryImage = document.querySelector('#gallery-image');
const thumbnails = [...document.querySelectorAll('.thumbnail')];
let galleryRequest = 0;
let galleryAnimation;

for (const thumbnail of thumbnails) {
  thumbnail.addEventListener('click', async () => {
    const request = ++galleryRequest;
    if (thumbnail.getAttribute('aria-pressed') === 'true') return;

    const next = new Image();
    next.src = thumbnail.querySelector('img').src;
    try {
      await next.decode();
    } catch {
      return;
    }
    if (request !== galleryRequest) return;

    galleryAnimation?.cancel();
    galleryImage.src = next.src;
    galleryImage.alt = thumbnail.dataset.alt;
    galleryImage.toggleAttribute('data-photo', thumbnail.hasAttribute('data-photo'));
    for (const button of thumbnails) button.setAttribute('aria-pressed', String(button === thumbnail));

    if (!reduceMotion.matches) {
      galleryAnimation = galleryImage.animate([
        { opacity: .38, transform: 'translateX(16px) scale(.985)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 440, easing: 'cubic-bezier(.22,.8,.26,1)' });
    }
  });
}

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

const diagram = document.querySelector('.how__diagram');
const captions = {lid:'Pokrywa utrzymuje trzonki pędzli na miejscu.', chamber:'Przez przydymioną komorę możesz obserwować mycie włosia.', power:'W podstawie znajduje się przycisk uruchamiający mycie.'};
const partButtons = document.querySelectorAll('.part-controls button');
for (const button of partButtons) {
  button.addEventListener('click', () => {
    diagram.dataset.part = button.dataset.part;
    document.querySelector('#part-caption').textContent = captions[button.dataset.part];
    for (const item of partButtons) item.setAttribute('aria-pressed', String(item === button));
  });
}

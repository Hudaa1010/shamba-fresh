'use strict';

/* ---------- Settings ----------
   whatsappNumber: PLACEHOLDER. Replace 255XXXXXXXXX with your real WhatsApp number in international format:
   country code first, then the number without its leading 0, digits only (no +, spaces or dashes).
   Tanzania's country code is 255. Until you replace it, ordering runs in test mode.
   pricesAreSamples: keep true while the prices below are placeholders. Set to false when they are your real prices. */
const CONFIG = {
  whatsappNumber: '255750955950',
  pricesAreSamples: true
};

/* ---------- Data ---------- */
const img = file => `images/${file}`;
const tzs = n => 'TZS ' + Math.round(n).toLocaleString('en-US');
const MAX_QTY = 99;

/* SAMPLE PRICES AND STOCK. These are placeholders, not real prices.
   Edit price (TZS), unit and status before launch. status: 'in' (in stock), 'low' (limited), 'out' (out of stock). */
const PRODUCTS = [
  { id: 'tomatoes', name: 'Tomatoes', cat: 'vegetable', label: 'Vegetables', photo: 'tomatoes.png', alt: 'Ripe red tomatoes on the vine', blurb: 'Vine-ripened tomatoes, sold by the kilo.', harvest: 'Ready in about 3 months', price: 3000, unit: 'kg', status: 'in' },
  { id: 'spinach', name: 'Spinach', cat: 'vegetable', label: 'Vegetables', photo: 'spinach.png', alt: 'Bunches of fresh green spinach leaves', blurb: 'Tender leaves, picked in the morning.', harvest: 'Ready in about 6 weeks', price: 1000, unit: 'bunch', status: 'in' },
  { id: 'onions', name: 'Onions', cat: 'vegetable', label: 'Vegetables', photo: 'onions.png', alt: 'Harvested red and brown onions', blurb: 'Firm, well-dried onions that keep well.', harvest: 'Ready in 3 to 5 months', price: 2500, unit: 'kg', status: 'low' },
  { id: 'vegetable-mix', name: 'Fresh vegetable mix', cat: 'vegetable', label: 'Vegetables', photo: 'vegetables.png', alt: 'Crate of mixed fresh vegetables', blurb: 'A seasonal selection from our growers.', harvest: 'Changes with the season', price: 15000, unit: 'crate', status: 'in' },
  { id: 'maize', name: 'Maize', cat: 'grain', label: 'Grains', photo: 'maize.png', alt: 'Maize cobs growing in a green field', blurb: 'Clean, dry grain for ugali and flour.', harvest: 'Ready in 4 to 5 months', price: 1500, unit: 'kg', status: 'in' },
  { id: 'rice', name: 'Rice', cat: 'grain', label: 'Grains', photo: 'rice.png', alt: 'Golden rice ready for harvest', blurb: 'Locally grown rice, milled close to home.', harvest: 'Ready in about 5 months', price: 3000, unit: 'kg', status: 'in' },
  { id: 'bananas', name: 'Bananas', cat: 'fruit', label: 'Fruit', photo: 'bananas.png', alt: 'Bunch of ripe yellow bananas', blurb: 'Sweet and cooking varieties from small farms.', harvest: 'Ready in 9 to 12 months', price: 8000, unit: 'bunch', status: 'low' },
  { id: 'mangoes', name: 'Mangoes', cat: 'fruit', label: 'Fruit', photo: 'mangoes.png', alt: 'Ripe mangoes ready for sale', blurb: 'Juicy, sweet mangoes when the season arrives.', harvest: 'Seasonal fruit', price: 3500, unit: 'kg', status: 'out' }
];
const STATUS = { in: 'In stock', low: 'Limited stock', out: 'Out of stock' };

const SEASONS = {
  long: { name: 'Long rains', when: 'Around March to May',
    plant: ['Maize', 'Rice', 'Beans', 'Sorghum', 'Bananas'],
    tips: ['Prepare and till the soil before the first rains.', 'Plant as soon as the soil is moist to use the full season.', 'Weed early, because young crops lose the most to weeds.', 'Dig drainage channels so heavy rain does not flood the rows.'] },
  short: { name: 'Short rains', when: 'Around October to December',
    plant: ['Leafy greens', 'Sweet potatoes', 'Beans', 'Quick-maturing maize'],
    tips: ['Choose varieties that mature quickly, as the season is shorter.', 'Plant early in the rains so crops finish before they end.', 'Mulch around plants to hold moisture between showers.', 'Watch for pests that appear after the first rains.'] },
  dry: { name: 'Dry season', when: 'Around June to September',
    plant: ['Irrigated vegetables', 'Tomatoes', 'Onions', 'Leafy greens'],
    tips: ['Water early in the morning or late in the evening.', 'Use mulch to cut water loss from the soil.', 'Plant near a reliable water source.', 'Use this time to repair tools and improve the soil with compost.'] }
};

/* Add real, permitted customer reviews here. Example:
   { quote: 'Text the customer agreed to share.', name: 'First name, town' } */
const REVIEWS = [];

/* ---------- Helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const unitText = (p, q) => (q === 1 || p.unit === 'kg') ? p.unit : p.unit + (p.unit.endsWith('ch') ? 'es' : 's');

/* ---------- WhatsApp ordering ----------
   Frontend only: this opens WhatsApp with the message ready to send. The website does not store or receive orders. */
const waNumber = () => String(CONFIG.whatsappNumber).replace(/[\s+()-]/g, '');
const waReady = () => /^[1-9]\d{7,14}$/.test(waNumber());

function buildOrderMessage({ items, customer, notes }) {
  const lines = ['*New order from the Shamba Fresh website*', ''];
  if (customer) lines.push(`*Name:* ${customer.name}`, `*Phone:* ${customer.phone}`, '');
  lines.push('*Order:*');
  items.forEach(({ product: p, qty }) => {
    const price = CONFIG.pricesAreSamples ? '' : ` (${tzs(p.price)} per ${p.unit} = ${tzs(p.price * qty)})`;
    lines.push(`- ${p.name}: ${qty} ${unitText(p, qty)}${price}`);
  });
  if (!items.length) lines.push('- See notes below');
  if (!CONFIG.pricesAreSamples && items.length) {
    lines.push('', `*Estimated total:* ${tzs(items.reduce((s, i) => s + i.product.price * i.qty, 0))}`);
  }
  if (notes) lines.push('', `*Notes:* ${notes}`);
  lines.push('', 'Please confirm availability, final price and delivery. Thank you.');
  return lines.join('\n');
}
const waUrl = text => `${waReady() ? 'https://wa.me/' + waNumber() : 'https://wa.me/'}?text=${encodeURIComponent(text)}`;
function openWhatsApp(text) {
  window.open(waUrl(text), '_blank', 'noopener');
  if (!waReady()) toast('Test mode: the business WhatsApp number is not set yet. Pick any chat to preview the message.', 5000);
}

/* Broken images fall back to the green placeholder behind them */
document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG') e.target.classList.add('img-fail');
}, true);

/* ---------- Navigation ---------- */
const header = $('#header'), nav = $('#nav'), menuBtn = $('#menuBtn');
const setMenu = open => {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const links = $$('nav a[href^="#"]:not(.btn)');
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

/* ---------- Cart state (saved in this browser) ---------- */
const CART_KEY = 'shambaFreshCart';
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
  Object.keys(saved).forEach(id => {
    const q = parseInt(saved[id], 10);
    if (byId[id] && byId[id].status !== 'out' && q > 0) cart[id] = Math.min(q, MAX_QTY);
  });
} catch (e) { cart = {}; }
const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ } };
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartTotal = () => Object.keys(cart).reduce((sum, id) => sum + byId[id].price * cart[id], 0);

let toastTimer;
function toast(msg, ms = 2200) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

function addToCart(id, qty = 1, silent = false) {
  const p = byId[id];
  if (!p || p.status === 'out') return;
  cart[id] = Math.min((cart[id] || 0) + qty, MAX_QTY);
  saveCart();
  renderCart();
  cartBtn.classList.remove('bump'); void cartBtn.offsetWidth; cartBtn.classList.add('bump');
  if (!silent) toast(`${p.name} added to cart`);
}
function changeQty(id, delta) {
  const q = (cart[id] || 0) + delta;
  if (q <= 0) delete cart[id]; else cart[id] = Math.min(q, MAX_QTY);
  saveCart();
  renderCart();
}
function removeItem(id) { delete cart[id]; saveCart(); renderCart(); }
function clearCart() { cart = {}; saveCart(); renderCart(); }

/* ---------- Products: search, filter, render ---------- */
const state = { filter: 'all', query: '' };
const grid = $('#productGrid');
const searchInput = $('#searchInput');

function cardHtml(p) {
  const out = p.status === 'out';
  const dis = out ? ' disabled' : '';
  return `
  <article class="card${out ? ' is-out' : ''}" data-id="${p.id}">
    <div class="card-img" data-label="${p.name} photo">
      <img src="${img(p.photo)}" alt="${p.alt}" width="800" height="600" loading="lazy">
      <span class="status ${p.status}">${STATUS[p.status]}</span>
    </div>
    <div class="card-body">
      <span class="tag">${p.label}</span>
      <h3>${p.name}</h3>
      <p>${p.blurb}</p>
      <p class="price"><strong>${tzs(p.price)}</strong><span class="unit">per ${p.unit}</span>${CONFIG.pricesAreSamples ? '<em class="sample">Sample price</em>' : ''}</p>
      <span class="meta">${p.harvest}</span>
      <div class="card-qty">
        <label for="qty-${p.id}">Quantity (${unitText(p, 2)})</label>
        <div class="stepper"><button type="button" data-qminus="${p.id}" aria-label="Decrease ${p.name} quantity"${dis}>&minus;</button><input id="qty-${p.id}" type="number" min="1" max="${MAX_QTY}" value="1" inputmode="numeric"${dis}><button type="button" data-qplus="${p.id}" aria-label="Increase ${p.name} quantity"${dis}>+</button></div>
      </div>
      <div class="card-actions">
        <button class="btn btn-accent btn-sm" type="button" data-order="${p.id}"${dis}>Order now</button>
        <button class="btn btn-outline btn-sm" type="button" data-add="${p.id}"${dis}>Add to cart</button>
      </div>
    </div>
  </article>`;
}

function renderProducts() {
  const terms = state.query.toLowerCase().split(/\s+/).filter(Boolean);
  const list = PRODUCTS.filter(p =>
    (state.filter === 'all' || p.cat === state.filter) &&
    terms.every(t => `${p.name} ${p.blurb} ${p.label}`.toLowerCase().includes(t)));
  grid.innerHTML = list.map(cardHtml).join('');
  $('#noProducts').hidden = list.length > 0;
  $('#resultCount').textContent = `Showing ${list.length} of ${PRODUCTS.length} products`;
  syncCardButtons();
}
function syncCardButtons() {
  $$('[data-add]', grid).forEach(b => {
    if (b.disabled) return;
    const q = cart[b.dataset.add];
    b.textContent = q ? `In cart (${q})` : 'Add to cart';
    b.classList.toggle('in-cart', !!q);
  });
}

const chips = $$('.chip[data-filter]');
function setFilter(f) {
  state.filter = f;
  chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.filter === f));
  renderProducts();
}
chips.forEach(chip => chip.addEventListener('click', () => setFilter(chip.dataset.filter)));

searchInput.addEventListener('input', () => {
  state.query = searchInput.value.trim();
  $('#searchClear').hidden = !searchInput.value;
  renderProducts();
});
$('#searchClear').addEventListener('click', () => {
  searchInput.value = '';
  searchInput.dispatchEvent(new Event('input'));
  searchInput.focus();
});
$('#resetFilters').addEventListener('click', () => {
  searchInput.value = '';
  state.query = '';
  $('#searchClear').hidden = true;
  setFilter('all');
});

function cardQty(id) {
  const input = $('#qty-' + id, grid);
  const n = parseInt(input && input.value, 10);
  const q = Number.isFinite(n) ? Math.min(Math.max(n, 1), MAX_QTY) : 1;
  if (input) input.value = q;
  return q;
}
grid.addEventListener('click', e => {
  const minus = e.target.closest('[data-qminus]'), plus = e.target.closest('[data-qplus]');
  if (minus || plus) {
    const id = minus ? minus.dataset.qminus : plus.dataset.qplus;
    $('#qty-' + id, grid).value = cardQty(id) + (plus ? 1 : -1) < 1 ? 1 : Math.min(cardQty(id) + (plus ? 1 : -1), MAX_QTY);
    return;
  }
  const add = e.target.closest('[data-add]'), ord = e.target.closest('[data-order]');
  if (add) addToCart(add.dataset.add, cardQty(add.dataset.add));
  if (ord) {
    const p = byId[ord.dataset.order];
    openWhatsApp(buildOrderMessage({ items: [{ product: p, qty: cardQty(p.id) }] }));
  }
});

/* ---------- Cart drawer ---------- */
const cartBtn = $('#cartBtn'), drawer = $('#cartDrawer'), overlay = $('#cartOverlay');
let lastFocus = null;
function openCart() {
  lastFocus = document.activeElement;
  setMenu(false);
  $('#toast').classList.remove('show');
  drawer.classList.add('open');
  overlay.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  cartBtn.setAttribute('aria-expanded', 'true');
  document.body.classList.add('no-scroll');
  setTimeout(() => $('#cartClose').focus(), 50);
}
function closeCart() {
  if (!drawer.classList.contains('open')) return;
  drawer.classList.remove('open');
  overlay.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  cartBtn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('no-scroll');
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
cartBtn.addEventListener('click', openCart);
$('#editCart').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeCart(); });
$('#clearCart').addEventListener('click', clearCart);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { setMenu(false); closeCart(); return; }
  if (e.key !== 'Tab' || !drawer.classList.contains('open')) return;
  const f = $$('button, a[href]', drawer).filter(el => !el.disabled && el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

function lineHtml(id) {
  const p = byId[id], q = cart[id];
  return `<li class="cart-line">
    <div><strong>${p.name}</strong><span class="muted">${tzs(p.price)} per ${p.unit}</span></div>
    <span class="line-total">${tzs(p.price * q)}</span>
    <div class="stepper"><button type="button" data-dec="${id}" aria-label="Decrease ${p.name} quantity">&minus;</button><span aria-label="${q} ${unitText(p, q)}">${q}</span><button type="button" data-inc="${id}" aria-label="Increase ${p.name} quantity">+</button></div>
    <button class="btn-link" type="button" data-del="${id}" aria-label="Remove ${p.name}">Remove</button>
  </li>`;
}
$('#cartItems').addEventListener('click', e => {
  const t = e.target.closest('[data-inc],[data-dec],[data-del]');
  if (!t) return;
  if (t.dataset.inc) changeQty(t.dataset.inc, 1);
  if (t.dataset.dec) changeQty(t.dataset.dec, -1);
  if (t.dataset.del) removeItem(t.dataset.del);
});
$('#orderList').addEventListener('click', e => {
  const b = e.target.closest('[data-remove]');
  if (b) removeItem(b.dataset.remove);
});

/* Updates everything that shows the cart: header badge, drawer, order form summary, card buttons */
function renderCart() {
  const ids = Object.keys(cart), count = cartCount(), total = cartTotal();
  const badge = $('#cartCount');
  badge.textContent = count;
  badge.hidden = count === 0;
  cartBtn.setAttribute('aria-label', `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`);

  $('#cartItems').innerHTML = ids.length
    ? ids.map(lineHtml).join('')
    : '<li class="cart-empty"><p>Your cart is empty.</p><a href="#products" data-close>Browse products</a></li>';
  $('#cartFoot').hidden = !ids.length;
  $('#sumItems').textContent = count;
  $('#sumTotal').textContent = tzs(total);
  $('#sumNote').textContent = CONFIG.pricesAreSamples
    ? 'Totals use sample prices and are for illustration only. We confirm the final price and delivery with you.'
    : 'Delivery is not included. We confirm the final price with you.';

  $('#orderList').innerHTML = ids.length
    ? ids.map(id => `<li><span>${byId[id].name} &times; ${cart[id]} ${unitText(byId[id], cart[id])}</span><button type="button" data-remove="${id}" aria-label="Remove ${byId[id].name}">Remove</button></li>`).join('')
    : '<li class="none">Your cart is empty. Add products from the marketplace or describe your order in the notes.</li>';
  const ot = $('#orderTotal');
  ot.hidden = !ids.length;
  ot.textContent = CONFIG.pricesAreSamples ? 'The final price is confirmed when we contact you.' : `Estimated total: ${tzs(total)}`;

  syncCardButtons();
}

/* ---------- Planting calendar ---------- */
const tabs = $('#seasonTabs'), panel = $('#seasonPanel');
tabs.innerHTML = Object.entries(SEASONS).map(([k, s]) => `<button class="chip" type="button" data-season="${k}" aria-pressed="false">${s.name}</button>`).join('');
function showSeason(key) {
  const s = SEASONS[key];
  $$('.chip', tabs).forEach(c => c.setAttribute('aria-pressed', c.dataset.season === key));
  panel.innerHTML = `
    <div><h3>${s.name}</h3><p class="when">${s.when}</p><p>What to plant</p>
      <ul class="pills">${s.plant.map(p => `<li>${p}</li>`).join('')}</ul></div>
    <div><h3>Farming advice</h3><ul class="tips">${s.tips.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
}
tabs.addEventListener('click', e => { const b = e.target.closest('[data-season]'); if (b) showSeason(b.dataset.season); });
showSeason('long');

/* ---------- Reviews ---------- */
$('#reviewGrid').innerHTML = REVIEWS.length
  ? REVIEWS.map(r => `<figure class="review"><blockquote>&ldquo;${r.quote}&rdquo;</blockquote><cite>${r.name}</cite></figure>`).join('')
  : `<div class="review-empty"><h3>Be our first reviewer</h3><p>Customer reviews will appear here. Place an order and tell us how it went.</p><a class="btn btn-primary btn-sm" href="#contact">Place an order</a></div>`;

/* ---------- Order form ---------- */
const form = $('#orderForm'), formMsg = $('#formMsg');
function setErr(id, msg) {
  $('#' + id + 'Err').textContent = msg;
  $('#' + id).setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}
function validate() {
  const name = $('#name').value.trim(), phone = $('#phone').value.trim(), msg = $('#msg').value.trim();
  const phoneOk = /^\+?[0-9\s-]{9,16}$/.test(phone);
  return [
    setErr('name', name.length >= 2 ? '' : 'Please enter your full name.'),
    setErr('phone', phoneOk ? '' : 'Enter a valid phone number, for example +255 700 000 000.'),
    setErr('msg', cartCount() || msg ? '' : 'Add a product to your cart or describe what you need.')
  ].every(Boolean);
}
['name', 'phone', 'msg'].forEach(id => $('#' + id).addEventListener('input', () => { if ($('#' + id).getAttribute('aria-invalid') === 'true') validate(); }));

form.addEventListener('submit', e => {
  e.preventDefault();
  formMsg.className = 'form-msg';
  formMsg.textContent = '';
  if (!validate()) {
    formMsg.classList.add('error');
    formMsg.textContent = 'Please fix the highlighted fields.';
    return;
  }
  const name = $('#name').value.trim(), phone = $('#phone').value.trim(), notes = $('#msg').value.trim();
  const items = Object.keys(cart).map(id => ({ product: byId[id], qty: cart[id] }));
  const text = buildOrderMessage({ items, customer: { name, phone }, notes });
  openWhatsApp(text);
  formMsg.textContent = waReady()
    ? `Thank you, ${name}. Your order message is ready in WhatsApp. Press send there to place it. `
    : 'Test mode: the business WhatsApp number is not set yet, so no order was sent. ';
  const again = document.createElement('a');
  again.href = waUrl(text);
  again.target = '_blank';
  again.rel = 'noopener';
  again.textContent = 'Open WhatsApp again';
  formMsg.appendChild(again);
  form.reset();
  clearCart();
  ['name', 'phone', 'msg'].forEach(id => setErr(id, ''));
});

/* Footer WhatsApp icon links to the business chat once the number is set */
if (waReady()) { const f = $('.social a[aria-label="WhatsApp"]'); if (f) f.href = `https://wa.me/${waNumber()}`; }

/* ---------- Start ---------- */
$('#year').textContent = new Date().getFullYear();
renderProducts();
renderCart();

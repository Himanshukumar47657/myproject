// ============================================================
//  ShoeCasa — Frontend App
// ============================================================

// ---- Product Catalogue ----
const PRODUCTS = [
  // MEN - Running
  { id:1,  name:"Velocity X Pro",    price:5999,  gender:"men",    style:"running",  desc:"High-performance racing shoe" },
  { id:2,  name:"Stride Master",     price:4499,  gender:"men",    style:"running",  desc:"Everyday running companion" },
  { id:3,  name:"Marathon Elite",    price:7999,  gender:"men",    style:"running",  desc:"Built for long distances" },
  // MEN - Casual
  { id:4,  name:"Urban Walk",        price:3599,  gender:"men",    style:"casual",   desc:"All-day comfort sneaker" },
  { id:5,  name:"Canvas Classic",    price:2199,  gender:"men",    style:"casual",   desc:"Timeless everyday wear" },
  // MEN - Formal
  { id:6,  name:"Oxford Prime",      price:6499,  gender:"men",    style:"formal",   desc:"Polished leather oxford" },
  { id:7,  name:"Derby Luxe",        price:8999,  gender:"men",    style:"formal",   desc:"Premium business shoe" },
  // MEN - Sports
  { id:8,  name:"Court King",        price:4299,  gender:"men",    style:"sports",   desc:"Grip & agility for any court" },
  // WOMEN - Running
  { id:9,  name:"Cloud Float",       price:5499,  gender:"women",  style:"running",  desc:"Ultra-light cushioned run" },
  { id:10, name:"Breeze Runner",     price:3899,  gender:"women",  style:"running",  desc:"Breathable & responsive" },
  // WOMEN - Casual
  { id:11, name:"Everyday Lite",     price:3299,  gender:"women",  style:"casual",   desc:"Chic minimalist sneaker" },
  { id:12, name:"Petal Step",        price:2799,  gender:"women",  style:"casual",   desc:"Floral embossed comfort" },
  // WOMEN - Formal
  { id:13, name:"Stiletto Grace",    price:7499,  gender:"women",  style:"formal",   desc:"Elegant block heel" },
  { id:14, name:"Ballet Luxe",       price:4999,  gender:"women",  style:"formal",   desc:"Refined flat pump" },
  // WOMEN - Sandals
  { id:15, name:"Bloom Sandal",      price:1999,  gender:"women",  style:"sandals",  desc:"Floral summer sandal" },
  { id:16, name:"Strappy Gold",      price:3299,  gender:"women",  style:"sandals",  desc:"Party-ready strappy design" },
  // KIDS - Running
  { id:17, name:"Zoom Jr",           price:2499,  gender:"kids",   style:"running",  desc:"Lightweight kids runner" },
  { id:18, name:"Speedy Paws",       price:1999,  gender:"kids",   style:"running",  desc:"Fun & fast for tiny feet" },
  // KIDS - Casual
  { id:19, name:"Dino Kicks",        price:1599,  gender:"kids",   style:"casual",   desc:"Fun dino-print sneakers" },
  { id:20, name:"Rainbow Bounce",    price:1799,  gender:"kids",   style:"casual",   desc:"Colorful velcro sneaker" },
  // KIDS - Sports
  { id:21, name:"Mini Champ",        price:2299,  gender:"kids",   style:"sports",   desc:"Field-ready sports shoe" },
  // UNISEX - Outdoor
  { id:22, name:"Trail Breeze",      price:5299,  gender:"unisex", style:"outdoor",  desc:"Rugged outdoor trekker" },
  { id:23, name:"Peak Explorer",     price:6299,  gender:"unisex", style:"outdoor",  desc:"All-terrain adventure boot" },
  // UNISEX - Casual
  { id:24, name:"Minimal One",       price:3199,  gender:"unisex", style:"casual",   desc:"Sleek genderless design" },
];

// ---- State ----
let cart = [];
let currentUser = null;
let activeFilters = { gender: 'all', styles: [], price: 'all' };

// ---- Utils ----
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const fmt = (v) => '₹' + v.toLocaleString('en-IN');

function showToast(msg, type = 'default') {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show';
  if (type === 'error') t.style.background = '#c0392b';
  else t.style.background = '#1a1a1a';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.className = 'toast', 2000);
}

// ---- View Switching ----
function switchView(viewId) {
  $$('.view').forEach(v => v.classList.remove('active'));
  const el = $(`#view-${viewId}`);
  if (el) { el.classList.add('active'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  $$('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.view === viewId);
  });
}

$$('.nav-item').forEach(n => n.addEventListener('click', e => {
  e.preventDefault();
  if (n.dataset.view) switchView(n.dataset.view);
}));

$('#btnCart').addEventListener('click', () => switchView('cart'));

// ---- Login Modal ----
function openModal() {
  const m = $('#loginModal');
  m.classList.add('open');
  m.style.display = null;
  if (currentUser) {
    $('#loginForm').style.display = 'none';
    $('#loggedInPanel').style.display = 'block';
    $('#userAvatar').textContent = currentUser.username[0].toUpperCase();
    $('#userNameDisplay').textContent = currentUser.username;
    $('#userPhoneDisplay').textContent = '+91 ' + currentUser.phone;
  } else {
    $('#loginForm').style.display = 'block';
    $('#loggedInPanel').style.display = 'none';
  }
}

function closeModal() {
  $('#loginModal').classList.remove('open');
  setTimeout(() => { if (!$('#loginModal').classList.contains('open')) $('#loginModal').style.display = 'none'; }, 200);
  $('#loginError').textContent = '';
}

$('#btnAccount').addEventListener('click', openModal);
$('#modalClose').addEventListener('click', closeModal);
$('#loginModal').addEventListener('click', e => { if (e.target === $('#loginModal')) closeModal(); });

$('#btnLogin').addEventListener('click', async () => {
  const username = $('#inputName').value.trim();
  const phone = $('#inputPhone').value.trim();
  $('#loginError').textContent = '';

  if (!username) return ($('#loginError').textContent = 'Please enter your name.');
  if (!/^\d{10}$/.test(phone)) return ($('#loginError').textContent = 'Enter a valid 10-digit phone number.');

  try {
    $('#btnLogin').textContent = 'Please wait…';
    $('#btnLogin').disabled = true;

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, phone })
    });
    const data = await res.json();

    if (data.success) {
      currentUser = data.user;
      updateNavUser();
      closeModal();
      showToast(`Welcome, ${currentUser.username}! 👋`);
    } else {
      $('#loginError').textContent = data.message || 'Login failed.';
    }
  } catch (err) {
    $('#loginError').textContent = 'Connection error. Please try again.';
  } finally {
    $('#btnLogin').textContent = 'Continue →';
    $('#btnLogin').disabled = false;
  }
});

$('#btnLogout').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  currentUser = null;
  updateNavUser();
  closeModal();
  showToast('Logged out successfully.');
});

function updateNavUser() {
  if (currentUser) {
    $('#navUserLabel').textContent = currentUser.username.split(' ')[0];
  } else {
    $('#navUserLabel').textContent = 'Login';
  }
}

// Check existing session
async function checkSession() {
  try {
    const res = await fetch('/api/auth/status');
    const data = await res.json();
    if (data.isLoggedIn) {
      currentUser = data.user;
      updateNavUser();
    }
  } catch {}
}

// ---- Products & Filters ----
function getFilteredProducts() {
  return PRODUCTS.filter(p => {
    const genderOk = activeFilters.gender === 'all' || p.gender === activeFilters.gender;
    const styleOk = activeFilters.styles.length === 0 || activeFilters.styles.includes(p.style);
    let priceOk = true;
    if (activeFilters.price !== 'all') {
      const [min, max] = activeFilters.price.split('-').map(Number);
      if (max) priceOk = p.price >= min && p.price <= max;
      else priceOk = p.price >= 10000;
    }
    return genderOk && styleOk && priceOk;
  });
}

function renderProducts() {
  const grid = $('#productGrid');
  const filtered = getFilteredProducts();
  $('#resultCount').textContent = `${filtered.length} product${filtered.length !== 1 ? 's' : ''}`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--warm-gray)">
      <div style="font-size:2.5rem;margin-bottom:12px">🔍</div>
      <p>No products found. Try adjusting your filters.</p>
    </div>`;
    return;
  }

  const imgClass = { men:'men-img', women:'women-img', kids:'kids-img', unisex:'unisex-img' };
  const shoeEmoji = { running:'🏃', casual:'👟', formal:'👞', sports:'⚽', outdoor:'🏔️', sandals:'🩴' };

  grid.innerHTML = filtered.map(p => `
    <article class="product-card" data-id="${p.id}">
      <div class="product-img ${imgClass[p.gender] || ''}">
        <span class="product-gender-badge">${p.gender}</span>
        <span class="product-style-badge">${p.style}</span>
        <div style="font-size:2.8rem">${shoeEmoji[p.style] || '👟'}</div>
      </div>
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="product-meta">${p.desc}</div>
        <div class="product-footer">
          <span class="product-price">${fmt(p.price)}</span>
          <button class="btn-add-cart" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join('');

  $$('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', () => addToCart(Number(btn.dataset.id)));
  });
}

function renderActiveFilterTags() {
  const container = $('#activeFilters');
  const tags = [];
  if (activeFilters.gender !== 'all') tags.push({ label: activeFilters.gender, key: 'gender' });
  activeFilters.styles.forEach(s => tags.push({ label: s, key: 'style', val: s }));
  if (activeFilters.price !== 'all') tags.push({ label: `₹${activeFilters.price}`, key: 'price' });

  container.innerHTML = tags.map(t =>
    `<span class="filter-tag">${t.label} <button onclick="removeFilterTag('${t.key}','${t.val||''}')">✕</button></span>`
  ).join('');
}

function removeFilterTag(key, val) {
  if (key === 'gender') {
    activeFilters.gender = 'all';
    const r = document.querySelector('input[name="gender"][value="all"]');
    if (r) r.checked = true;
  } else if (key === 'style') {
    activeFilters.styles = activeFilters.styles.filter(s => s !== val);
    const cb = document.querySelector(`input[name="style"][value="${val}"]`);
    if (cb) cb.checked = false;
  } else if (key === 'price') {
    activeFilters.price = 'all';
    const r = document.querySelector('input[name="price"][value="all"]');
    if (r) r.checked = true;
  }
  renderActiveFilterTags();
  renderProducts();
}

// Gender filter radios
$$('input[name="gender"]').forEach(r => r.addEventListener('change', () => {
  activeFilters.gender = r.value;
  renderActiveFilterTags();
  renderProducts();
}));

// Style filter checkboxes
$$('input[name="style"]').forEach(cb => cb.addEventListener('change', () => {
  const checked = $$('input[name="style"]:checked').map(c => c.value);
  activeFilters.styles = checked;
  renderActiveFilterTags();
  renderProducts();
}));

// Price filter
$$('input[name="price"]').forEach(r => r.addEventListener('change', () => {
  activeFilters.price = r.value;
  renderActiveFilterTags();
  renderProducts();
}));

$('#btnClearFilters').addEventListener('click', () => {
  activeFilters = { gender: 'all', styles: [], price: 'all' };
  $$('input[name="gender"][value="all"]').forEach(r => r.checked = true);
  $$('input[name="style"]').forEach(cb => cb.checked = false);
  $$('input[name="price"][value="all"]').forEach(r => r.checked = true);
  renderActiveFilterTags();
  renderProducts();
});

// Mobile filter toggle
$('#btnFilterToggle').addEventListener('click', () => {
  $('#filtersPanel').classList.toggle('open');
});

// Quick filter from home page
function applyFilter(type, value) {
  switchView('shop');
  if (type === 'gender') {
    activeFilters.gender = value;
    const r = document.querySelector(`input[name="gender"][value="${value}"]`);
    if (r) r.checked = true;
  } else if (type === 'style') {
    if (!activeFilters.styles.includes(value)) activeFilters.styles.push(value);
    const cb = document.querySelector(`input[name="style"][value="${value}"]`);
    if (cb) cb.checked = true;
  }
  renderActiveFilterTags();
  renderProducts();
}

// ---- Cart ----
function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...product, qty: 1 });
  renderCart();
  updateCartBadge();
  showToast(`${product.name} added to cart 🛒`);
}

function updateCartBadge() {
  const total = cart.reduce((s, i) => s + i.qty, 0);
  $('#cartBadge').textContent = total;
}

function renderCart() {
  const list = $('#cartItemsList');
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  $('#sumSubtotal').textContent = fmt(subtotal);
  $('#sumTotal').textContent = fmt(subtotal);

  if (cart.length === 0) {
    list.innerHTML = `<div class="cart-empty-state">
      <div class="empty-icon">🛒</div>
      <p>Your cart is empty.</p>
      <button class="btn-primary" onclick="switchView('shop')">Start Shopping →</button>
    </div>`;
    return;
  }

  const emoji = { running:'🏃', casual:'👟', formal:'👞', sports:'⚽', outdoor:'🏔️', sandals:'🩴' };

  list.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">
        <span style="font-size:2rem">${emoji[item.style] || '👟'}</span>
      </div>
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <small>${item.gender} · ${item.style} — ${fmt(item.price)} each</small>
      </div>
      <div class="cart-item-controls">
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-display">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
        <span class="item-total">${fmt(item.price * item.qty)}</span>
        <button class="btn-remove" onclick="removeItem(${item.id})">Remove</button>
      </div>
    </div>
  `).join('');
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  renderCart();
  updateCartBadge();
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  renderCart();
  updateCartBadge();
}

// ---- Checkout ----
$('#btnCheckout').addEventListener('click', () => {
  if (cart.length === 0) return showToast('Your cart is empty!', 'error');
  if (!currentUser) {
    showToast('Please login to checkout', 'error');
    openModal();
    return;
  }
  const sec = $('#checkoutSection');
  sec.style.display = 'block';
  sec.scrollIntoView({ behavior: 'smooth' });

  // Pre-fill from user
  $('#shpName').value = currentUser.username || '';
  $('#shpPhone').value = currentUser.phone || '';

  // Render checkout items
  const items = $('#checkoutItemsList');
  items.innerHTML = cart.map(i =>
    `<div class="checkout-item-row">
      <span>${i.name} × ${i.qty}</span>
      <span>${fmt(i.price * i.qty)}</span>
    </div>`
  ).join('');
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  $('#checkoutTotal').textContent = fmt(total);
});

$('#btnPlaceOrder').addEventListener('click', async () => {
  if (!currentUser) {
    showToast('Please login to place an order', 'error');
    openModal();
    return;
  }

  const name = $('#shpName').value.trim();
  const phone = $('#shpPhone').value.trim();
  const address = $('#shpAddress').value.trim();
  const city = $('#shpCity').value.trim();
  const pin = $('#shpPin').value.trim();
  $('#checkoutError').textContent = '';

  if (!name || !phone || !address || !city || !pin) {
    return ($('#checkoutError').textContent = 'Please fill in all shipping details.');
  }
  if (!/^\d{10}$/.test(phone)) return ($('#checkoutError').textContent = 'Enter a valid 10-digit phone.');
  if (!/^\d{6}$/.test(pin)) return ($('#checkoutError').textContent = 'Enter a valid 6-digit PIN code.');

  const totalAmount = cart.reduce((s, i) => s + i.price * i.qty, 0);

  try {
    $('#btnPlaceOrder').textContent = 'Placing order…';
    $('#btnPlaceOrder').disabled = true;

    const res = await fetch('/api/order/place', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart,
        shippingDetails: { fullName: name, phone, address, city, pin },
        totalAmount
      })
    });
    const data = await res.json();

    if (data.success) {
      cart = [];
      renderCart();
      updateCartBadge();
      $('#checkoutSection').style.display = 'none';
      $('#successMessage').textContent = `Order #${data.orderId?.toString().slice(-8).toUpperCase() || 'XXXXXXXX'} placed! We'll deliver to ${city} soon.`;
      const modal = $('#successModal');
      modal.style.display = 'flex';
      modal.classList.add('open');
    } else {
      $('#checkoutError').textContent = data.message || 'Could not place order.';
    }
  } catch (err) {
    $('#checkoutError').textContent = 'Connection error. Please try again.';
  } finally {
    $('#btnPlaceOrder').textContent = 'Place Order 🎉';
    $('#btnPlaceOrder').disabled = false;
  }
});

function closeSuccess() {
  $('#successModal').style.display = 'none';
  switchView('home');
}

// ---- Init ----
checkSession();
renderProducts();
renderCart();
updateCartBadge();

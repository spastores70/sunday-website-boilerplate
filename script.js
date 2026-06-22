/* ===========================
   SUNDAY WEBSITE — script.js
=========================== */

// ── Toast ────────────────────────────────────────────────────────────────────
const Toast = {
  show(message, type = 'info', duration = 3000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    toast.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'fadeOut .3s ease forwards';
      toast.addEventListener('animationend', () => toast.remove());
    }, duration);
  }
};

// ── Cart ─────────────────────────────────────────────────────────────────────
const Cart = {
  get items() { return JSON.parse(localStorage.getItem('cart') || '[]'); },
  save(items) { localStorage.setItem('cart', JSON.stringify(items)); this.updateBadge(); },

  add(product) {
    const items = this.items;
    const idx = items.findIndex(i => i.id === product.id);
    if (idx > -1) items[idx].qty += 1;
    else items.push({ ...product, qty: 1 });
    this.save(items);
    Toast.show(`"${product.name}" added to cart`, 'success');
  },

  remove(id) {
    this.save(this.items.filter(i => i.id !== id));
  },

  updateQty(id, qty) {
    const items = this.items;
    const idx = items.findIndex(i => i.id === id);
    if (idx > -1) { if (qty <= 0) items.splice(idx, 1); else items[idx].qty = qty; }
    this.save(items);
  },

  clear() { localStorage.removeItem('cart'); this.updateBadge(); },

  get total() { return this.items.reduce((s, i) => s + i.price * i.qty, 0); },
  get count() { return this.items.reduce((s, i) => s + i.qty, 0); },

  updateBadge() {
    document.querySelectorAll('.cart-count').forEach(el => {
      const c = this.count;
      el.textContent = c;
      el.style.display = c ? 'inline' : 'none';
    });
  }
};

// ── Auth ─────────────────────────────────────────────────────────────────────
const Auth = {
  get user() { return JSON.parse(localStorage.getItem('user') || 'null'); },
  login(userData) { localStorage.setItem('user', JSON.stringify(userData)); },
  logout() { localStorage.removeItem('user'); window.location.href = 'login.html'; },
  isLoggedIn() { return !!this.user; },
  requireAuth(redirectTo = 'login.html') {
    if (!this.isLoggedIn()) { window.location.href = redirectTo; return false; }
    return true;
  }
};

// ── Form Validation ───────────────────────────────────────────────────────────
const Validator = {
  rules: {
    required: (v) => v.trim() !== '' || 'This field is required.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
    minLength: (n) => (v) => v.length >= n || `Minimum ${n} characters required.`,
    maxLength: (n) => (v) => v.length <= n || `Maximum ${n} characters allowed.`,
    phone: (v) => /^[\d\s\+\-\(\)]{7,}$/.test(v) || 'Enter a valid phone number.',
    password: (v) => v.length >= 8 || 'Password must be at least 8 characters.',
    match: (fieldName) => (v, form) => {
      const other = form.querySelector(`[name="${fieldName}"]`);
      return !other || v === other.value || 'Passwords do not match.';
    }
  },

  validateField(input, ruleNames, form) {
    const val = input.value;
    for (const rule of ruleNames) {
      const fn = typeof rule === 'function' ? rule : this.rules[rule];
      if (!fn) continue;
      const result = fn(val, form);
      if (result !== true) return result;
    }
    return null;
  },

  validateForm(form) {
    let valid = true;
    form.querySelectorAll('[data-validate]').forEach(input => {
      const rules = input.dataset.validate.split(',').map(r => r.trim());
      const err = this.validateField(input, rules, form);
      const errEl = input.closest('.form-group')?.querySelector('.form-error');
      if (err) {
        input.classList.add('error');
        if (errEl) { errEl.textContent = err; errEl.style.display = 'block'; }
        valid = false;
      } else {
        input.classList.remove('error');
        if (errEl) errEl.style.display = 'none';
      }
    });
    return valid;
  },

  attachLiveValidation(form) {
    form.querySelectorAll('[data-validate]').forEach(input => {
      input.addEventListener('blur', () => {
        const rules = input.dataset.validate.split(',').map(r => r.trim());
        const err = this.validateField(input, rules, form);
        const errEl = input.closest('.form-group')?.querySelector('.form-error');
        if (err) {
          input.classList.add('error');
          if (errEl) { errEl.textContent = err; errEl.style.display = 'block'; }
        } else {
          input.classList.remove('error');
          if (errEl) errEl.style.display = 'none';
        }
      });
    });
  }
};

// ── Navbar ────────────────────────────────────────────────────────────────────
function initNavbar() {
  const hamburger = document.querySelector('.hamburger');
  const navCenter = document.querySelector('.nav-center');

  if (hamburger && navCenter) {
    hamburger.addEventListener('click', () => navCenter.classList.toggle('open'));
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !navCenter.contains(e.target)) {
        navCenter.classList.remove('open');
      }
    });
  }

  // Mark active link
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === current) a.classList.add('active');
  });

  // Show/hide auth links
  const user = Auth.user;
  document.querySelectorAll('[data-auth-show]').forEach(el => {
    const cond = el.dataset.authShow;
    el.style.display = (cond === 'logged-in' && user) || (cond === 'logged-out' && !user) ? '' : 'none';
  });

  Cart.updateBadge();
}

// ── Smooth scroll for anchor links ────────────────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
}

// ── Intersection Observer — fade-in on scroll ─────────────────────────────────
function initScrollReveal() {
  const style = document.createElement('style');
  style.textContent = '.reveal{opacity:0;transform:translateY(20px);transition:opacity .5s ease,transform .5s ease}.reveal.visible{opacity:1;transform:none}';
  document.head.appendChild(style);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
  }, { threshold: 0.1 });

  document.querySelectorAll('.card, .product-card, .service-card, .stat-card').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}

// ── Time slots (booking page) ──────────────────────────────────────────────────
function initTimeSlots() {
  document.querySelectorAll('.time-slot:not(.booked)').forEach(slot => {
    slot.addEventListener('click', () => {
      document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      const input = document.getElementById('selected-time');
      if (input) input.value = slot.textContent.trim();
    });
  });
}

// ── Quantity controls ─────────────────────────────────────────────────────────
function initQtyControls() {
  document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.closest('[data-item-id]')?.dataset.itemId;
      const val = btn.closest('.qty-control')?.querySelector('.qty-val');
      if (!val) return;
      let qty = parseInt(val.textContent, 10);
      qty += btn.dataset.action === 'increase' ? 1 : -1;
      if (qty < 0) qty = 0;
      val.textContent = qty;
      if (id) Cart.updateQty(id, qty);
      renderCart();
    });
  });
}

// ── Pill tabs ─────────────────────────────────────────────────────────────────
function initPillTabs() {
  document.querySelectorAll('.pill-tabs').forEach(tabs => {
    tabs.querySelectorAll('.pill-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.querySelectorAll('.pill-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.target;
        if (target) {
          document.querySelectorAll('[data-panel]').forEach(p => p.style.display = 'none');
          const panel = document.querySelector(`[data-panel="${target}"]`);
          if (panel) panel.style.display = '';
        }
        tab.dispatchEvent(new CustomEvent('tab:change', { bubbles: true, detail: { tab } }));
      });
    });
  });
}

// ── Checkout steps ─────────────────────────────────────────────────────────────
function initCheckoutSteps() {
  let currentStep = 1;

  function goTo(step) {
    document.querySelectorAll('[data-step]').forEach(el => {
      el.style.display = el.dataset.step == step ? '' : 'none';
    });
    document.querySelectorAll('.step').forEach((el, i) => {
      el.classList.toggle('active', i + 1 === step);
      el.classList.toggle('done', i + 1 < step);
    });
    currentStep = step;
  }

  document.querySelectorAll('[data-next-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      const form = document.querySelector(`[data-step="${currentStep}"] form`);
      if (form && !Validator.validateForm(form)) return;
      goTo(parseInt(btn.dataset.nextStep, 10));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-prev-step]').forEach(btn => {
    btn.addEventListener('click', () => goTo(parseInt(btn.dataset.prevStep, 10)));
  });

  if (document.querySelector('.steps')) goTo(1);
}

// ── Product "Add to Cart" buttons ─────────────────────────────────────────────
function initAddToCart() {
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('[data-product]');
      if (!card) return;
      Cart.add({
        id:    card.dataset.productId || card.dataset.product,
        name:  card.dataset.name  || card.querySelector('.product-name')?.textContent,
        price: parseFloat(card.dataset.price || 0),
        image: card.dataset.image || ''
      });
    });
  });
}

// ── Render cart page ──────────────────────────────────────────────────────────
function renderCart() {
  const list = document.getElementById('cart-items');
  const summaryEl = document.getElementById('cart-summary');
  if (!list) return;

  const items = Cart.items;

  if (!items.length) {
    list.innerHTML = `<div class="text-center section text-muted"><p style="font-size:3rem">🛒</p><p>Your cart is empty.</p><a href="products.html" class="btn btn-primary mt-2">Shop Now</a></div>`;
  } else {
    list.innerHTML = items.map(item => `
      <div class="cart-item" data-item-id="${item.id}">
        <div class="cart-item-img">🛍️</div>
        <div style="flex:1">
          <div class="fw-bold">${item.name}</div>
          <div class="text-muted" style="font-size:.85rem">$${item.price.toFixed(2)} each</div>
          <div class="qty-control mt-1">
            <button class="qty-btn" data-action="decrease">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" data-action="increase">+</button>
          </div>
        </div>
        <div>
          <div class="fw-bold">$${(item.price * item.qty).toFixed(2)}</div>
          <button onclick="Cart.remove('${item.id}'); renderCart();" class="btn btn-sm btn-danger mt-1" style="padding:.2rem .6rem">✕</button>
        </div>
      </div>`).join('');
  }

  if (summaryEl) {
    const sub = Cart.total;
    const ship = sub > 50 ? 0 : 9.99;
    const tax = sub * 0.08;
    summaryEl.querySelector('[data-subtotal]').textContent  = `$${sub.toFixed(2)}`;
    summaryEl.querySelector('[data-shipping]').textContent  = ship ? `$${ship.toFixed(2)}` : 'FREE';
    summaryEl.querySelector('[data-tax]').textContent       = `$${tax.toFixed(2)}`;
    summaryEl.querySelector('[data-total]').textContent     = `$${(sub + ship + tax).toFixed(2)}`;
  }

  initQtyControls();
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initSmoothScroll();
  initScrollReveal();
  initTimeSlots();
  initPillTabs();
  initCheckoutSteps();
  initAddToCart();
  renderCart();

  // Attach live validation to all forms
  document.querySelectorAll('form[data-validate-form]').forEach(form => {
    Validator.attachLiveValidation(form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (Validator.validateForm(form)) {
        const handler = form.dataset.onSubmit;
        if (handler && window[handler]) window[handler](form);
      }
    });
  });
});

// ── Page-specific handlers ────────────────────────────────────────────────────
window.handleLogin = function(form) {
  const email = form.querySelector('[name="email"]').value;
  const pass  = form.querySelector('[name="password"]').value;
  // Demo: any email/password works
  Auth.login({ email, name: email.split('@')[0], role: email.includes('admin') ? 'admin' : 'user' });
  Toast.show('Logged in successfully!', 'success');
  setTimeout(() => { window.location.href = Auth.user.role === 'admin' ? 'admin.html' : 'dashboard.html'; }, 800);
};

window.handleRegister = function(form) {
  const data = Object.fromEntries(new FormData(form));
  Auth.login({ email: data.email, name: data.name, role: 'user' });
  Toast.show('Account created!', 'success');
  setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
};

window.handleContact = function(form) {
  Toast.show('Message sent! We\'ll get back to you soon.', 'success');
  form.reset();
};

window.handleBooking = function(form) {
  Toast.show('Appointment booked! Check your email for confirmation.', 'success');
  form.reset();
  document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
};

window.handleCheckout = function(form) {
  Toast.show('Order placed! Thank you for your purchase.', 'success');
  Cart.clear();
  setTimeout(() => { window.location.href = 'index.html'; }, 1500);
};

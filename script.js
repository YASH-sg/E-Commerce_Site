// ── STATE ──
let products      = [];
let activeCategory = 'all';
let maxPrice       = 5000;
let minRating      = 0;
let sortBy         = 'default';
let searchQuery    = '';

/** @type {{ product: Object, qty: number }[]} */
let cart = [];

// ─────────────────────────────────────────
// DATA — fetch products from products.json
// ─────────────────────────────────────────

/**
 * Loads product data from the local JSON file.
 * Shows skeleton cards while loading, renders products on success,
 * and displays an error message if the fetch fails.
 */
async function loadProducts() {
  showSkeletons();
  try {
    const response = await fetch('products.json');
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    products = await response.json();
    render();
  } catch (err) {
    console.error('Failed to load products:', err);
    document.getElementById('productsGrid').innerHTML = `
      <div class="no-results">
        <p>Could not load products</p>
        <p>Please ensure products.json is in the same folder and open via a local server.</p>
      </div>`;
  }
}

// ─────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────

/**
 * Generates star HTML for a given numeric rating.
 * @param {number} r - Rating value (e.g. 4.7)
 * @returns {string} HTML string of star spans
 */
function starsHTML(r) {
  let s = '';
  for (let i = 1; i <= 5; i++) {
    s += `<span class="star${i > Math.round(r) ? ' empty' : ''}">&#9733;</span>`;
  }
  return s;
}

/**
 * Renders 8 skeleton placeholder cards while data is loading.
 */
function showSkeletons() {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = Array(8).fill(`
    <div class="card skeleton-card">
      <div class="skeleton skeleton-img"></div>
      <div class="card-body">
        <div class="skeleton skeleton-line short"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line medium"></div>
        <div class="skeleton skeleton-btn"></div>
      </div>
    </div>`).join('');
}

// ─────────────────────────────────────────
// RENDER — filter, sort, display products
// ─────────────────────────────────────────

/**
 * Applies all active filters and sort options, then re-renders the product grid.
 */
function render() {
  let items = [...products];

  // Filter: category
  if (activeCategory !== 'all') {
    items = items.filter(p => p.cat === activeCategory);
  }

  // Filter: search query
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    items = items.filter(p =>
      p.name.toLowerCase().includes(q) || p.cat.includes(q)
    );
  }

  // Filter: max price
  items = items.filter(p => p.price <= maxPrice);

  // Filter: minimum rating
  items = items.filter(p => p.rating >= minRating);

  // Sort
  if (sortBy === 'price-asc')   items.sort((a, b) => a.price - b.price);
  if (sortBy === 'price-desc')  items.sort((a, b) => b.price - a.price);
  if (sortBy === 'rating-desc') items.sort((a, b) => b.rating - a.rating);

  // Update count label
  document.getElementById('productCount').textContent =
    `Showing ${items.length} item${items.length !== 1 ? 's' : ''}`;

  // Update section heading
  const labels = {
    all: 'All Products', electronics: 'Electronics',
    fashion: 'Fashion', home: 'Home Appliances', books: 'Books'
  };
  document.getElementById('sectionHeading').textContent =
    labels[activeCategory] || 'All Products';

  // Render grid
  const grid = document.getElementById('productsGrid');

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <p>No products found</p>
        <p>Try adjusting your filters or search term.</p>
      </div>`;
    return;
  }

  grid.innerHTML = items.map((p, i) => `
    <div class="card" style="animation-delay:${i * 0.04}s">
      <div class="card-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        ${p.badge ? `<span class="card-badge ${p.badge === 'New' ? 'new' : ''}">${p.badge}</span>` : ''}
      </div>
      <div class="card-body">
        <div class="card-cat">${p.cat === 'home' ? 'Home Appliances' : p.cat.charAt(0).toUpperCase() + p.cat.slice(1)}</div>
        <div class="card-name">${p.name}</div>
        <div class="card-meta">
          <div class="card-price">
            Rs. ${p.price.toLocaleString('en-IN')}
            ${p.oldPrice ? `<span class="old">Rs. ${p.oldPrice.toLocaleString('en-IN')}</span>` : ''}
          </div>
          <div class="card-rating">
            <div class="stars">${starsHTML(p.rating)}</div>
            <span class="count">(${p.reviews})</span>
          </div>
        </div>
        <button class="add-btn" onclick="addToCart(event, ${p.id})">Add to Cart</button>
      </div>
    </div>
  `).join('');
}

// ─────────────────────────────────────────
// FILTER CONTROLS
// ─────────────────────────────────────────

/**
 * Switches the active category tab and re-renders.
 * @param {string} cat - Category key ('all' | 'electronics' | 'fashion' | 'home' | 'books')
 * @param {HTMLElement} el - The clicked tab button
 */
function filterCategory(cat, el) {
  activeCategory = cat;
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  render();
}

/**
 * Updates the max price from the range slider and re-renders.
 * @param {string} val - Current slider value
 */
function updatePrice(val) {
  maxPrice = parseInt(val);
  document.getElementById('priceVal').textContent =
    `Rs. ${parseInt(val).toLocaleString('en-IN')}`;
  render();
}

/**
 * Reads the current rating radio and sort select, then re-renders.
 */
function applyFilters() {
  const r = document.querySelector('input[name="rating"]:checked');
  minRating = r ? parseFloat(r.value) : 0;
  sortBy = document.getElementById('sortSelect').value;
  render();
}

/**
 * Resets all filters and search to their default state, then re-renders.
 */
function resetFilters() {
  activeCategory = 'all';
  maxPrice       = 5000;
  minRating      = 0;
  sortBy         = 'default';
  searchQuery    = '';

  document.getElementById('priceRange').value            = 5000;
  document.getElementById('priceVal').textContent        = 'Rs. 5,000';
  document.getElementById('sortSelect').value            = 'default';
  document.querySelector('input[name="rating"][value="0"]').checked = true;
  document.getElementById('searchInput').value           = '';
  document.querySelectorAll('.cat-tab').forEach((t, i) =>
    t.classList.toggle('active', i === 0)
  );

  render();
}

/**
 * Reads the search input and triggers a re-render.
 */
function doSearch() {
  searchQuery = document.getElementById('searchInput').value.trim();
  render();
}

// ─────────────────────────────────────────
// CART
// ─────────────────────────────────────────

/**
 * Adds a product to the cart by its ID, or increments quantity if already present.
 * Updates the cart badge and shows a toast.
 * @param {Event} e - Click event (stopped from bubbling)
 * @param {number} id - Product ID from products.json
 */
function addToCart(e, id) {
  e.stopPropagation();
  const product = products.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(item => item.product.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ product, qty: 1 });
  }

  updateCartBadge();
  renderCartDrawer();
  showToast(`"${product.name.slice(0, 28)}${product.name.length > 28 ? '...' : ''}" added to cart`);
}

/**
 * Changes the quantity of a cart item. Removes item if quantity drops to 0.
 * @param {number} id - Product ID
 * @param {number} delta - +1 or -1
 */
function changeQty(id, delta) {
  const idx = cart.findIndex(item => item.product.id === id);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateCartBadge();
  renderCartDrawer();
}

/**
 * Removes a product entirely from the cart.
 * @param {number} id - Product ID
 */
function removeFromCart(id) {
  cart = cart.filter(item => item.product.id !== id);
  updateCartBadge();
  renderCartDrawer();
}

/**
 * Updates the cart count badge in the header.
 */
function updateCartBadge() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCount').textContent = total;
}

// ─────────────────────────────────────────
// CART DRAWER
// ─────────────────────────────────────────

/**
 * Opens the cart drawer and renders its contents.
 */
function openCart() {
  renderCartDrawer();
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}

/**
 * Closes the cart drawer.
 */
function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('show');
  document.body.style.overflow = '';
}

/**
 * Builds and injects the cart drawer HTML from the current cart state.
 */
function renderCartDrawer() {
  const body  = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">&#9415;</div>
        <p>Your cart is empty</p>
        <span>Add some items to get started.</span>
      </div>`;
    footer.innerHTML = '';
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  body.innerHTML = cart.map(({ product: p, qty }) => `
    <div class="cart-item">
      <img src="${p.img}" alt="${p.name}" class="cart-item-img" />
      <div class="cart-item-info">
        <div class="cart-item-name">${p.name}</div>
        <div class="cart-item-price">Rs. ${(p.price * qty).toLocaleString('en-IN')}</div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="changeQty(${p.id}, -1)">&#8722;</button>
          <span class="qty-val">${qty}</span>
          <button class="qty-btn" onclick="changeQty(${p.id}, +1)">&#43;</button>
          <button class="remove-btn" onclick="removeFromCart(${p.id})">Remove</button>
        </div>
      </div>
    </div>
  `).join('');

  footer.innerHTML = `
    <div class="cart-subtotal">
      <span>Subtotal</span>
      <span>Rs. ${subtotal.toLocaleString('en-IN')}</span>
    </div>
    <div class="cart-note">Shipping and taxes calculated at checkout.</div>
    <button class="checkout-btn">Proceed to Checkout</button>
    <button class="continue-btn" onclick="closeCart()">Continue Shopping</button>
  `;
}

// ─────────────────────────────────────────
// TOAST
// ─────────────────────────────────────────

/**
 * Shows a temporary notification at the bottom-right of the screen.
 * @param {string} msg - Message to display
 */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ─────────────────────────────────────────
// INIT
// ─────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Search on Enter key
  document.getElementById('searchInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') doSearch();
  });

  // Close cart on overlay click
  document.getElementById('cartOverlay').addEventListener('click', closeCart);

  // Close cart on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeCart();
  });

  // Fetch and render products
  loadProducts();
});

// ===== DATA PRODUK =====
const products = [
  { id: 1,  name: 'Nasi Goreng',     price: 15000, emoji: '🍳', category: 'makanan' },
  { id: 2,  name: 'Mie Ayam',        price: 12000, emoji: '🍜', category: 'makanan' },
  { id: 3,  name: 'Soto Ayam',       price: 14000, emoji: '🥣', category: 'makanan' },
  { id: 4,  name: 'Ayam Bakar',      price: 20000, emoji: '🍗', category: 'makanan' },
  { id: 5,  name: 'Gado-Gado',       price: 13000, emoji: '🥗', category: 'makanan' },
  { id: 6,  name: 'Pecel Lele',      price: 16000, emoji: '🐟', category: 'makanan' },
  { id: 7,  name: 'Es Teh Manis',    price: 5000,  emoji: '🧋', category: 'minuman' },
  { id: 8,  name: 'Es Jeruk',        price: 7000,  emoji: '🍊', category: 'minuman' },
  { id: 9,  name: 'Kopi Hitam',      price: 8000,  emoji: '☕', category: 'minuman' },
  { id: 10, name: 'Jus Alpukat',     price: 12000, emoji: '🥑', category: 'minuman' },
  { id: 11, name: 'Air Mineral',     price: 4000,  emoji: '💧', category: 'minuman' },
  { id: 12, name: 'Susu Coklat',     price: 9000,  emoji: '🥛', category: 'minuman' },
  { id: 13, name: 'Keripik Singkong',price: 8000,  emoji: '🥔', category: 'snack'   },
  { id: 14, name: 'Pisang Goreng',   price: 7000,  emoji: '🍌', category: 'snack'   },
  { id: 15, name: 'Risoles',         price: 6000,  emoji: '🥐', category: 'snack'   },
  { id: 16, name: 'Tempe Goreng',    price: 5000,  emoji: '🍘', category: 'snack'   },
  { id: 17, name: 'Tahu Bulat',      price: 4000,  emoji: '🟡', category: 'snack'   },
  { id: 18, name: 'Onde-Onde',       price: 5000,  emoji: '🟤', category: 'snack'   },
];

// ===== STATE =====
let cart = [];
let selectedPayment = 'Tunai';
let activeCategory = 'semua';
let txCounter = 1;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  generateTxNo();
  renderProducts(products);
  startClock();
});

// ===== CLOCK =====
function startClock() {
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const now = new Date();
  const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
  const dateStr = now.toLocaleDateString('id-ID', opts);
  const timeStr = now.toLocaleTimeString('id-ID');
  document.getElementById('datetime').innerHTML = `${dateStr}<br><strong>${timeStr}</strong>`;
}

// ===== TRANSACTION NO =====
function generateTxNo() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const code = `TRX${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}-${String(txCounter).padStart(4,'0')}`;
  document.getElementById('transactionNo').textContent = code;
  return code;
}

// ===== RENDER PRODUCTS =====
function renderProducts(list) {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';

  if (list.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:40px">
      <i class="fas fa-box-open" style="font-size:2rem;margin-bottom:8px;display:block"></i>
      Produk tidak ditemukan
    </div>`;
    return;
  }

  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <span class="category-badge">${p.category}</span>
      <span class="emoji">${p.emoji}</span>
      <div class="name">${p.name}</div>
      <div class="price">${formatRp(p.price)}</div>
    `;
    card.addEventListener('click', () => addToCart(p));
    grid.appendChild(card);
  });
}

// ===== FILTER =====
function filterCategory(cat, el) {
  activeCategory = cat;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  applyFilter();
}

function filterProducts() {
  applyFilter();
}

function applyFilter() {
  const query = document.getElementById('searchInput').value.toLowerCase();
  let filtered = products;

  if (activeCategory !== 'semua') {
    filtered = filtered.filter(p => p.category === activeCategory);
  }
  if (query) {
    filtered = filtered.filter(p => p.name.toLowerCase().includes(query));
  }
  renderProducts(filtered);
}

// ===== CART =====
function addToCart(product) {
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  renderCart();
  updateSummary();
  showToast(`${product.emoji} ${product.name} ditambahkan`);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  renderCart();
  updateSummary();
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  renderCart();
  updateSummary();
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  renderCart();
  updateSummary();
  showToast('🗑️ Keranjang dikosongkan');
}

function renderCart() {
  const tbody = document.getElementById('cartBody');
  tbody.innerHTML = '';

  if (cart.length === 0) {
    tbody.innerHTML = `
      <tr id="emptyCart">
        <td colspan="5" class="empty-msg">
          <i class="fas fa-shopping-basket"></i>
          <p>Keranjang masih kosong</p>
        </td>
      </tr>`;
    return;
  }

  cart.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span style="margin-right:5px">${item.emoji}</span>${item.name}</td>
      <td>
        <div class="qty-ctrl">
          <button onclick="changeQty(${item.id}, -1)"><i class="fas fa-minus"></i></button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${item.id}, 1)"><i class="fas fa-plus"></i></button>
        </div>
      </td>
      <td>${formatRp(item.price)}</td>
      <td>${formatRp(item.price * item.qty)}</td>
      <td>
        <button class="btn-remove" onclick="removeFromCart(${item.id})">
          <i class="fas fa-trash-alt"></i>
        </button>
      </td>`;
    tbody.appendChild(tr);
  });
}

// ===== SUMMARY =====
function getSubtotal() {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function updateSummary() {
  const subtotal  = getSubtotal();
  const discount  = Math.min(Math.max(parseFloat(document.getElementById('discountInput').value) || 0, 0), 100);
  const discAmt   = subtotal * (discount / 100);
  const afterDisc = subtotal - discAmt;
  const taxOn     = document.getElementById('taxToggle').checked;
  const taxAmt    = taxOn ? afterDisc * 0.11 : 0;
  const total     = afterDisc + taxAmt;

  document.getElementById('subtotal').textContent   = formatRp(subtotal);
  document.getElementById('taxAmount').textContent  = formatRp(taxAmt);
  document.getElementById('totalAmount').textContent = formatRp(total);

  calcChange();
}

// ===== PAYMENT =====
function selectPayment(method, el) {
  selectedPayment = method;
  document.querySelectorAll('.pay-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');

  const cashSection = document.getElementById('cashPaymentSection');
  cashSection.style.display = method === 'Tunai' ? 'flex' : 'none';
  cashSection.style.flexDirection = 'column';
  cashSection.style.gap = '8px';
}

function setCash(amount) {
  document.getElementById('cashInput').value = amount;
  calcChange();
}

function calcChange() {
  const total = getTotal();
  const paid  = parseFloat(document.getElementById('cashInput').value) || 0;
  const info  = document.getElementById('changeInfo');
  const changeEl = document.getElementById('changeAmount');

  if (paid > 0 && paid >= total) {
    info.style.display = 'flex';
    changeEl.textContent = formatRp(paid - total);
  } else {
    info.style.display = 'none';
  }
}

function getTotal() {
  const subtotal  = getSubtotal();
  const discount  = Math.min(Math.max(parseFloat(document.getElementById('discountInput').value) || 0, 0), 100);
  const afterDisc = subtotal * (1 - discount / 100);
  const taxOn     = document.getElementById('taxToggle').checked;
  const taxAmt    = taxOn ? afterDisc * 0.11 : 0;
  return afterDisc + taxAmt;
}

function processPayment() {
  if (cart.length === 0) {
    showToast('⚠️ Keranjang masih kosong!');
    return;
  }

  const total = getTotal();

  if (selectedPayment === 'Tunai') {
    const paid = parseFloat(document.getElementById('cashInput').value) || 0;
    if (paid < total) {
      showToast('⚠️ Uang dibayar kurang!');
      return;
    }
  }

  showReceipt();
}

// ===== RECEIPT =====
function showReceipt() {
  const txNo    = document.getElementById('transactionNo').textContent;
  const cashier = document.getElementById('cashierName').value || 'Admin';
  const now     = new Date().toLocaleString('id-ID');

  const subtotal  = getSubtotal();
  const discount  = Math.min(Math.max(parseFloat(document.getElementById('discountInput').value) || 0, 0), 100);
  const discAmt   = subtotal * (discount / 100);
  const afterDisc = subtotal - discAmt;
  const taxOn     = document.getElementById('taxToggle').checked;
  const taxAmt    = taxOn ? afterDisc * 0.11 : 0;
  const total     = afterDisc + taxAmt;
  const paid      = selectedPayment === 'Tunai' ? parseFloat(document.getElementById('cashInput').value) : total;
  const change    = paid - total;

  document.getElementById('rDate').textContent    = now;
  document.getElementById('rTxNo').textContent    = txNo;
  document.getElementById('rCashier').textContent = cashier;

  // Items
  const itemsTable = document.getElementById('receiptItems');
  itemsTable.innerHTML = cart.map(item => `
    <tr>
      <td class="r-name" colspan="2">${item.emoji} ${item.name}</td>
    </tr>
    <tr>
      <td>${item.qty} x ${formatRp(item.price)}</td>
      <td class="r-right">${formatRp(item.price * item.qty)}</td>
    </tr>
  `).join('');

  // Summary
  let summaryHtml = `
    <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${formatRp(subtotal)}</span></div>`;
  if (discount > 0) {
    summaryHtml += `<div style="display:flex;justify-content:space-between"><span>Diskon (${discount}%)</span><span>- ${formatRp(discAmt)}</span></div>`;
  }
  if (taxOn) {
    summaryHtml += `<div style="display:flex;justify-content:space-between"><span>PPN 11%</span><span>${formatRp(taxAmt)}</span></div>`;
  }
  summaryHtml += `
    <div style="display:flex;justify-content:space-between" class="r-total"><strong>TOTAL</strong><strong>${formatRp(total)}</strong></div>
    <div style="display:flex;justify-content:space-between"><span>Bayar (${selectedPayment})</span><span>${formatRp(paid)}</span></div>`;
  if (selectedPayment === 'Tunai') {
    summaryHtml += `<div style="display:flex;justify-content:space-between"><span>Kembalian</span><span>${formatRp(change)}</span></div>`;
  }

  document.getElementById('receiptSummary').innerHTML = summaryHtml;
  document.getElementById('receiptModal').classList.add('show');
}

function closeModal() {
  document.getElementById('receiptModal').classList.remove('show');
  // Reset untuk transaksi baru
  cart = [];
  txCounter++;
  renderCart();
  updateSummary();
  generateTxNo();
  document.getElementById('cashInput').value = '';
  document.getElementById('discountInput').value = '0';
  document.getElementById('taxToggle').checked = false;
  document.getElementById('changeInfo').style.display = 'none';
  showToast('✅ Transaksi berhasil!');
}

function printReceipt() {
  window.print();
}

// ===== UTILS =====
function formatRp(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}
